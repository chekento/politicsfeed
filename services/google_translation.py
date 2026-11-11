"""Optional, server-only Google Cloud Translation v3 gateway.

NOT wired into the static PWA and NOT shipped with the Android APK.
Only a separately deployed authenticated backend may call this module.
Never trust a browser-supplied copyright/rights flag: rights must come from a
reviewed, server-held license registry, with a user-requested translation.
"""
from __future__ import annotations

import json
import os
import re
import urllib.request

RIGHTS = frozenset({"app_owned", "public_domain", "licensed", "explicit_permission"})
CONTENT_KINDS = frozenset({"app_ui", "licensed_excerpt", "permitted_full_text", "official_open_text"})
TARGET_LANGUAGE_RE = re.compile(r"^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,3}$")


class TranslationDenied(ValueError):
    pass


def validate_translation(text: str, target: str, *, user_requested: bool,
                         reviewed_rights: str, content_kind: str) -> None:
    """reviewed_rights must be read server-side from an authoritative rights register."""
    if not user_requested:
        raise TranslationDenied("Explicit user request required")
    if reviewed_rights not in RIGHTS or content_kind not in CONTENT_KINDS:
        raise TranslationDenied("No reviewed authorization for translating this text")
    if not isinstance(text, str) or not text.strip() or len(text) > 4500:
        raise TranslationDenied("Empty or oversized text")
    if not isinstance(target, str) or not TARGET_LANGUAGE_RE.fullmatch(target):
        raise TranslationDenied("Invalid target language")
    # Caller must ALSO verify target in current Google supportedLanguages list.


def make_payload(text: str, target: str) -> dict:
    return {"contents": [text], "mimeType": "text/plain", "targetLanguageCode": target}


def translate_reviewed(text: str, target: str, *, user_requested: bool,
                       reviewed_rights: str, content_kind: str) -> str:
    """Server-only, authenticated call. Requires google-auth and configured Cloud project.

    An actual HTTP endpoint MUST separately enforce authentication, quota limits,
    price budgets, content ownership, per-source TOS and locale availability.
    """
    validate_translation(text, target, user_requested=user_requested,
                         reviewed_rights=reviewed_rights, content_kind=content_kind)
    project = os.environ.get("GOOGLE_CLOUD_PROJECT")
    if not project or not re.fullmatch(r"[A-Za-z0-9-]{4,63}", project):
        raise RuntimeError("Translation gateway not configured")
    try:
        import google.auth
        from google.auth.transport.requests import Request
    except ImportError as error:
        raise RuntimeError("google-auth is required on the backend only") from error
    credentials, _ = google.auth.default(scopes=["https://www.googleapis.com/auth/cloud-translation"])
    credentials.refresh(Request())
    url = "https://translation.googleapis.com/v3/projects/" + project + ":translateText"
    request = urllib.request.Request(url, data=json.dumps(make_payload(text, target)).encode("utf8"),
       headers={"Authorization": "Bearer " + credentials.token, "Content-Type": "application/json"},
       method="POST")
    with urllib.request.urlopen(request, timeout=15) as response:
        body = json.load(response)
    results = body.get("translations") or []
    if not results or not isinstance(results[0].get("translatedText"), str):
        raise RuntimeError("Cloud translation returned no usable text")
    return results[0]["translatedText"]
