# Energy Device Manager – deutsche Anleitung

**Aktueller Kandidat: 0.3.0-beta.3 – 23.12.2026 · öffentlicher Beta-Kandidat**

EDM ist eine lokale, herstellerunabhängige Custom Integration für Home
Assistant. Sie findet Energie- und Leistungssensoren und hilft, noch nicht
erfasste Einzelverbraucher im nativen Energie-Dashboard einzubinden.

## Neu in 0.3.0-beta.3

- Teilweise eingerichtete Hintergrundprüfungen werden bei Startfehlern aufgeräumt.
- Ohne bestätigten Dialog erfolgt nach Navigation keine neue Freigabe.
- Hinweise oder Ausfälle der zusätzlichen HA-Validierung werden gelb statt grün angezeigt.
- 59 lokale automatisierte Tests bestanden; GitHub-Testlauf und Praxistest
  von Beta.3 laut Maintainer erfolgreich (23.12.2026).

## Neu in 0.3.0-beta.2

- HACS-Metadaten, Projektlinks, eigenes EDM-Symbol sowie sechs lokale Paketprüfungen.
- Versionskennungen aktualisiert, keine Änderung an Erkennung oder Energie-Schreiblogik.
- Praxistest am 23.12.2026: normaler HA-Start, EDM funktioniert. Nach der
  vereinbarten Hintergrundprüfung mit geschlossenem HA-Client und drei Minuten
  Wartezeit war der freigegebene Verbraucher im Energie-Dashboard vorhanden,
  ebenso die Erfolgsmeldung. Genauer Schreibzeitpunkt nicht separat protokolliert.
- Mindestversion zunächst konservativ auf Core 2026.11.1 gesetzt; neuere Core-Versionen sind nicht garantiert kompatibel.

**EDM ist öffentlich, aber noch nicht im Standardkatalog des Marketplace.**
Home Assistant ab 2026.11 enthält den Marketplace; die technischen
HACS-Bezeichnungen bleiben erhalten. Am 23.12.2026 meldete der Maintainer
erfolgreiche HACS- und Hassfest-Prüfungen nach Ergänzung der GitHub-Topics
und der Manifest-Kategorie Energie – Zähler und Überwachung.
Die Mindestversion ist Core 2026.11.1. Sobald die Beta als nummerierter
GitHub-Pre-Release veröffentlicht ist, kann der Installationsversuch als
benutzerdefiniertes Repository mit aktivierten Vorabversionen erfolgen.
Ein tatsächlicher Marketplace-Installations-/Updatetest, unabhängige
Tests und die Aufnahme in den Standardkatalog stehen noch aus.
Details: [Marketplace-Vorbereitung](HACS_PREPARATION.md) und [Prüfbericht](REVIEW.md).

## Update von einer früheren EDM-Version oder Erstinstallation

1. Erstelle ein vollständiges Home-Assistant-Backup.
2. Lade für eine manuelle Installation den Quellcode als ZIP der passenden nummerierten
   GitHub-Veröffentlichung herunter und entpacke ihn.
3. Ersetze den Integrationsordner `/config/custom_components/energy_device_manager`
   durch den neuen Ordner `custom_components/energy_device_manager` aus der ZIP.
   Lizenz- und Herkunftsdokumente bitte mitkopieren.
4. Starte Home Assistant Core neu. Bei einem Update muss die Integration nicht
   entfernt oder neu eingerichtet werden.
5. Nur bei Erstinstallation: Einstellungen → Geräte & Dienste → Integration
   hinzufügen → Energy Device Manager.
6. Öffne den Seitenleisteneintrag mit einem Administratorkonto. Lade den
   Browser ggf. vollständig neu oder schließe und öffne die Companion-App.

## Neu in 0.3.0-beta.1

- Vor jedem Schreibvorgang wird eine Sperrmarkierung in den EDM-Einstellungen
  gespeichert. Bei nicht eindeutig bestätigtem Ergebnis bleiben weitere
  EDM-Schreibvorgänge (auch nach einem normalen Neustart) gesperrt.
  Der Hintergrundscan und die Anzeige können weiterlaufen.
- Prüfe bei einer Sperre zuerst die nativen Energie-Einstellungen, dann
  „Prüfung bestätigen“ in EDM. Damit wird auf „Benachrichtigen“ gewechselt
  und alle ausstehenden Automatikfreigaben werden verworfen. Die Bestätigung
  schreibt selbst keinen Energie-Eintrag.
- Automatische Erfolgsmeldungen enthalten einen Hinweis zum Neuladen des
  Energie-Dashboards bzw. Neustart der App.
- Vorhandene Ignorierliste und Einstellungen werden beibehalten.
- 46 automatisierte Tests mit simulierten Schnittstellen sind bestanden.
  Live-Test am 23.12.2026: Update, Erkennung, freigegebene Automatik bei
  inaktivem EDM-Tab, nativer Dashboard-Eintrag und Erfolgsmeldung bestätigt.
  Schreibfehler wurden nur simuliert; vollständig geschlossener Tab und
  unabhängige Installation bleiben offen. Siehe [TESTING.md](TESTING.md).

