# Energy Device Manager – Live-Testprotokoll

Stand: 23.12.2026
Testumgebung: Home Assistant Core 2026.11.1, mobile Home-Assistant-Oberfläche und Browser am Desktop.
Die Ergebnisse beruhen auf Rückmeldungen und Screenshots des Projektinitiators;
es gab keinen direkten Zugriff der Entwicklungsumgebung auf die HA-Instanz.
Keine privaten Geräte- oder Entitätsdaten werden protokolliert.

## 0.1.1-alpha

- [x] Mobile Oberfläche, korrigierte Darstellung und Sensorfilter getestet.
- [x] 48 Sensoren erkannt, davon zunächst 15 bereits eingebundene Verbraucher.
- [x] Manuelles Hinzufügen eines Verbrauchers mit Bestätigungsdialog.
- [x] Neu hinzugefügten Verbraucher im nativen Energie-Dashboard bestätigt.

## 0.2.0-alpha

- [x] Neue Oberfläche und serverseitige Verbindung geladen.
- [ ] Erster Hintergrundscan fehlgeschlagen: Home Assistant Recorder lehnt
  die gleichzeitige Angabe von Statistik-IDs und Statistiktyp ab.
  Fehler in 0.2.1 korrigiert, siehe CHANGELOG.md und PROVENANCE.md.
- [ ] Erfolgreicher Scan und neue Schreibpfade in dieser Version nicht bestätigt.

## 0.2.1-alpha

### Automatisierte Tests (Entwicklungsumgebung)
- [x] 22 JavaScript-Tests.
- [x] 16 Python-Tests inklusive zweier Recorder-Regressionstests mit simulierten HA-APIs.
- [x] Python-Syntax- und ZIP-Prüfung.
- [ ] Reale HA-Instanz ist nicht Teil dieser automatisierten Tests.

### Live-Tests
| Prüfung | Ergebnis | Nachweis |
| --- | --- | --- |
| Update und Start | Bestanden | Oberfläche nach Update geladen |
| Mobiles Layout | Bestanden | Screenshot ohne Überlagerungen |
| Serverseitiger Scan nach Recorder-Fix | Bestanden | 48 Sensoren, 17 eingebunden, 0 offen, 3 prüfen; Daten aktuell |
| Sensor ignorieren | Bestanden | Ein Kandidat unter Prüfen ignoriert |
| Ignorierliste über HA-Neustart | Bestanden | Nach HA-Neustart weiterhin nur 2 statt 3 unter Prüfen |
| Ignorierten Sensor wiederherstellen | Bestanden | Nutzer bestätigt Wiederherstellung |
| Gleiches Ignorierergebnis auf anderem Client | Ausstehend | Noch nicht ausdrücklich getestet |
| Hintergrundscan bei geschlossener EDM-Oberfläche | Noch nicht ausdrücklich bestätigt | Neue Benachrichtigung erhalten; ob EDM dabei geschlossen war, offen |
| Erkennung neu eingebundener Shelly-Entitäten | Bestanden | 22.12.: 51 statt 48 Sensoren; genau ein neuer offener Kandidat |
| Native HA-Benachrichtigung zum neuen Verbrauchssensor | Bestanden | 22.12.: Screenshot zeigt native Meldung mit dem neuen Energiesensor |
| Serverseitiges manuelles Hinzufügen | Bestanden | 22.12.: Neuer Shelly-Verbraucher im nativen Energie-Dashboard sichtbar (Screenshot, 18 Einzelgeräte) |
| Sichtprüfung bestehender Einzelverbraucher | Bestanden | 17 vorherige Einzelverbraucher weiterhin in der Ansicht; vollständiger Vergleich aller Energieeinstellungen nicht durchgeführt |
| Automatische Aufnahme eines einzelnen freigegebenen Sensors | Bestanden | 22.12.: Verbraucher nur aus Energiekonfiguration entfernt; in EDM erneut offen; Modus Automatisch aktiviert und Einmalfreigabe erteilt |
| Erfolgsmeldung nach automatischem Schreiben | Bestanden | Native Benachrichtigung meldet Aufnahme des ausdrücklich freigegebenen Verbrauchers |
| Serverseitige Nachprüfung der automatischen Aufnahme | Bestanden | Frischer Scan: 51 erkannt, 0 offen, 18 eingebunden, 3 prüfen |
| Automatisch hinzugefügter Verbraucher im nativen Dashboard | Bestanden nach Client-Neustart | Zunächst nicht sichtbar; nach vollständigem Neustart der Companion-App vom Nutzer bestätigt |
| Schutz vor gleichzeitigem Schreiben durch andere HA-Clients | Ausstehend | Keine garantierte atomare Aktualisierung |

