# Local preference files

Settings → Import / Export writes a UTF-8 JSON envelope: `format: politicsfeed-settings`, `schema: 1`, `preferences: {...}`. Maximum input/output size is 65,536 bytes. The normalizers validate countries, confirmed regions, known feed IDs, safe source links, shortcuts and supported display/filter choices. Unknown fields are discarded.

Import first previews the affected collections and country. Only **Datei übernehmen** replaces session preferences; cancel, malformed JSON, wrong versions and oversized files leave them unchanged. This is replacement, not collection merging. A prior local-storage choice on this device remains effective. No consent field, coordinates, device-location permission or account data is transported. A country/city restored from a file is a manual selection.

Exports contain voluntarily selected political topics, bookmarks and search terms; the file is user-controlled and unencrypted. No server upload occurs. Web uses a browser download; Android uses ACTION_CREATE_DOCUMENT. Import uses the browser file input or Android ACTION_OPEN_DOCUMENT. Both Android flows operate through system document providers with a chosen URI, no broad storage permission and no JavaScript bridge.

Regression checks cover normalizer round-trip and privacy, invalid versions/size/source URLs, browser preview/cancel/confirm and session-only behavior. Android compilation is a separate CI gate; document-provider behavior and continuity after activity recreation need physical Samsung validation.
