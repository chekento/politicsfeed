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


# The provider catalog is discovered on a trusted server, not from the PWA or APK.
# Do not hard-code a claim that Google covers every human language.
def parse_supported_languages(payload: dict) -> list[dict]:
    """Validate v3 supportedLanguages, retaining only actual target languages."""
    if not isinstance(payload, dict) or not isinstance(payload.get("languages"), list):
        raise RuntimeError("Invalid Cloud Translation language catalog")
    if not 1 <= len(payload["languages"]) <= 1000:
        raise RuntimeError("Unexpected Cloud Translation language catalog size")
    result = {}
    for item in payload["languages"]:
        if not isinstance(item, dict):
            raise RuntimeError("Invalid supported language record")
        code = item.get("languageCode")
        if not isinstance(code, str) or not TARGET_LANGUAGE_RE.fullmatch(code):
            raise RuntimeError("Unsafe provider language code")
        if item.get("supportTarget") is not True:
            continue
        name = item.get("displayName")
        if not isinstance(name, str) or not 1 <= len(name.strip()) <= 100:
            raise RuntimeError("Invalid provider language display name")
        if code in result:
            raise RuntimeError("Duplicate provider language code")
        result[code] = {
            "languageCode": code, "displayName": name.strip(),
            "supportSource": item.get("supportSource") is True, "supportTarget": True
        }
    if not result:
        raise RuntimeError("Provider returned no usable target languages")
    return [result[code] for code in sorted(result, key=str.lower)]


def _cloud_token_and_project() -> tuple[str, str]:
    project = os.environ.get("GOOGLE_CLOUD_PROJECT", "")
    if not re.fullmatch(r"[A-Za-z0-9-]{4,63}", project):
        raise RuntimeError("Translation gateway not configured")
    try:
        import google.auth
        from google.auth.transport.requests import Request
    except ImportError as error:
        raise RuntimeError("google-auth is required on the backend only") from error
    credentials, _ = google.auth.default(
        scopes=["https://www.googleapis.com/auth/cloud-translation"])
    credentials.refresh(Request())
    if not credentials.token:
        raise RuntimeError("Missing Google Cloud access token")
    return credentials.token, project


def get_supported_languages(display_language_code: str = "en") -> list[dict]:
    """Get target languages from Cloud Translation v3 with server-side ADC.

    Build-time or authenticated server-side invocation only. Nothing is sent
    automatically by the static PWA or Android WebView.
    """
    from urllib.parse import urlencode
    if not TARGET_LANGUAGE_RE.fullmatch(display_language_code):
        raise TranslationDenied("Invalid display language")
    token, project = _cloud_token_and_project()
    url = ("https://translation.googleapis.com/v3/projects/" + project +
           "/locations/global/supportedLanguages?" +
           urlencode({"display_language_code": display_language_code}))
    request = urllib.request.Request(
        url, headers={"Authorization": "Bearer " + token,
                      "Accept": "application/json"}, method="GET")
    with urllib.request.urlopen(request, timeout=15) as response:
        return parse_supported_languages(json.load(response))


def translate_owned_ui_bundle(strings: dict[str, str], target: str,
                              supported_languages: list[dict]) -> dict:
    """Generate a STAGING bundle for editorial review, never a published locale.

    Requires an explicit caller decision to incur Google Cloud charges.
    Publisher headlines, source content and personal inputs are not accepted.
    """
    if not isinstance(strings, dict) or not 1 <= len(strings) <= 200:
        raise TranslationDenied("Invalid UI source bundle")
    if not isinstance(target, str) or not TARGET_LANGUAGE_RE.fullmatch(target):
        raise TranslationDenied("Invalid target language")
    if not any(row.get("languageCode") == target and row.get("supportTarget") is True
               for row in supported_languages):
        raise TranslationDenied("Target is not listed as supported by the provider")
    keys = sorted(strings)
    for key in keys:
        if not isinstance(key, str) or not re.fullmatch(r"[a-z][a-zA-Z0-9_]{0,63}", key):
            raise TranslationDenied("Invalid app-owned UI key")
        validate_translation(strings[key], target, user_requested=True,
                             reviewed_rights="app_owned", content_kind="app_ui")
    token, project = _cloud_token_and_project()
    body = {
        "contents": [strings[key] for key in keys],
        "mimeType": "text/plain",
        "sourceLanguageCode": "de",
        "targetLanguageCode": target
    }
    url = "https://translation.googleapis.com/v3/projects/" + project + ":translateText"
    request = urllib.request.Request(
        url, data=json.dumps(body, ensure_ascii=False).encode("utf8"),
        headers={"Authorization": "Bearer " + token, "Content-Type": "application/json"},
        method="POST")
    with urllib.request.urlopen(request, timeout=25) as response:
        response_body = json.load(response)
    translations = response_body.get("translations")
    if not isinstance(translations, list) or len(translations) != len(keys):
        raise RuntimeError("Incomplete UI translation; nothing will be published")
    translated = {}
    for key, item in zip(keys, translations):
        value = item.get("translatedText") if isinstance(item, dict) else None
        if not isinstance(value, str) or not value.strip() or len(value) > 1200:
            raise RuntimeError("Invalid UI translation; nothing will be published")
        placeholders = r"\{([a-zA-Z][a-zA-Z0-9_]*)\}"
        if sorted(re.findall(placeholders, value)) != sorted(re.findall(placeholders, strings[key])):
            raise RuntimeError("Changed UI placeholders; nothing will be published")
        translated[key] = value
    return {"schema": 1, "locale": target, "scope": "app_ui_partial",
            "reviewed": False, "strings": translated}

