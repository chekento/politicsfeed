from services.google_translation import (
    TranslationDenied, validate_translation, make_payload, translate_reviewed
)

assert make_payload("Hallo", "en") == {
    "contents": ["Hallo"], "mimeType": "text/plain", "targetLanguageCode": "en"
}
validate_translation("Hallo", "fr", user_requested=True,
    reviewed_rights="app_owned", content_kind="app_ui")
validate_translation("Kurztitel", "en-US", user_requested=True,
    reviewed_rights="licensed", content_kind="licensed_excerpt")
for opts in [
    dict(user_requested=False, reviewed_rights="app_owned", content_kind="app_ui"),
    dict(user_requested=True, reviewed_rights="review_before_publication", content_kind="licensed_excerpt"),
    dict(user_requested=True, reviewed_rights="unknown", content_kind="permitted_full_text"),
    dict(user_requested=True, reviewed_rights="app_owned", content_kind="raw_rss_article"),
]:
    try:
        validate_translation("Hello", "en", **opts)
        raise AssertionError("Unsafe translation was accepted: " + str(opts))
    except TranslationDenied:
        pass
for text, lang in [("", "de"), ("a" * 5000, "fr"), ("ok", "../bad")]:
    try:
        validate_translation(text, lang, user_requested=True,
            reviewed_rights="app_owned", content_kind="app_ui")
        raise AssertionError("Bad input accepted")
    except TranslationDenied:
        pass
try:
    translate_reviewed("Hallo", "en", user_requested=True, reviewed_rights="app_owned",content_kind="app_ui")
    raise AssertionError("Backend should fail closed without a configured Google project")
except RuntimeError as error:
    assert "not configured" in str(error)
print("Google Cloud Translation gateway fail-closed authorization, inputs and offline tests passed.")