### Beobachtung und nächste Schritte

Nach der automatischen Aufnahme zeigte das native Energie-Dashboard den
Verbraucher zunächst nicht an. EDM bestätigte wenig später 18 eingebundene
Verbraucher, und im gezeigten Protokollausschnitt war kein EDM-Fehler erkennbar.
Nach einem vollständigen Client-Neustart war der Verbraucher wieder sichtbar.
Es wurde kein zweiter Schreibversuch vorgenommen. Die Beobachtung spricht
für eine veraltete Client-Ansicht; die genaue Cache-Ursache ist nicht isoliert.
Für die nächste Version ist ein Hinweis zum Neuladen in der Erfolgsmeldung
der Automatik vorgesehen.

Kernablauf auf einer realen HA-Instanz bestanden. Noch offen bleiben
unabhängige Fremdinstallationen, ein ausdrücklich bestätigter Test vollständig
geschlossener EDM-Oberfläche, Prüfung konkurrierender Konfigurationsänderungen
und die Veröffentlichungsvorbereitung. Modus Benachrichtigen wurde nach dem
Test wieder aktiviert. Nächster Schritt: Code-, Sicherheits- und
Lizenzprüfung vor einer öffentlichen Beta.

Dieses Protokoll dokumentiert Tests nach der Veröffentlichung des 0.2.1-
Testarchivs. Der bereits ausgelieferte ZIP-Stand wurde nicht nachträglich verändert.


## 0.3.0-beta.1 – interner Testkandidat, 23.12.2026

### Automatisierte Tests
- [x] 23 JavaScript-Tests (Logik, simuliertes DOM).
- [x] 23 Python-Tests (19 Engine, 4 Adapter mit simuliertem HA).
- [x] Fall mit zwei Freigaben: unklarer erster Schreibvorgang, danach
  keine weiteren automatischen oder manuellen Schreibvorgänge, auch nach
  simuliertem Neustart; Prüfung muss bestätigt werden.
- [x] Speicherfehler vor Schreibbeginn verhindert nativen Schreibaufruf;
  fehlgeschlagene Verifikation und fehlgeschlagene Freigabe der Sperre
  belassen die Schutzmarkierung.
- [x] Zentrale Einstellungen ohne bisheriges Sperrfeld bleiben kompatibel.
- [x] UI-Sperre über Aktualisierungen hinweg, Bestätigungsdialog,
  Admin-Prüfung für Freigabe und zweisprachiger Neuladehinweis.
- [x] Python-Syntaxprüfung, JSON-Prüfung.
- [ ] Browser-Smoke-Test versucht; Chromium konnte wegen fehlender ausführbarer
  Browserdatei nicht gestartet werden. Kein Browser-Test bestanden.
- [ ] Echter HA-Store und native Energie-API nicht Bestandteil der automatisierten Tests; siehe gesonderter Live-Test.

### Live-Test am 23.12.2026
Umgebung: dieselbe Home-Assistant-Installation wie bei 0.2.1, Desktop-Browser
(Firefox). Grundlage sind die Rückmeldungen und Screenshots des Maintainers,
kein direkter Zugriff auf die Installation. Die genaue Core-Version wurde
für diesen Wiederholungstest nicht erneut angegeben.

| Prüfung | Ergebnis | Beobachtung |
| --- | --- | --- |
| Update und Neustart von HA | Bestanden laut Rückmeldung | HA und EDM starten normal; vollständige Protokollprüfung nicht bestätigt |
| Sensorerkennung und vorhandene Verbraucher | Bestanden | 51 Sensoren, nach manueller Entfernung eines Verbrauchers aus der nativen Verbraucherliste 17 eingebunden, einer offen, drei zur Prüfung |
| Erneute Erkennung eines bekannten Verbrauchers | Bestanden | Vorhandener Shelly erscheint als offen; keine erneute Entdeckungsbenachrichtigung, entsprechend der bestehenden Entdeckungs-Deduplizierung |
| Automatikmodus mit Freigabe | Bestanden | Bestätigungsdialog erscheint; danach Markierung für den nächsten Scan |
| Automatische Einbindung bei inaktivem EDM-Tab | Bestanden | Maintainer wechselte zum Energie-Tab; dort erschien die Erfolgsmeldung |
| Native Energieansicht | Bestanden | Der freigegebene Verbraucher ist im Einzelgeräte-Diagramm sichtbar |
| Erfolgsmeldung mit Neuladehinweis | Bestanden | Neue Meldung einschließlich Hinweis auf Neuladen des Dashboards bzw. App-Neustart sichtbar |

