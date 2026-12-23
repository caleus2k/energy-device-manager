# SPDX-License-Identifier: Apache-2.0
# SPDX-FileCopyrightText: 2026 Energy Device Manager contributors
"""Optional local UI smoke test, requiring Playwright and a Chromium install.

No real Home Assistant instance or token is used.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os

from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root))
thread = Thread(target=server.serve_forever, daemon=True)
thread.start()
url = f"http://127.0.0.1:{server.server_port}/tests/mock-panel.html"

try:
    with sync_playwright() as p:
        executable = os.environ.get("CHROMIUM_PATH")
        opts = {"executable_path": executable} if executable else {}
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"], **opts)
        page = browser.new_page(viewport={"width": 1100, "height": 780})
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.goto(url)
        expect(page.get_by_text("Daten aktuell", exact=False)).to_be_visible()
        assert page.evaluate("fixture.writes.length") == 0
        row = page.locator("article").filter(has_text="sensor.waschmaschine")
        expect(row.get_by_role("button", name="Hinzufügen", exact=True)).to_be_visible()
        row.get_by_role("button", name="Hinzufügen", exact=True).click()
        expect(page.get_by_role("dialog")).to_be_visible()
        page.get_by_role("button", name="Abbrechen").click()
        assert page.evaluate("fixture.writes.length") == 0
        row.get_by_role("button", name="Ignorieren").click()
        page.get_by_label("Sensorstatus auswählen").select_option("ignored")
        expect(row.get_by_role("button", name="Wiederherstellen")).to_be_visible()
        row.get_by_role("button", name="Wiederherstellen").click()
        page.get_by_label("Sensorstatus auswählen").select_option("available")
        if path := os.environ.get("EDM_SCREENSHOT"):
            page.screenshot(path=path, full_page=True)
        row.get_by_role("button", name="Hinzufügen", exact=True).click()
        page.get_by_role("button", name="Einzelverbraucher hinzufügen", exact=True).click()
        expect(page.get_by_text("Einzelverbraucher hinzugefügt.", exact=False)).to_be_visible()
        assert page.evaluate("fixture.writes.length") == 1
        assert page.evaluate("fixture.prefs.device_consumption.length") == 2
        assert page.evaluate("fixture.prefs.device_consumption[0].name") == "Trockner Keller"
        assert page.evaluate("fixture.prefs.energy_sources[0].stat_energy_from") == "sensor.haus"
        assert page.evaluate("fixture.prefs.fixed_costs[0].number_amount") == 12.10
        page.get_by_label("Sensorstatus auswählen").select_option("added")
        expect(row.get_by_text("Eingebunden",exact=True)).to_be_visible()
        page.set_viewport_size({"width":390,"height":844})
        page.get_by_label("Sensorstatus auswählen").select_option("all")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert page.evaluate("""() => {
            const panel=document.querySelector('energy-device-manager-panel-v030b1');
            const root=panel.shadowRoot;
            const scroll=root.querySelector('.scroll-region');
            const header=root.querySelector('header');
            return scroll.clientHeight > 0 && scroll.scrollHeight > scroll.clientHeight &&
                scroll.getBoundingClientRect().top >= header.getBoundingClientRect().bottom - 1 &&
                scroll.scrollWidth <= scroll.clientWidth+1;
        }""")
        page.evaluate("""() => {
            const panel=document.querySelector('energy-device-manager-panel-v030b1');
            window.originalScroll=panel.shadowRoot.querySelector('.scroll-region');
            window.originalInput=panel.shadowRoot.querySelector('input');
        }""")
        page.get_by_role("button",name="Aktualisieren",exact=True).click()
        expect(page.get_by_text("Daten aktuell", exact=False)).to_be_visible()
        assert page.evaluate("""() => {
            const root=document.querySelector('energy-device-manager-panel-v030b1').shadowRoot;
            return root.querySelector('.scroll-region')===window.originalScroll &&
              root.querySelector('input')===window.originalInput;
        }""")
        if path := os.environ.get("EDM_MOBILE_SCREENSHOT"):
            page.screenshot(path=path, full_page=True)
        assert not errors, errors
        page.goto(url)
        expect(page.get_by_text("Daten aktuell", exact=False)).to_be_visible()
        page.evaluate("fixture.failWrite = true")
        row = page.locator("article").filter(has_text="sensor.waschmaschine")
        row.get_by_role("button",name="Hinzufügen",exact=True).click()
        page.get_by_role("button",name="Einzelverbraucher hinzufügen",exact=True).click()
        expect(page.get_by_text("Speichern oder Überprüfen fehlgeschlagen.",exact=False)).to_be_visible()
        assert page.evaluate("fixture.writes.length") == 1
        assert page.evaluate("fixture.prefs.device_consumption.length") == 1
        page.goto(url+"?nonadmin")
        expect(page.get_by_text("Diese Oberfläche ist nur für Administratoren verfügbar.")).to_be_visible()
        assert page.evaluate("fixture.writes.length") == 0
        print("Browser smoke tests passed: read, cancel, ignore/restore, add, preserve, mobile, failed write, administrator restriction.")
        browser.close()
finally:
    server.shutdown()
    server.server_close()
