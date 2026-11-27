import io
import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from wsgiref.util import setup_testing_defaults

from scripts.package_android_assets import package
from services import feedback_gateway, feedback_site


class FeedbackSiteTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        bundle = tempfile.TemporaryDirectory()
        cls.addClassCleanup(bundle.cleanup)
        cls.application = staticmethod(feedback_site.create_application(package(Path(bundle.name) / "web")))

    def request(self, path, method="GET", payload=None):
        environ = {}
        setup_testing_defaults(environ)
        body = json.dumps(payload).encode("utf-8") if payload is not None else b""
        environ.update(PATH_INFO=path, REQUEST_METHOD=method, HTTP_ORIGIN="https://feedback.test",
                       CONTENT_LENGTH=str(len(body)), CONTENT_TYPE="application/json")
        environ["wsgi.input"] = io.BytesIO(body)
        response = {}

        def start_response(status, headers):
            response.update(status=status, headers=dict(headers))

        result = self.application(environ, start_response)
        try:
            return response["status"], response["headers"], b"".join(result)
        finally:
            if hasattr(result, "close"):
                result.close()

    def test_serves_packaged_app_and_canonical_feedback_route(self):
        status, headers, body = self.request("/")
        self.assertEqual(status, "200 OK")
        self.assertIn(b'id="pf-feedback-dialog"', body)
        self.assertEqual(self.request("/feedback")[2], body)
        self.assertEqual(self.request("/feedback/")[1]["Location"], "/feedback")
        self.assertEqual(self.request("/", "HEAD"), (status, headers, b""))
        self.assertEqual(self.request("/feedback.js")[1]["Content-Type"], "text/javascript")
        self.assertEqual(self.request("/data/geo/world-110m.geojson")[1]["Content-Type"], "application/geo+json")
        self.assertEqual(self.request("/healthz")[2], b'{"status":"ok"}')
        self.assertEqual(self.request("/feedback.js", "POST")[0], "405 Method Not Allowed")
        for path in ("/services/feedback_gateway.py", "/android/build.gradle", "/config/", "/../settings.gradle"):
            self.assertEqual(self.request(path)[0], "404 Not Found")

    def test_activation_requires_valid_origin_token_and_collector(self):
        payload = {"schema": 1, "rating_tenths": 41, "liked": ["atlas"], "feedback": "Test"}
        settings = {"PF_FEEDBACK_ENABLED": "1", "PF_FEEDBACK_ORIGIN": "https://feedback.test",
                    "PF_FEEDBACK_GITHUB_TOKEN": "test-token", "PF_FEEDBACK_COLLECTOR_LOGIN": "test-collector"}
        with patch.object(feedback_gateway, "collect") as send:
            for override in (
                {"PF_FEEDBACK_ENABLED": "0"}, {"PF_FEEDBACK_GITHUB_TOKEN": ""},
                {"PF_FEEDBACK_COLLECTOR_LOGIN": ""}, {"PF_FEEDBACK_ORIGIN": "https://feedback.test/feedback"},
            ):
                with self.subTest(override=override), patch.dict(os.environ, settings | override, clear=True):
                    self.assertFalse(json.loads(self.request("/config/feedback.json")[2])["enabled"])
                    self.assertEqual(self.request("/api/feedback", "POST", payload)[0], "503 Service Unavailable")
            send.assert_not_called()
            with patch.dict(os.environ, settings, clear=True), patch.object(feedback_gateway, "take_slot", return_value=True):
                status, headers, body = self.request("/config/feedback.json")
                self.assertEqual((status, headers["Cache-Control"]), ("200 OK", "no-store"))
                self.assertEqual(json.loads(body), {"schema": 1, "enabled": True, "endpoint": "/api/feedback", "hosted_url": None})
                self.assertEqual(self.request("/api/feedback", "POST", payload)[0], "201 Created")
                send.assert_called_once_with(payload, "test-token")