Die Sperre setzt eine funktionsfähige Speicherung voraus. Sie ist keine
Garantie gegen Dateisystemfehler oder gleichzeitige Änderungen durch HA
selbst. Während einer aktiven Sperre nicht auf eine ältere EDM-Version
zurückwechseln: ältere Versionen kennen diese Schutzfunktion nicht.

## Fehlerkorrektur 0.2.1

Die Version 0.2.0 wurde auf Core 2026.11.1 geladen, der Recorder lehnte jedoch
die gleichzeitige Angabe von Statistik-ID- und Typfilter ab. Die korrigierte
Version fragt nur die relevanten IDs ab und kontrolliert danach weiterhin
die Summenstatistik. Es ist keine Neueinrichtung der Integration notwendig.

## Neu seit 0.2.0

- Serverseitiger Scan nach dem HA-Start und alle 60 Sekunden, auch bei
  geschlossenem Browser. Die Anzeige liest den letzten Scan alle 30 Sekunden.
- Zentrale, dauerhaft in HA gespeicherte Ignorierliste (Entitäts-IDs).
  Alle Administratoren sehen dieselben Einstellungen. Alte browserlokale
  Einträge aus 0.1.x werden bewusst nicht automatisch übernommen.
- Drei Betriebsmodi:
  - **Manuell:** keine automatischen Benachrichtigungen oder Einbindungen.
  - **Benachrichtigen (Standard):** neue, eindeutige offene Energiesensoren
    werden einmalig im nativen HA-Benachrichtigungsbereich gemeldet;
    auch bereits vorhandene offene Kandidaten beim ersten Scan.
    Kein Eintrag im Energie-Dashboard ohne Bestätigung.
  - **Automatisch (mit Freigabe):** nach ausdrücklicher Aktivierung kannst du
    einen eindeutigen Sensor einzeln für die einmalige Aufnahme freigeben.
    Erst der nächste Scan oder ein ausdrücklich angeforderter Scan nimmt ihn
    auf, sofern die Sensoridentität und alle Sicherheitsprüfungen übereinstimmen.
    Neue, nicht freigegebene Kandidaten werden gemeldet, nicht hinzugefügt.
    Die Freigabe kann zurückgezogen werden und wird beim Ignorieren oder beim
    Wechsel in einen anderen Modus gelöscht. Keine Freigabe bleibt nach einem
    Schreibversuch bestehen, auch im Fehlerfall. Bei mehreren Freigaben wird
    maximal eine pro Scan verarbeitet. Nach Wiederherstellung eines Backups
    können darin gespeicherte, noch offene Freigaben wieder aktiv sein.
- Native HA-Benachrichtigungen, keine Handy-Pushs oder Gotify-Anbindung.
  Ein neuer Hinweis desselben Typs ersetzt den alten; die EDM-Liste bleibt
  die Übersicht aller Kandidaten.

## Bedeutung der Filter

- **Offen:** geeignete Einheit, Sensorattribute, Messwert und Summenstatistik;
  nur nach Bestätigung als Einzelverbraucher hinzufügen.
- **Eingebunden:** exakt dieser Sensor ist bereits als Einzelverbraucher erfasst.
- **Prüfen:** keine geeigneten Attribute/Statistik, nicht verfügbar oder
  potenzielle Doppelzählung, etwa durch bereits verwendete Gerätesensoren.
- **Nur Leistung:** W-/kW-Sensor, kann nicht direkt als kWh-Sensor verwendet
  werden. Ein Integrationshelfer kann nötig sein, wird noch nicht erstellt.
- **Einspeisung / Erzeugung:** Namenshinweise blockieren die direkte Aufnahme.
- **Leistung am Energiegerät:** Gerät verfügt über einen Energiezähler.
- **Bereits verwendet:** in der Energiekonfiguration referenziert.
- **Ignoriert:** zentral ausgeblendete Kandidaten; kann wiederhergestellt werden.

## Empfohlener Test

1. Nach dem Update eine Minute warten. Prüfen, ob die bisher eingebundenen
   Verbraucher und die offenen Kandidaten weiterhin korrekt erscheinen.
2. Modus **Benachrichtigen** belassen, Oberfläche schließen und im
   HA-Benachrichtigungsbereich nachsehen. Wenn keine offenen eindeutigen
   Sensoren existieren, testweise einen neuen geeigneten, noch nicht
   eingebundenen Energieverbraucher integrieren und Recorder-Statistik abwarten.
3. Einen Kandidaten ignorieren, App neu öffnen und HA neu starten. Ignorierte
   Entität muss auch danach im Filter „Ignoriert“ erscheinen. Wiederherstellen.
4. Einen echten Einzelverbraucher manuell hinzufügen. Native Energie-
   Einstellungen auf den neuen Eintrag sowie unveränderte Bestandsdaten prüfen.