Keine personenbezogenen Gerätebezeichnungen, Entitäts-IDs oder Screenshots
werden im Repository veröffentlicht. Der EDM-Tab war bei der Erfolgsmeldung
laut Maintainer nicht der aktive Tab; dies ist kein isolierter Nachweis eines
Scans bei vollständig geschlossenem EDM-Tab oder Browser. Ein Schreibfehler
wurde nicht auf der produktiven Instanz provoziert.

### Noch offen
- [ ] Vollständiges HA-Backup und Prüfung aller HA-Protokolle ausdrücklich bestätigen.
- [ ] Ignorierliste nach Update überprüfen; Modus nach dem Test wieder auf Benachrichtigen stellen (Rückmeldung offen).
- [ ] Hintergrundscan bei vollständig geschlossenem EDM-Tab separat bestätigen.
- [ ] Schreibschutz im echten HA-Testsystem bei simuliertem Fehler verifizieren;
  nicht auf der produktiven Installation absichtlich stören.
- [ ] Unabhängige Installation, Browser-Smoke-Test in geeigneter Umgebung,
  CI und weitere Sicherheits-/Lizenzprüfung vor der öffentlichen Beta.

Die ausführbaren Dateien wurden nach dem beobachteten Test nicht geändert.
Nur die Dokumentation wurde ergänzt; das ursprüngliche Testarchiv wird
nicht überschrieben.


## Repository-CI – 23.12.2026

- [x] Workflow vorbereitet: vorhandene 46 Regressionstests und Python-Syntax.
- [x] Workflow-Datei lokal als YAML geprüft; Testbefehle erneut lokal ausgeführt.
- [x] Erster Testlauf auf GitHub Actions erfolgreich (EDM tests #1,
  Commit 09705a4, 21 Sekunden laut Screenshot des Maintainers).
- [ ] Reale HA-Integrationstests und Browser-Smoke-Test nicht in diesem CI-Workflow.

Nur Repository-Wartung; keine Änderung am getesteten Integrationscode.


## Lizenz- und Herkunftsupdate – 23.12.2026

Keine Änderung an der Programmlogik; neue SPDX-Kennzeichnung, Dokumentation,
Lizenzdateien und NOTICE. Der bisherige installierte Beta.1-Stand bleibt
unverändert. Python-Syntax und alle 46 Regressionstests erneut lokal geprüft.
Der GitHub-Testlauf nach dem Lizenz-Commit war laut Maintainer erfolgreich.
Nach der separaten Historienbereinigung hat der Maintainer erneut acht
Commits, private Sichtbarkeit, Apache-2.0 und einen grünen Testlauf
(Commit 490e4a9) im neuen aktiven Repository bestätigt.

## 0.3.0-beta.2 – HACS-Vorbereitung, 23.12.2026

- [x] Manifest mit Projektlinks, Mindestversion in hacs.json, beide eigenen
  PNG-Symbole, Versionskonsistenz, Lizenz/NOTICE und Komponentenstruktur
  durch sechs neue lokale Python-Paketprüfungen geprüft.
- [x] 29 Python- und 23 JavaScript-Tests lokal bestanden; Syntaxprüfung bestanden.
- [ ] Erneuter GitHub-Testlauf des Beta.2-Commits.
- [x] Update von Beta.2 auf der bisherigen echten HA-Instanz; normaler HA-Start,
  EDM funktioniert und keine EDM-Fehler im Startprotokoll laut Maintainer.
- [x] Praxisszenario Hintergrund-Automatik: nach vereinbartem Schließen der HA-Oberfläche
  und drei Minuten Wartezeit wurde HA erneut geöffnet; der freigegebene
  Verbraucher war im Energie-Dashboard vorhanden und die Benachrichtigung lag vor.
- [ ] Unabhängige Installation und realer Schreibschutz-Fehlertest.
- [ ] HACS-/Hassfest-Validierung und Installation über HACS nach Freigabe.

Die lokalen Tests sind keine offiziellen HACS-Prüfungen. Die Erkennungs-
und Schreiblogik bleibt gegenüber Beta.1 unverändert; die versionsgebundenen
UI- und Cache-Kennungen wurden auf Beta.2 aktualisiert.

### Live-Nachtest Beta.2 – 23.12.2026

