# Energy Device Manager – deutsche Anleitung

**Version 0.1.1-alpha – überarbeitete mobile Oberfläche, 19.12.2026**

## Installation zum Testen

1. Erstelle ein vollständiges Home-Assistant-Backup oder nutze eine Test-VM.
2. Entpacke die ZIP-Datei auf deinem Rechner.
3. Kopiere den Ordner `custom_components/energy_device_manager` vollständig in
   `/config/custom_components/` in Home Assistant (z. B. über Samba oder
   Studio Code Server). Die vollständige Struktur muss so aussehen:

       /config/custom_components/energy_device_manager/
         __init__.py
         config_flow.py
         manifest.json
         strings.json
         translations/
         static/

   Lizenz- und Herkunftsdokumente liegen zusätzlich im Integrationsordner.
4. Starte Home Assistant Core neu.
5. Einstellungen → Geräte & Dienste → Integration hinzufügen. Suche nach
   **Energy Device Manager** und bestätige.
6. Der neue Eintrag sollte links in der Seitenleiste erscheinen; öffne ihn
   mit einem Administratorkonto.

## Update von 0.1.0 auf 0.1.1

Ersetze nur den bestehenden Integrationsordner durch den neuen
`custom_components/energy_device_manager`. Starte Home Assistant Core neu,
lade Firefox mit Strg+F5 neu und schließe/öffne die Android-App bei Bedarf.
Die Integration muss nicht entfernt oder neu eingerichtet werden.

## Was die Alpha kann

EDM liest deine vorhandenen Energiesensoren und Leistungssensoren aus.
Bei geöffneter Oberfläche werden neue Sensoren im 30-Sekunden-Takt erkannt.
Entitäten sind nach Geräte-ID gruppiert. Standardmäßig erscheinen nur offene
Verbrauchskandidaten; die übrigen Sensoren bleiben in den Filtern verfügbar.
Messwerte werden für die Anzeige auf maximal zwei Nachkommastellen gerundet,
Originaldaten bleiben unverändert. Die mobile Liste hat einen eigenen
Scrollbereich; die Kopfzeile und Suchfelder bleiben beim Aktualisieren bestehen.

- **Offen:** geeigneter Energiezähler mit Summenstatistik, noch nicht in der
  Energiekonfiguration entdeckt. Vor der Einbindung muss der tatsächliche
  Einzelverbrauch vom Nutzer bestätigt werden.
- **Eingebunden:** exakt dieser Zähler ist bereits als Einzelverbraucher erfasst.
- **Prüfen:** Sensorattribute, Statistik, Verfügbarkeit oder potenzielle
  Doppelzählung verhindern die direkte Einbindung. Dazu zählen alternative
  Zähler desselben bereits verwendeten Geräts.
- **Nur Leistung:** ein W-/kW-Sensor, kann nicht direkt als kWh-Sensor verwendet
  werden. Home Assistant kann dafür einen Integrationshelfer anbieten.
- **Einspeisung / Erzeugung:** Namenshinweise (z. B. Energieeinspeisung,
  Export, Returned energy) blockieren die direkte Aufnahme als Verbrauch.
  Die Erkennung ist eine vorsichtige Heuristik und keine sichere Aussage
  über die tatsächliche Stromrichtung.
- **Leistung am Energiegerät:** Gerät verfügt über einen Energiezähler; es wird
  keine automatische Zuordnung oder Umrechnung vorgenommen.
- **Bereits verwendet:** Entität ist in der Energiekonfiguration referenziert.
- **Ignoriert:** Ausblenden innerhalb dieser Oberfläche, pro Browser/Konto.

Der Scan ist herstellerunabhängig. Mehrere Entitäten desselben Geräts können
mehrere unterschiedliche Messwerte oder auch denselben Verbrauch in mehreren
Zählern darstellen. EDM kann das in dieser Fassung nicht sicher unterscheiden.

## Erster Test (empfohlen)

- Zuerst **nichts hinzufügen**, sondern prüfen, ob alle erwarteten Shelly-
  und Zigbee-Energiezähler erscheinen. Wenn eine Statistik noch fehlt,
  etwas warten und erneut aktualisieren.
- Prüfe, ob die schon eingerichteten Verbraucher korrekt als eingebunden
  angezeigt werden.
- Falls das stimmt, wähle genau einen bisher nicht erfassten echten
  Einzelverbraucher. Klicke **Hinzufügen** und bestätige erst nach Prüfung
  der Entitäts-ID. Keine Solarproduktion, Einspeisung, Gesamtzähler oder
  Teilverbräuche doppelt eintragen.
- Gehe in die originalen Energie-Einstellungen und überprüfe den neuen Eintrag
  sowie die unveränderten bisherigen Verbraucher und Energiequellen.
  Gegebenenfalls die Seite neu laden.
- Während des Tests keine anderen Energie-Einstellungen in anderen Tabs oder
  auf anderen Geräten bearbeiten. Eine konkurrierende Änderung kann trotz
  erneuter Prüfung kurz vor dem Speichern zu einem Konflikt führen.
- Bei unklarem Speicherausgang zunächst die originalen Energie-Einstellungen
  prüfen und nicht blind erneut hinzufügen.

## Grenzen

Die Erkennung läuft nur bei geöffneter EDM-Seite. Dauerhafte serverseitige
Erkennung, automatische Benachrichtigung, vollautomatische Aufnahme und
automatische kWh-Helfer sind noch nicht implementiert.
Der Stand erfordert weiterhin manuelle Freigabe. Installation, Menü und
Erkennung der Version 0.1.0 wurden auf einer realen Instanz bestätigt.
Version 0.1.1, mobile Darstellung und tatsächliche Schreibvorgänge sind noch
nicht auf der Zielinstanz geprüft. 21 automatisierte Logik-/DOM-Tests sind
erfolgreich; sie ersetzen keinen Test im echten Browser.

Einzelverbraucher werden beim Entfernen von EDM nicht aus dem Energie-
Dashboard entfernt. Die Dateien in `.storage` werden von EDM nicht direkt
bearbeitet. Es werden keine eigenen Zugriffstoken benötigt.

## Transparenz

Eigene neu geschriebene Implementierung (mit KI-Unterstützung); keine
Quellcode-Übernahme aus EnergyCalc, PowerCalc oder anderen Projekten
beabsichtigt. Alle konsultierten technischen Referenzen stehen in
[PROVENANCE.md](PROVENANCE.md), Fremdlizenzen und Hinweise in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Die vorgeschlagene Projektlizenz
ist MIT. Vor öffentlicher Veröffentlichung sind Lizenzgeber, GitHub-Name,
eigene Projektdokumentations-URL und Kompatibilität zu bestätigen.
