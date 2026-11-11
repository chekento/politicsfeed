# Optional translation backend: not deployed

`google_translation.py` provides a narrow server-side Google Cloud Translation v3 integration using Application Default Credentials (`google-auth`) and the project's service account. This module is **not** imported by the static web PWA or Android Debug APK, and makes zero network calls unless deployed with `GOOGLE_CLOUD_PROJECT` and explicitly invoked by an authenticated server.

A production service **must** have a separately secured API endpoint, operator-owned rate limits, cost budgets, current `getSupportedLanguages` checks, per-source editorial/copyright review records, retention/DPA analysis, and redaction of personal data. Browser-supplied `rights` are never trusted. Article title/snippet reuse permissions depend on the original source. A machine translation cannot be published as the original author’s wording; label generated translations and offer a link to the source.

Do **not** expose Google API keys or service-account JSON to the browser or Android APK. Google supports many languages, but not necessarily *every* language currently spoken; supported language codes must be checked dynamically. Offline interface translations available today: de, en, fr, es (navigation only, not complete application content). See `docs/TRANSLATION.md`.
