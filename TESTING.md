# Energy Device Manager – Live-Testprotokoll

Stand: 22.12.2026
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