5. Erst danach optional Automatik einschalten und genau einen eindeutig
   geeigneten Einzelverbraucher freigeben. Oberfläche schließen, nächsten Scan
   abwarten und den Eintrag in den nativen Energie-Einstellungen prüfen.

## Grenzen und Sicherheit

Die Version 0.1.1 (Layout, Aufnehmen eines Verbrauchers und Prüfung im
nativen Dashboard) wurde auf der Zielinstanz erfolgreich getestet. In 0.2.0
wurde der Recorder-Fehler im Live-Test gefunden. Die Live-Tests von 0.2.1 haben Erkennung, Benachrichtigung, Ignorierliste
sowie manuelles und einzeln freigegebenes automatisches Hinzufügen auf einer
HA-Instanz bestätigt. Beim automatischen Hinzufügen war eine App-Neuladung
nötig, um den Eintrag im Dashboard zu sehen. Details: [TESTING.md](TESTING.md).
22 JavaScript- und 16 Python-Tests mit simulierten
Daten sind erfolgreich; Python-Syntaxprüfung ebenfalls. Kein echter
Chromium-/Mobile-Rendering-Test dieser Version.

EDM nutzt die native interne HA-Energieverwaltung, ändert keine
`.storage/energy`-Datei direkt und verlangt keine eigenen Zugriffstoken.
Nur die Liste der Einzelverbraucher wird aktualisiert; bestehende Einträge,
Energiequellen und weitere Einstellungen werden nach dem Schreiben verglichen.
Andere Clients und HA selbst können gleichzeitig Änderungen vornehmen.
EDM serialisiert nur seine eigenen Aktionen, daher bitte während eines Tests
keine Energie-Einstellungen in einem anderen Tab oder Gerät bearbeiten.
Bei unklarem Speicherausgang die Energie-Einstellungen zuerst kontrollieren,
nicht blind erneut hinzufügen. Die interne API kann sich bei HA-Updates ändern.

Kein Algorithmus kann anhand von Sensorattributen und Namen sicher die reale
Stromrichtung, Gesamtzähler, Unterzähler oder elektrisch überlappende Geräte
bestimmen. EDM sperrt erkennbare Einspeisung, bereits erfasste Sensoren und
für die Automatik mehrdeutige oder nicht stabil registrierte Zähler.
Die tatsächliche Verbrauchszuordnung bleibt Verantwortung des Nutzers.
Die Ignorierliste basiert auf Entitäts-IDs: Umbenennungen können einen
Kandidaten erneut sichtbar machen. Die Einmalfreigabe dagegen ist an
Registrierungs-ID, Geräte-ID, Entitäts-ID und weitere Merkmale gebunden.

Uninstall: Integration entfernen, ihren Ordner löschen und Core neu starten.
Vorhandene Energie-Dashboard-Verbraucher und Statistiken bleiben erhalten.
Die zentrale EDM-Einstellungsdatei bleibt bei Neuinstallation erhalten.

## Automatisierte GitHub-Tests

Der Workflow `.github/workflows/tests.yml` prüft bei Uploads auf main,
Pull Requests nach main oder manuellem Start die Python-Syntax und die
bestehenden Python-/JavaScript-Tests auf einem GitHub-Linux-Runner.
Keine Verbindung zu Home Assistant, keine Paketinstallation, keine
automatische Veröffentlichung. Die einzige externe Aktion steht mit
Versions- und Lizenzreferenz in PROVENANCE.md und THIRD_PARTY_NOTICES.md.
Der erste GitHub-Testlauf war am 23.12.2026 erfolgreich (21 Sekunden). Private Repositorys
verbrauchen gegebenenfalls das im GitHub-Konto enthaltene CI-Kontingent;
vorab Abrechnungseinstellungen prüfen.

## Transparenz

Eigene neu geschriebene Implementierung mit KI-Unterstützung; keine
beabsichtigte Quellcode-Übernahme aus EnergyCalc, PowerCalc oder anderen
Projekten. Alle technischen Referenzen stehen in [PROVENANCE.md](PROVENANCE.md),
Fremdlizenzen und Hinweise in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
Das Projekt wurde von **Caleus2k** initiiert und wird von diesem gepflegt;
die KI-Unterstützung ist ausdrücklich dokumentiert. Für künftige
Veröffentlichungen wurde die anerkannte [Apache-2.0-Lizenz](LICENSE) gewählt.
[NOTICE](NOTICE) enthält die Projektzuordnung. Die früheren ausgelieferten
MIT-Stände bleiben unverändert; ihre ursprüngliche Lizenz ist in
[licenses/MIT-legacy.txt](licenses/MIT-legacy.txt) erhalten. Details und
offene Prüfungen stehen in [LICENSING.md](LICENSING.md). Es gibt keinen
Tracking- oder Lizenzserver. Das aktive Repository ist öffentlich.
Die Kandidaten 0.3.0-beta.2 und Beta.3 verwenden Apache-2.0; das frühere 0.3.0-beta.1-Archiv
wird nicht nachträglich unter einem anderen Lizenznamen neu ausgeliefert.