Grundlage: Rückmeldung des Maintainers, kein direkter Zugriff auf die
HA-Instanz. Derselbe bereits integrierte Einzelverbrauchszähler wurde aus
der nativen Energieliste entfernt und für die einmalige EDM-Automatik
freigegeben. Der vereinbarte Test sah das vollständige Schließen der
HA-Tabs und des Browsers vor. Der Maintainer berichtete nach drei Minuten
Wartezeit und erneutem Öffnen von HA, dass der Verbraucher wieder im
Energie-Dashboard vorhanden und die Erfolgsmeldung verfügbar war.
Das vereinbarte Hintergrundszenario ist damit praktisch bestanden; der
genaue Zeitpunkt des serverseitigen Schreibens relativ zum Schließen
der Oberfläche wurde nicht separat aufgezeichnet. Keine absichtliche
Störung oder unklare Schreibsituation auf der produktiven Instanz erzeugt.

Noch zu bestätigen: Protokoll nach dem Automatiktest (beim Start keine
EDM-Fehler), Rückkehr in den Modus Benachrichtigen, Erhalt der Ignorierliste
im Detail und genauer HA-Core-Stand. Unabhängiger Installations- und
Fehlertest sowie HACS/Hassfest-Prüfungen bleiben offen. Die Integration
selbst wurde für diesen Dokumentationsnachtrag nicht geändert.

## 0.3.0-beta.3 – Abschlussprüfung im privaten Projekt, 23.12.2026

- [x] 34 Python- und 25 JavaScript-Tests lokal bestanden (59 gesamt).
- [x] Syntaxprüfung, simulierte Start-/Entladefehler, unterbrochene Scans,
  Abbruch unbestätigter Dialoge, verweigerte Nicht-Admin-Aufrufe und
  zusätzliche Validierungswarnungen geprüft.
- [x] Hosted GitHub CI für Beta.3: Maintainer meldet grünen Lauf (23.12.2026).
- [x] Beta.3-Praxistest auf der bestehenden HA-Instanz: nach Anleitung (Backup, Update,
  Neustart, EDM/Protokollprüfung, einzelner freigegebener Verbraucher mit
  geschlossener Oberfläche, drei Minuten warten, Dashboard und Meldung prüfen)
  meldete der Maintainer alle Tests erfolgreich.
  Einzelmesswerte, genauer Zeitpunkt, vollständiges Protokoll und separater
  Nachweis der Ignorierliste wurden dabei nicht übermittelt.
- [ ] Offizielle HACS-/Hassfest-Prüfungen und unabhängige Marketplace-Installation.

Die bestehende HA-Instanz bleibt die praktische Testumgebung; wegen
begrenzter Ressourcen wird keine zusätzliche VM eingerichtet. Der reale
Schreibschutz-Fehlertest wird bis zu einer geeigneten isolierten Umgebung
oder einem unabhängigen Tester zurückgestellt. Es werden keine absichtlichen
Schreibfehler im Produktivsystem erzeugt. Die simulierten Tests ersetzen
diese offenen Prüfungen nicht. Siehe REVIEW.md.

## Marketplace-Prüfworkflow – 23.12.2026

- [x] HACS- und Hassfest-Action-Definitionen samt Hauptlizenzen am vom
  Maintainer ermittelten Commit eingesehen; auch Checkout-Lizenz am
  verwendeten Commit sowie dortiges Abhängigkeitslizenzverzeichnis geprüft.
- [x] Separater manuell startbarer Workflow erstellt. YAML-Struktur,
  Leserechte, feste Action-Referenzen und fehlende Ausnahmeliste geprüft.
- [x] Echter GitHub-Lauf auf main im privaten Repository: Hassfest bestanden; HACS wegen privater Sichtbarkeit abgebrochen.
- [x] Erneute Prüfungen nach öffentlicher Freigabe: HACS zunächst wegen fehlender Topics fehlgeschlagen; Manifest-Kategorie zunächst Warnung, nach Ergänzung beseitigt.
- [x] Maintainer meldet am 23.12.2026 beide Prüfungen grün, nachdem die Topics einzeln gespeichert und die Kategorie ergänzt wurden. Kein direkter Zugriff auf den abschließenden Lauf durch den prüfenden Assistenten.
- [ ] Commit und Link zum abschließenden erfolgreichen Lauf ergänzen; öffentlicher Pre-Release und tatsächliche Marketplace-Installation/-Update prüfen.

Die Validatoren greifen auf ihre jeweils vorgesehene Repository-Quelle
im GitHub-Runner zu, nicht auf Home Assistant. Sie verwenden veränderliche
upstream Container-Tags; Ergebnisse sind daher zeitabhängig.
Ein fehlgeschlagener, übersprungener oder abgebrochener Lauf darf nicht
als bestanden dokumentiert werden. Kein neues GitHub-Commit oder HA-Update
wurde vom prüfenden Assistenten ausgeführt.
