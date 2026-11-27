"""Serve the packaged PoliticsFeed UI and the survey API on one WSGI origin."""
import json
import mimetypes
import os
from pathlib import Path
from wsgiref.util import FileWrapper

from services import feedback_gateway

API_PATHS = {"/api/feedback", "/api/feedback/results"}
MIME_TYPES = {
    ".js": "text/javascript", ".json": "application/json",
    ".geojson": "application/geo+json", ".webmanifest": "application/manifest+json",
    ".md": "text/plain; charset=utf-8",
}


def create_application(static_dir=None):
    """Use the immutable snapshot from scripts/package_android_assets.py."""
    if static_dir is None:
        static_dir = os.environ.get("PF_FEEDBACK_STATIC_DIR")
    if not static_dir:
        raise RuntimeError("Set PF_FEEDBACK_STATIC_DIR to a packaged PoliticsFeed snapshot")
    root = Path(static_dir).resolve(strict=True)
    manifest = json.loads((root / "snapshot-manifest.json").read_text(encoding="utf-8"))
    assets = {}
    for name in manifest["files"]:
        file = (root / name).resolve(strict=True)
        if not file.is_relative_to(root) or not file.is_file():
            raise ValueError(f"Invalid snapshot asset: {name}")
        mime = MIME_TYPES.get(file.suffix) or mimetypes.guess_type(file.name)[0]
        assets["/" + name] = (file, mime or "application/octet-stream")
    for route in ("/", "/feedback"):
        assets[route] = assets["/index.html"]

    def application(environ, start_response):
        path = environ.get("PATH_INFO", "")
        method = environ.get("REQUEST_METHOD")
        if path in API_PATHS:
            return feedback_gateway.application(environ, start_response)

        def reply(status, body=b"", content_type="text/plain; charset=utf-8", extra=()):
            start_response(status, [
                ("Content-Type", content_type), ("Content-Length", str(len(body))),
                ("Cache-Control", "no-store"), ("X-Content-Type-Options", "nosniff"),
                *extra,
            ])
            return [b"" if method == "HEAD" else body]

        if method not in ("GET", "HEAD"):
            return reply("405 Method Not Allowed", extra=[("Allow", "GET, HEAD")])
        if path == "/healthz":
            return reply("200 OK", b'{"status":"ok"}', "application/json")
        if path == "/feedback/":
            return reply("308 Permanent Redirect", extra=[("Location", "/feedback")])
        if path == "/config/feedback.json":
            settings = {"schema": 1, "enabled": feedback_gateway.configuration() is not None,
                        "endpoint": "/api/feedback", "hosted_url": None}
            return reply("200 OK", json.dumps(settings).encode("utf-8"), "application/json")
        if path not in assets:
            return reply("404 Not Found")
        file, content_type = assets[path]
        stat = file.stat()
        start_response("200 OK", [
            ("Content-Type", content_type), ("Content-Length", str(stat.st_size)),
            ("Cache-Control", "no-cache"), ("X-Content-Type-Options", "nosniff"),
        ])
        if method == "HEAD":
            return [b""]
        return environ.get("wsgi.file_wrapper", FileWrapper)(file.open("rb"))

    return application
