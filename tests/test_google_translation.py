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


from services.google_translation import (
    parse_supported_languages, get_supported_languages, translate_owned_ui_bundle
)

catalog = parse_supported_languages({"languages": [
    {"languageCode": "fr", "displayName": "French", "supportSource": True, "supportTarget": True},
    {"languageCode": "yi", "displayName": "Yiddish", "supportSource": True, "supportTarget": False},
    {"languageCode": "ar", "displayName": "Arabic", "supportSource": True, "supportTarget": True},
]})
assert [row["languageCode"] for row in catalog] == ["ar", "fr"]
for response in [
    {"languages": []},
    {"languages": [{"languageCode": "../unsafe", "displayName": "bad", "supportTarget": True}]},
    {"languages": [{"languageCode": "de", "displayName": "<a>" * 60, "supportTarget": True}]},
    {"languages": [{"languageCode": "de", "displayName": "German", "supportTarget": True}] * 2},
    {"other": []},
]:
    try:
        parse_supported_languages(response)
        raise AssertionError("Unsafe provider catalog accepted")
    except RuntimeError:
        pass
try:
    get_supported_languages("../fr")
    raise AssertionError("Unsafe display language reached cloud auth")
except TranslationDenied:
    pass
try:
    translate_owned_ui_bundle({"news": "Nachrichten"}, "xx", catalog)
    raise AssertionError("Unknown target accepted")
except TranslationDenied:
    pass
try:
    translate_owned_ui_bundle({"third_party_title": "title"}, "fr", [])
    raise AssertionError("Unlisted target accepted")
except TranslationDenied:
    pass
print("Google v3 supported target-language discovery and staging gates passed.")
