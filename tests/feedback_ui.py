"""Exercise the survey in Chromium against the WSGI gateway and fake GitHub."""
import io
import json
import os
import sys
from pathlib import Path
from unittest.mock import patch
from urllib.parse import urlsplit
from wsgiref.util import setup_testing_defaults

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from services import feedback_gateway as gateway

ORIGIN = "https://feedback.test"
ANDROID_HOST = urlsplit(gateway.ANDROID_ORIGIN).netloc


def check_feedback(browser, width, enabled, android=False):
    page = browser.new_page(viewport={"width": width, "height": 850}, service_workers="block")
    issues = []
    requests = []
    errors = []
    fail_write = False
    page.on("pageerror", lambda error: errors.append(str(error)))

    def collect(data, _token):
        if fail_write:
            raise RuntimeError("synthetic collector failure")
        issues.append({
            "title": gateway.TITLE,
            "number": len(issues) + 1,
            "user": {"login": "test-collector"},
            "body": gateway.issue_body(data),
        })

    def respond(route):
        request = route.request
        url = urlsplit(request.url)
        if url.netloc not in ("feedback.test", ANDROID_HOST):
            return route.abort()
        local_path = url.path.removeprefix("/assets/politicsfeed/") if url.netloc == ANDROID_HOST else url.path.lstrip("/")
        if url.netloc == ANDROID_HOST and local_path == "user-feed-revoke-all":
            return route.fulfill(status=204)
        if url.netloc == ANDROID_HOST and local_path == "feedback-endpoint.json":
            return route.fulfill(json={"origin": ORIGIN if enabled else ""})
        if local_path == "config/feedback.json" and not android and enabled:
            return route.fulfill(json={"enabled": True, "endpoint": "/api/feedback"})
        if url.netloc == "feedback.test" and url.path.startswith("/api/"):
            requests.append((request.method, url.path))
            headers = request.all_headers()
            assert not ({"cookie", "authorization", "referer"} & headers.keys())
            body = request.post_data_buffer or b""
            environ = {}
            setup_testing_defaults(environ)
            environ.update(
                REQUEST_METHOD=request.method,
                PATH_INFO=url.path,
                CONTENT_TYPE=headers.get("content-type", ""),
                CONTENT_LENGTH=str(len(body)),
                HTTP_ORIGIN=headers.get("origin", ""),
                HTTP_ACCESS_CONTROL_REQUEST_METHOD=headers.get("access-control-request-method", ""),
                HTTP_ACCESS_CONTROL_REQUEST_HEADERS=headers.get("access-control-request-headers", ""),
                **{"wsgi.input": io.BytesIO(body), "wsgi.url_scheme": "https"},
            )
            response = {}

            def start_response(status, headers):
                response.update(status=int(status.split()[0]), headers=dict(headers))

            return route.fulfill(body=b"".join(gateway.application(environ, start_response)), **response)
        file = (ROOT / ("index.html" if local_path in ("", "feedback") else local_path)).resolve()
        if file.is_relative_to(ROOT) and file.is_file():
            return route.fulfill(path=file)
        return route.fulfill(status=404)

    page.route("**/*", respond)
    gateway.invalidate_results()
    config = {
        "PF_FEEDBACK_ENABLED": "1", "PF_FEEDBACK_ORIGIN": ORIGIN,
        "PF_FEEDBACK_GITHUB_TOKEN": "test-token", "PF_FEEDBACK_COLLECTOR_LOGIN": "test-collector",
        "PF_FEEDBACK_ANDROID": "1" if android else "0",
    }
    try:
        with (
            patch.dict(os.environ, config),
            patch.object(gateway, "collect", side_effect=collect),
            patch.object(gateway, "github_request", side_effect=lambda *_: list(issues)),
            patch.object(gateway, "take_slot", return_value=True),
        ):
            direct = not android and enabled and width > 360
            if android:
                page.goto(gateway.ANDROID_ORIGIN + "/assets/politicsfeed/index.html")
            else:
                page.goto(ORIGIN + ("/feedback" if direct else "/"))
            dialog = page.get_by_role("dialog")
            if not direct:
                assert not requests
                page.get_by_text("Impressum & Feedback", exact=True).click()
                page.get_by_role("button", name="App bewerten – freiwillige Umfrage").click()
            expect(dialog).to_be_visible()
            slider = dialog.get_by_role("slider")
            decrease = dialog.get_by_role("button", name="Bewertung um 0,1 Punkte senken")
            increase = dialog.get_by_role("button", name="Bewertung um 0,1 Punkte erhöhen")
            output = dialog.locator("#pf-feedback-value")
            slider.press("Home")
            expect(decrease).to_be_disabled()
            expect(output).to_have_text("0,1 / 5,0")
            increase.click()
            expect(output).to_have_text("0,2 / 5,0")
            slider.press("End")
            expect(increase).to_be_disabled()
            decrease.click()
            expect(output).to_have_text("4,9 / 5,0")
            assert dialog.evaluate("(element) => element.scrollWidth <= element.clientWidth")

            dialog.get_by_role("button", name="Gesamtergebnis ansehen").click()
            results_title = dialog.get_by_role("heading", name="Gesamtergebnis der Community")
            expect(results_title).to_be_focused()
            submit = dialog.get_by_role("button", name="Feedback senden")
            if not enabled:
                expect(submit).to_be_disabled()
                expect(dialog.get_by_text("Die Online-Auswertung ist noch nicht freigeschaltet.")).to_be_visible()
                assert not requests
                return

            expect(dialog.get_by_text("Es liegen noch keine Bewertungen vor.")).to_be_visible()
            assert requests == [("GET", "/api/feedback/results")]
            note = dialog.get_by_role("textbox")
            note.fill("Synthetischer Testfreitext")
            dialog.get_by_role("checkbox", name="Weltatlas & Karten").check()
            fail_write = True
            submit.click()
            expect(dialog.get_by_text("Speicherung nicht bestätigt.", exact=False)).to_be_visible()
            expect(note).to_have_value("Synthetischer Testfreitext")
            fail_write = False
            submit.click()
            expect(dialog.get_by_text("Ihre Rückmeldung wurde gespeichert.", exact=False)).to_be_visible()
            expect(results_title).to_be_focused()
            expect(dialog.get_by_text("4,90 / 5,0", exact=True)).to_be_visible()
            expect(note).to_have_value("")
            expect(output).to_have_text("3,0 / 5,0")
            expect(dialog.locator(".pf-result-panel").last.get_by_role("progressbar", name="Weltatlas & Karten")).to_have_attribute("value", "1")
            dialog.get_by_text("Alle 50 Bewertungsstufen anzeigen").click()
            expect(dialog.get_by_role("progressbar", name="4,9 Punkte", exact=True)).to_have_attribute("value", "1")
            assert len(issues) == 1
            if android:
                assert page.url.startswith(gateway.ANDROID_ORIGIN + "/")
            assert "Synthetischer Testfreitext" not in dialog.inner_text()
            assert not errors, errors
    finally:
        gateway.invalidate_results()
        page.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"))
        for width, enabled in [(360, False), (360, True), (1440, True)]:
            check_feedback(browser, width, enabled)
            print(f"Feedback: {width}px, Online-Sammlung {'an' if enabled else 'aus'} – OK")
        for enabled in (False, True):
            check_feedback(browser, 390, enabled, android=True)
            print(f"Feedback: Android-Ursprung, Online-Sammlung {'an' if enabled else 'aus'} – OK")
        browser.close()
