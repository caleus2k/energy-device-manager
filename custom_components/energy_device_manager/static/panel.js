// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 Energy Device Manager contributors
// Original UI. Home Assistant panel and WebSocket API references: PROVENANCE.md.
import { groupSensors, formatReading } from "./logic.js";

const messages = {
  de: {
    heading: "Energieverbraucher", subtitle: "Energieverbraucher finden, prüfen und hinzufügen.",
    refresh: "Aktualisieren", energy: "Energie-Einstellungen", ready: "Bereit zur Prüfung",
    available: "Offen", added: "Eingebunden", review: "Prüfen", power: "Nur Leistung",
    used: "Bereits verwendet", ignored: "Ignoriert", all: "Alle", search: "Gerät oder Entität suchen",
    empty: "Keine passenden Sensoren.", loading: "Lese Geräte und Energiekonfiguration …",
    add: "Hinzufügen", ignore: "Ignorieren", restore: "Wiederherstellen",
    device: "Gerät", choose: "Sensorstatus auswählen", refreshOk: "Daten aktuell",
    export: "Einspeisung / Erzeugung", export_hint: "Der Sensorname deutet auf Einspeisung oder Erzeugung hin. Kein direktes Hinzufügen als Verbrauch.",
    companion: "Leistung am Energiegerät", companion_power: "Am Gerät gibt es bereits einen Energiezähler. Keine automatische Zuordnung oder Umrechnung.",
    noOpen: "Keine offenen Verbrauchssensoren. Weitere Sensoren sind über die Filter verfügbar.",
    detailsShow: "Entitäts-ID",
    dashboard: "Als Einzelverbraucher im Energie-Dashboard vorhanden.",
    source: "In der Energiekonfiguration bereits verwendet.",
    attributes: "Einheit oder Sensorattribute sind nicht geeignet.",
    unavailable: "Kein gültiger, nichtnegativer Messwert vorhanden.",
    statistics: "Keine passenden Summenstatistiken verfügbar. Später erneut prüfen.",
    same_device: "Ein Sensor dieses Geräts wird bereits verwendet. Doppelzählung prüfen.",
    power_only: "Watt ist keine Energie. Erstelle oder nutze einen Integrationshelfer in den Energie-Einstellungen.",
    multiple: "Mehrere Energiezähler am selben Gerät – nur den tatsächlich gewünschten Gesamtverbrauch wählen.",
    confirm: "Nur hinzufügen, wenn dieser Sensor den Verbrauch eines Einzelgeräts erfasst. Kein Solarertrag, Einspeisezähler oder bereits erfasster Teilverbrauch.",
    cancel: "Abbrechen", save: "Einzelverbraucher hinzufügen",
    saved: "Einzelverbraucher hinzugefügt. Das Energie-Dashboard ggf. neu laden.",
    verifyWarning: "Die Konfiguration wurde beantwortet, konnte aber nicht vollständig verifiziert werden. Bitte im Energie-Dashboard überprüfen; nicht erneut blind hinzufügen.",
    validationWarning: "Eintrag vorhanden. Home Assistant meldet Hinweise zu diesem Verbraucher; bitte in den Energie-Einstellungen prüfen.",
    validationUnavailable: "Eintrag vorhanden; die zusätzliche Validierung war nicht verfügbar. Bitte im Energie-Dashboard prüfen.",
    failed: "Daten konnten nicht geladen werden. Keine automatische Änderung.",
    writeFailed: "Speichern oder Überprüfen fehlgeschlagen. Prüfe zuerst die Energie-Einstellungen, bevor du es erneut versuchst.",
    noPermission: "Diese Oberfläche ist nur für Administratoren verfügbar.",
    writeBlocked: "Schreibschutz aktiv. Ein Vorgang konnte nicht vollständig bestätigt werden. Prüfe zuerst die Energie-Einstellungen. Betroffener Sensor:",
    writeReview: "Prüfung bestätigen", writeReviewTitle: "Energie-Einstellungen geprüft?",
    writeReviewCaution: "Bestätige erst nach der Kontrolle des Energie-Dashboards. Die Automatik wird deaktiviert, alle ausstehenden Freigaben werden verworfen. Es wird kein Verbraucher hinzugefügt.",
    mode: "Betriebsmodus", local: "Beta 0.3.0-beta.3",
    manual: "Manuell", notify: "Benachrichtigen", auto: "Automatisch (mit Freigabe)",
    modeHelp: "Manuell: selbst hinzufügen. Benachrichtigen: neue passende Sensoren melden. Automatisch: nur einzeln freigegebene Sensoren hinzufügen.",
    changeMode: "Modus speichern", confirmAuto: "Automatik aktivieren?",
    autoCaution: "Nur einzeln freigegebene, eindeutig geeignete Sensoren werden beim nächsten Scan hinzugefügt. Ohne Freigabe wird nichts verändert.",
    approve: "Automatik freigeben", revoke: "Freigabe zurückziehen", approved: "Für nächsten Scan freigegeben",
    approveCaution: "Bestätige, dass dieser Sensor ausschließlich einen noch nicht erfassten Einzelverbrauch misst. Die Freigabe gilt einmalig für diesen Sensor.",
    settingsSaved: "Einstellung gespeichert.", waiting: "Warte auf ersten serverseitigen Scan …",
    help: "Der Server prüft alle 60 Sekunden, auch bei geschlossener Oberfläche. Die Anzeige aktualisiert sich alle 30 Sekunden.",
    ignoreHelp: "Die Ignorierliste wird zentral in Home Assistant gespeichert. Frühere browserlokale Einträge werden nicht automatisch übernommen.",
    details: "Hinweis", back: "Zurück", menu: "Menü öffnen",
  },
  en: {
    heading: "Energy consumers", subtitle: "Discover, review and add individual energy consumers.",
    refresh: "Refresh", energy: "Energy settings", ready: "Ready for review",
    available: "Available", added: "Added", review: "Review", power: "Power only",
    used: "Already used", ignored: "Ignored", all: "All", search: "Search devices or entities",
    empty: "No matching sensors.", loading: "Reading devices and energy preferences …",
    add: "Add", ignore: "Ignore", restore: "Restore",
    device: "Device", choose: "Filter sensor status", refreshOk: "Up to date",
    export: "Export / generation", export_hint: "The sensor name suggests export or generation. Direct addition as consumption is blocked.",
    companion: "Power on metered device", companion_power: "The device has an energy counter. No automatic pairing or conversion.",
    noOpen: "No available consumption sensors. Other sensors are available via the filters.",
    detailsShow: "Entity ID",
    dashboard: "Already listed as an individual consumer.",
    source: "Already referenced in energy preferences.",
    attributes: "Unsupported unit or sensor attributes.",
    unavailable: "No finite nonnegative measurement available.",
    statistics: "No suitable sum statistics available. Check again later.",
    same_device: "A sensor from this device is already used. Check for double counting.",
    power_only: "Power is not energy. Create or reuse an integral helper in Energy settings.",
    multiple: "Multiple energy counters on this device – select only the intended cumulative consumption.",
    confirm: "Only add this sensor if it measures the consumption of an individual device, not solar production, export, or an already counted load.",
    cancel: "Cancel", save: "Add individual consumer",
    saved: "Individual consumer added. Reload the Energy dashboard if necessary.",
    verifyWarning: "The configuration could not be fully verified. Check Energy settings before attempting another write.",
    validationWarning: "Entry exists, but Home Assistant reported validation issues for this consumer. Check Energy settings.",
    validationUnavailable: "Entry exists; additional validation was unavailable. Check Energy settings.",
    failed: "Unable to load data. No automatic changes.",
    writeFailed: "Saving or verification failed. Check Energy settings before attempting another write.",
    noPermission: "This panel is only available to administrators.",
    writeBlocked: "Writes paused. An operation was not fully verified. Check Energy settings first. Affected sensor:",
    writeReview: "Acknowledge review", writeReviewTitle: "Energy settings reviewed?",
    writeReviewCaution: "Confirm only after checking the Energy dashboard. Automatic mode will be disabled and all pending approvals discarded. No consumer will be added.",
    mode: "Operating mode", local: "Beta 0.3.0-beta.3",
    manual: "Manual", notify: "Notify", auto: "Automatic (approval required)",
    modeHelp: "Manual: add yourself. Notify: report new suitable sensors. Automatic: add only individually approved sensors.",
    changeMode: "Save mode", confirmAuto: "Enable automatic mode?",
    autoCaution: "Only individually approved, unambiguous sensors will be added on the next scan. Nothing changes without approval.",
    approve: "Approve automatic addition", revoke: "Revoke approval", approved: "Approved for next scan",
    approveCaution: "Confirm this sensor measures only a previously uncounted individual load. Approval is single use.",
    settingsSaved: "Setting saved.", waiting: "Waiting for initial server scan …",
    help: "The server scans every 60 seconds, even with this page closed. The display refreshes every 30 seconds.",
    ignoreHelp: "Ignored sensors are stored centrally in Home Assistant. Old browser-local entries are not migrated automatically.",
    details: "Notice", back: "Back", menu: "Open menu",
  }
};

const css = `
:host {
  display:block; position:relative; width:100%;
  height:100vh; height:100dvh; max-height:100%; min-height:0;
  overflow:hidden; isolation:isolate;
  color:var(--primary-text-color,#202b32);
  background:var(--primary-background-color,#f3f6f7);
  font-family:var(--paper-font-body1_-_font-family,system-ui,sans-serif);
}
* {box-sizing:border-box}
.frame {display:flex; flex-direction:column; height:100%; min-height:0; width:100%; overflow:hidden; background:var(--primary-background-color,#f3f6f7);}
header {position:relative; flex:0 0 auto; display:flex; align-items:center; gap:12px; padding:12px 24px; min-height:56px; background:var(--primary-background-color,#f3f6f7); color:var(--primary-text-color,#202b32); border-bottom:1px solid var(--divider-color,#d7e1e4);}
header strong {font-size:19px; font-weight:650; overflow-wrap:anywhere; min-width:0;}
header button {background:none; color:inherit; border:0; font-size:24px; padding:4px; display:none; flex:none;}
header small {margin-left:auto; color:var(--secondary-text-color,#586976);}
.scroll-region {position:relative; flex:1 1 0; min-height:0; min-width:0; width:100%; overflow-y:auto; overflow-x:hidden; overscroll-behavior-y:contain; background:var(--primary-background-color,#f3f6f7);}
main {width:100%; max-width:1100px; margin:0 auto; padding:22px 24px 40px;}
.intro {display:flex; gap:14px; align-items:center; justify-content:space-between; margin-bottom:16px;}
h1 {font-size:clamp(22px,3vw,30px); margin:0 0 4px; letter-spacing:-.4px;}
p {margin:0; line-height:1.45; color:var(--secondary-text-color,#586976);}
.actions,.toolbar,.row-actions {display:flex; gap:8px; align-items:center; flex-wrap:wrap; min-width:0;}
button,input,a.control {font:inherit;}
button,a.control {border:1px solid var(--divider-color,#d7e1e4); padding:9px 13px; border-radius:9px; cursor:pointer; color:var(--primary-text-color,#24333d); background:var(--card-background-color,#fff); text-decoration:none;}
button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible {outline:3px solid var(--primary-color,#1680bc); outline-offset:2px;}
button:hover,a.control:hover {border-color:var(--primary-color,#1680bc);}
button:disabled {opacity:.55; cursor:not-allowed;}
button.primary {background:var(--primary-color,#1680bc); color:white; border-color:transparent; font-weight:600;}
button.quiet {border:none; background:none; color:var(--secondary-text-color,#52616a); padding:9px 5px;}
.summary {display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin-bottom:12px;}
.metric,.surface {background:var(--card-background-color,#fff); border:1px solid var(--divider-color,#dbe4e7); border-radius:12px;}
.metric {padding:11px 12px; text-align:left; cursor:pointer; min-width:0;}
.metric .n {font-size:25px; font-weight:700; display:block; margin-top:3px; line-height:1.15;}
.metric.active {border-color:var(--primary-color,#1680bc); box-shadow:inset 0 0 0 1px var(--primary-color,#1680bc);}
.metric .l {font-size:12px; color:var(--secondary-text-color,#52616a); overflow-wrap:anywhere;}
.notice {padding:9px 12px; border-radius:9px; margin-bottom:12px; border:1px solid var(--divider-color,#dbe4e7); background:var(--card-background-color,#fff); font-size:13px; overflow-wrap:anywhere;}
.notice[hidden] {display:none;}
.notice.error {border-left:4px solid var(--error-color,#b63d36);}
.notice.warning {border-left:4px solid var(--warning-color,#a06b1c);}
.notice.success {border-left:4px solid var(--success-color,#219653);}
.toolbar {padding:12px; border-bottom:1px solid var(--divider-color,#e4eaed);}
.toolbar input {flex:1 1 220px; width:100%; min-width:0; padding:10px; background:var(--primary-background-color,#f5f7f8); color:inherit; border:1px solid var(--divider-color,#dbe4e7); border-radius:9px;}
.toolbar select,.mode-control select {flex:0 1 auto; max-width:100%; font:inherit; color:inherit; background:var(--card-background-color,#fff); padding:10px; border:1px solid var(--divider-color,#dbe4e7); border-radius:9px;}
.mode-control {padding:12px;margin-bottom:12px;} .mode-control label {display:block;font-weight:650;margin-bottom:6px;} .mode-control p {font-size:12px;margin-top:8px;} .mode-control select {min-width:0;max-width:100%;} .mode-control .actions {align-items:stretch;}
.list {padding:0 12px; min-width:0;}
.device-group {padding:13px 0 7px; border-bottom:1px solid var(--divider-color,#dbe4e7); min-width:0;}
.device-group:last-child {border-bottom:0;}
.device-header {display:flex; align-items:baseline; gap:10px; flex-wrap:wrap; margin:0 0 4px; min-width:0;}
.device-name {font-size:16px; font-weight:700; margin:0; overflow-wrap:anywhere;}
.device-integration {font-size:12px; color:var(--secondary-text-color,#687580);}
.item {display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,auto); align-items:start; gap:12px; padding:10px 0; min-width:0;}
.item + .item {border-top:1px solid var(--divider-color,#e3e9eb);}
.item > * {min-width:0;}
.name {font-size:14px; font-weight:600; overflow-wrap:anywhere;}
.reading {font-size:15px; font-weight:650; margin-top:3px; font-variant-numeric:tabular-nums;}
.entity-id {font-size:11px; color:var(--secondary-text-color,#687580); overflow-wrap:anywhere; margin-top:4px; line-height:1.35;}
.muted {font-size:12px; color:var(--secondary-text-color,#687580); overflow-wrap:anywhere; margin-top:3px; line-height:1.4;}
.status {font-size:12px; font-weight:650; color:var(--secondary-text-color,#687580);}
.status.available {color:var(--success-color,#218253);}
.status.review,.status.power {color:var(--warning-color,#a06b1c);}
 .row-actions {justify-content:flex-end; align-items:center; align-self:start;}
.list[aria-busy="true"] .row-actions button {opacity:.55;pointer-events:none;}
.empty {padding:24px 10px; text-align:center; color:var(--secondary-text-color,#687580);}
footer {padding:12px 3px; font-size:12px; color:var(--secondary-text-color,#687580); line-height:1.45;}
dialog {background:var(--card-background-color,#fff); color:var(--primary-text-color,#202b32); border:1px solid var(--divider-color,#dbe4e7); border-radius:16px; width:min(520px,calc(100vw - 32px)); max-width:calc(100vw - 32px); max-height:80vh; overflow:auto; padding:20px;}
dialog::backdrop {background:#0b182c88;}
dialog h2 {margin-top:0;}
dialog .actions {justify-content:flex-end;margin-top:18px;}
@media(max-width:720px) {
  header {padding:8px 14px;} header button {display:block;} header strong {font-size:17px;} header small {display:none;}
  main {padding:14px 12px 24px;} .intro {align-items:stretch;flex-direction:column;gap:8px;margin-bottom:12px;}
  .intro p {font-size:13px;} .actions button,.actions a {font-size:13px;}
  .summary {grid-template-columns:repeat(2,minmax(0,1fr));}
  .toolbar {gap:6px;padding:10px;} .toolbar input,.toolbar select {flex:1 1 100%;width:100%;}
  .item {display:flex;flex-direction:column;align-items:stretch;gap:8px;padding:10px 0;}
  .item > * {width:100%;} .row-actions {justify-content:flex-start;align-self:stretch;}
  .row-actions button {font-size:13px;padding:8px 12px;min-height:36px;} .row-actions:empty {display:none;}
  .device-group {padding:11px 0 5px;}
}
`;

function element(tag, value = null, className = "") {
  const node = document.createElement(tag);
  if (value !== null) node.textContent = value;
  if (className) node.className = className;
  return node;
}

class EnergyDeviceManagerPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode: "open"});
    this.rows = [];
    this.prefs = null;
    this.filter = "available";
    this.scrollingUntil = 0;
    this.scrollTimer = null;
    this.rowSignature = null;
    this.query = "";
    this.busy = false;
    this.status = "";
    this.statusType = "";
    this.ignored = new Set();
    this.mode = "notify";
    this.settingsLoaded = false;
    this.approved = new Set();
    this.writeGuard = null;
    this.loaded = false;
    this.requested = false;
  }

  get t() {
    return messages[this._hass?.language?.toLowerCase().startsWith("de") ? "de" : "en"];
  }

  connectedCallback() {
    if (!this.root) this.build();
    this.timer = setInterval(() => {
      if (!this.confirmation.open && !this.busy && Date.now() >= this.scrollingUntil) void this.refresh();
    }, 30000);
    if (this.requested) void this.refresh();
    else this.start();
  }

  disconnectedCallback() {
    // An unconfirmed dialog is not permission to act after navigation.
    this.pending = null;
    if (this.confirmation?.open) this.confirmation.close();
    if (this.confirmation) this.confirmation.replaceChildren();
    clearInterval(this.timer);
    clearTimeout(this.scrollTimer);
    this.timer = null;
    this.scrollTimer = null;
    this.scrollingUntil = 0;
  }

  set hass(value) {
    this._hass = value;
    if (this.root) this.start();
  }

  start() {
    if (!this._hass || !this.isConnected || this.requested) return;
    this.requested = true;
    const user = this._hass.user;
    if (!user?.is_admin) {
      this.status = this.t.noPermission;
      this.statusType = "error";
      this.render();
      return;
    }
    void this.refresh();
  }

  build() {
    const style = element("style", css);
    this.root = element("div", null, "frame");
    this.shadowRoot.append(style, this.root);
    this.confirmation = element("dialog");
    this.confirmation.addEventListener("cancel", () => {this.pending = null;});
    this.shadowRoot.append(this.confirmation);
    this.render();
  }

  btn(label, onClick, className = "") {
    const b = element("button", label, className);
    b.type = "button";
    b.disabled = false;
    b.addEventListener("click", onClick);
    return b;
  }

  async call(action, options = {}) {
    if (!this._hass?.user?.is_admin) throw new Error(this.t.noPermission);
    return this._hass.callWS({type:"energy_device_manager/manage", action, ...options});
  }

  applySnapshot(snapshot) {
    if (!snapshot || !Array.isArray(snapshot.rows) || !Array.isArray(snapshot.ignored) ||
        !Array.isArray(snapshot.approved) || !["manual","notify","auto"].includes(snapshot.mode) ||
        (snapshot.write_guard !== null && (typeof snapshot.write_guard !== "string" ||
          !snapshot.write_guard.startsWith("sensor.")))) {
      throw new Error("Unsupported server response");
    }
    this.settingsLoaded = true;
    this.rows = snapshot.rows;
    this.mode = snapshot.mode;
    this.ignored = new Set(snapshot.ignored);
    this.approved = new Set(snapshot.approved);
    this.writeGuard = snapshot.write_guard;
    this.loaded = !!snapshot.last_scan && !snapshot.last_error;
    this.status = snapshot.last_error || (snapshot.last_scan
      ? this.t.refreshOk + " · " + new Date(snapshot.last_scan).toLocaleTimeString(this._hass.language)
      : this.t.waiting);
    this.statusType = snapshot.last_error ? "error" : "";
  }

  async refresh(scan = false) {
    if (!this.isConnected || this.busy || !this._hass?.user?.is_admin) return;
    this.busy = true;
    this.status = this.t.loading;
    this.statusType = "";
    this.render();
    try {
      this.applySnapshot(await this.call(scan ? "scan" : "status"));
    } catch (error) {
      // A scan can include a server-side write. Obtain its guard without retrying.
      try { this.applySnapshot(await this.call("status")); } catch {}
      this.loaded = false;
      this.rows = [];
      this.status = this.t.failed + " " + (error?.message || "");
      this.statusType = "error";
    } finally {
      this.busy = false;
      this.render();
    }
  }

  async update(action, options) {
    if (!this.isConnected || this.busy || !this._hass?.user?.is_admin) return;
    this.busy = true;
    this.render();
    try {
      this.applySnapshot(await this.call(action,options));
      if (this.statusType !== "error") {
        this.status = this.t.settingsSaved;
        this.statusType = "success";
      }
    } catch (error) {
      this.status = this.t.failed + " " + (error?.message || "");
      this.statusType = "error";
    } finally {
      this.busy = false;
      this.render(true);
    }
  }

  changeIgnore(row, ignore) {
    void this.update(ignore ? "ignore" : "restore", {entity_id:row.id});
  }

  ask(title, caution, action, confirmLabel, row = null) {
    if (this.busy) return;
    const actions = element("div", null, "actions");
    actions.append(this.btn(this.t.cancel, () => this.confirmation.close()),
      this.btn(confirmLabel, () => {this.confirmation.close(); action();}, "primary"));
    const children = [element("h2", title)];
    if (row) children.push(element("div", row.name, "name"), element("div", row.id, "muted"));
    children.push(element("p", caution), actions);
    this.confirmation.replaceChildren(...children);
    this.confirmation.showModal();
  }

  changeMode(mode) {
    if (this.writeGuard || mode === this.mode) return;
    const action = () => void this.update("configure", {mode});
    if (mode === "auto") this.ask(this.t.confirmAuto, this.t.autoCaution, action, this.t.changeMode);
    else action();
  }

  approve(row) {
    if (this.writeGuard || !this.loaded || this.mode !== "auto" || !row.stable || row.ambiguous ||
        this.displayedStatus(row) !== "available") return;
    this.ask(this.t.approve, this.t.approveCaution,
      () => void this.update("approve", {entity_id:row.id}), this.t.approve, row);
  }

  displayedStatus(row) {
    return (row.status !== "added" && row.status !== "used" && this.ignored.has(row.id)) ? "ignored" : row.status;
  }

  openConfirmation(row) {
    if (this.writeGuard || this.busy || !this.loaded || this.displayedStatus(row) !== "available") return;
    this.pending = row.id;
    const title = element("h2", this.t.save);
    const name = element("div", row.name, "name");
    const id = element("div", row.id, "muted");
    const caution = element("p", this.t.confirm);
    caution.style.marginTop = "14px";
    const actions = element("div", null, "actions");
    actions.append(this.btn(this.t.cancel, () => {this.pending = null; this.confirmation.close();}),
      this.btn(this.t.save, () => {
        const selected = this.pending;
        this.pending = null;
        this.confirmation.close();
        if (selected) void this.add(selected);
      }, "primary"));
    this.confirmation.replaceChildren(title, name, id, caution);
    if (row.ambiguous) {
      const warning = element("p", this.t.multiple);
      warning.style.marginTop = "10px";
      this.confirmation.append(warning);
    }
    this.confirmation.append(actions);
    this.confirmation.showModal();
  }

  async add(id) {
    if (!this.isConnected || this.writeGuard || this.busy || !this.loaded || !this._hass?.user?.is_admin) return;
    this.busy = true;
    this.status = this.t.loading;
    this.statusType = "";
    this.render();
    try {
      const after = await this.call("add", {entity_id:id});
      this.applySnapshot(after);
      if (!this.loaded || this.rows.find(row => row.id === id)?.status !== "added") {
        this.status = this.t.verifyWarning;
        this.statusType = "error";
      } else {
        this.status = this.t.saved;
        this.statusType = "success";
        try {
          const validation = await this._hass.callWS({type:"energy/validate"});
          const issues = validation?.device_consumption?.[after.position];
          if (!Array.isArray(issues)) throw new Error("Unknown validation reply");
          if (issues.length) {
            this.status = this.t.validationWarning;
            this.statusType = "warning";
          }
        } catch {
          this.status = this.t.validationUnavailable;
          this.statusType = "warning";
        }
      }
    } catch (error) {
      // Read guard status, but never retry the write after a transport failure.
      try { this.applySnapshot(await this.call("status")); } catch {}
      this.status = this.t.writeFailed + " " + (error?.message || "");
      this.statusType = "error";
      this.loaded = false;
      this.prefs = null;
      this.rows = [];
    } finally {
      this.busy = false;
      this.render();
    }
  }

  selectFilter(filter) {
    this.filter = filter;
    this.render(true);
  }

  buildLayout() {
    const t = this.t;
    const header = element("header");
    const menu = this.btn("☰", () => this.dispatchEvent(new CustomEvent("hass-toggle-menu", {bubbles:true, composed:true})));
    menu.disabled = false;
    menu.setAttribute("aria-label", t.menu);
    header.append(menu, element("strong", "Energy Device Manager"), element("small", t.local));
    const scroll = element("div", null, "scroll-region");
    // Only this surface scrolls. A stable header/toolbar is never recreated
    // during periodic data loading; defer list changes during active scrolling.
    scroll.addEventListener("scroll", () => {
      this.scrollingUntil = Date.now() + 300;
      clearTimeout(this.scrollTimer);
      this.scrollTimer = setTimeout(() => {
        this.scrollingUntil = 0;
        if (!this.busy) this.renderRows();
      }, 320);
    });
    const main = element("main");
    const intro = element("section", null, "intro");
    const introText = element("div");
    introText.append(element("h1", t.heading), element("p", t.subtitle));
    const actions = element("div", null, "actions");
    const link = element("a", t.energy, "control");
    link.href = "/config/energy";
    const refresh = this.btn(t.refresh, () => void this.refresh(true), "primary");
    actions.append(link, refresh);
    intro.append(introText, actions); main.append(intro);
    const summary = element("div", null, "summary");
    const metrics = new Map();
    for (const filter of ["all", "available", "added", "review"]) {
      const card = this.btn(null, () => this.selectFilter(filter), "metric");
      card.disabled = false;
      const number = element("span", "0", "n");
      card.append(element("span", t[filter], "l"), number);
      summary.append(card);
      metrics.set(filter,{card,number});
    }
    main.append(summary);
    const modeControl = element("section",null,"surface mode-control");
    const modeLabel = element("label",t.mode);
    const modeSelect = element("select");
    modeSelect.setAttribute("aria-label",t.mode);
    for (const key of ["manual","notify","auto"]) {
      const opt = element("option",t[key]); opt.value = key; modeSelect.append(opt);
    }
    modeSelect.value = this.mode;
    const modeButton = this.btn(t.changeMode,() => this.changeMode(modeSelect.value));
    const modeActions = element("div",null,"actions");
    modeActions.append(modeSelect,modeButton);
    modeControl.append(modeLabel,modeActions,element("p",t.modeHelp));
    main.append(modeControl);

    const notice = element("div", "", "notice");
    notice.setAttribute("role","status"); notice.setAttribute("aria-live","polite"); main.append(notice);
    const guardNotice = element("div", null, "notice error");
    guardNotice.setAttribute("role","alert");
    const guardText = element("p");
    const reviewButton = this.btn(t.writeReview, () => {
      if (!this.writeGuard) return;
      this.ask(this.t.writeReviewTitle, this.t.writeReviewCaution,
        () => void this.update("acknowledge_write", {}), this.t.writeReview);
    });
    guardNotice.append(guardText,reviewButton);
    guardNotice.hidden = true;
    main.append(guardNotice);
    const surface = element("section", null, "surface");
    const toolbar = element("div", null, "toolbar");
    const input = element("input");
    input.type = "search"; input.placeholder = t.search; input.value = this.query;
    input.setAttribute("aria-label",t.search);
    const select = element("select");
    select.setAttribute("aria-label",t.choose);
    for (const key of ["available","all","added","review","power","companion","used","export","ignored"]) {
      const opt = element("option", t[key]); opt.value = key; select.append(opt);
    }
    select.value = this.filter;
    const list = element("div", null, "list");
    input.addEventListener("input", () => {this.query = input.value; this.renderRows(true);});
    select.addEventListener("change", () => this.selectFilter(select.value));
    toolbar.append(input,select);
    surface.append(toolbar,list);
    main.append(surface, element("footer", t.help + " " + t.ignoreHelp));
    scroll.append(main);
    this.root.replaceChildren(header,scroll);
    this.ui = {language:t,scroll,refresh,metrics,notice,input,select,list,modeSelect,modeButton,guardNotice,guardText,reviewButton};
    this.rowSignature = null;
  }

  render(force = false) {
    if (!this.root) return;
    const t = this.t;
    if (!this.ui || this.ui.language !== t) this.buildLayout();
    const counts = {all:this.rows.length, available:0, added:0, review:0};
    for (const row of this.rows) {
      const status = this.displayedStatus(row);
      if (status === "available" || status === "added") counts[status]++;
      else if (status === "review" || status === "power") counts.review++;
    }
    for (const [status,{card,number}] of this.ui.metrics) {
      const active = this.filter === status;
      card.className = "metric" + (active ? " active" : "");
      card.setAttribute("aria-pressed", String(active));
      number.textContent = String(counts[status]);
    }
    this.ui.notice.textContent = this.status || t.help;
    this.ui.notice.className = "notice " + this.statusType;
    this.ui.guardNotice.hidden = !this.writeGuard;
    this.ui.guardText.textContent = this.writeGuard ? t.writeBlocked + " " + this.writeGuard : "";
    this.ui.reviewButton.disabled = this.busy || !this.settingsLoaded;
    this.ui.refresh.disabled = this.busy;
    if (this.ui.modeSelect.currentMode !== this.mode) {
      this.ui.modeSelect.value = this.mode;
      this.ui.modeSelect.currentMode = this.mode;
    }
    this.ui.modeSelect.disabled = this.busy || !this.settingsLoaded || !!this.writeGuard;
    this.ui.modeButton.disabled = this.busy || !this.settingsLoaded || !!this.writeGuard;
    this.ui.list.setAttribute("aria-busy",String(this.busy));
    this.ui.select.value = this.filter;
    // Keep the search element mounted (and focused) through refreshes.
    if (!this.busy || force) this.renderRows(force || !!this.writeGuard);
  }

  renderRows(force = false) {
    if (!this.ui || (!force && Date.now() < this.scrollingUntil)) return;
    const list = this.ui.list;
    const t = this.t;
    const rows = this.rows.filter(row => {
      const status = this.displayedStatus(row);
      const matchesFilter = this.filter === "all" ||
        (this.filter === "review" && ["review","power"].includes(status)) ||
        status === this.filter;
      return matchesFilter && [row.device,row.name,row.id,row.integration].join(" ").toLowerCase().includes(this.query.toLowerCase());
    });
    const groups = groupSensors(rows);
    // Compare only displayed data, not raw long-decimal readings. A refresh
    // with identical visible content does not touch the DOM at all.
    const signature = JSON.stringify([this.filter,this.loaded,this.mode,this.writeGuard,groups.map(group =>
      [group.key,group.name,group.integration,group.rows.map(row => [
        row.id,row.name,formatReading(row.value,row.unit,this._hass?.language),
        this.displayedStatus(row),row.reason,row.ambiguous,row.stable,this.approved.has(row.id)
      ])]
    )]);
    if (signature === this.rowSignature) return;
    this.rowSignature = signature;
    const content = [];
    if (!groups.length) {
      content.push(element("div", this.filter === "available" && this.loaded ? t.noOpen : t.empty, "empty"));
    }
    for (const group of groups) {
      const card = element("article",null,"device-group");
      const heading = element("div",null,"device-header");
      heading.append(element("h2",group.name,"device-name"));
      if (group.integration) heading.append(element("span",group.integration,"device-integration"));
      card.append(heading);
      for (const row of group.rows) {
        const status = this.displayedStatus(row);
        const item = element("div",null,"item");
        const name = element("div");
        if (row.name !== group.name) name.append(element("div",row.name,"name"));
        name.append(element("div",formatReading(row.value,row.unit,this._hass?.language),"reading"),
          element("div",row.id,"entity-id"));
        const detail = element("div",null,"detail");
        detail.append(element("div",t[status], "status " + status),
          element("div", t[row.reason] || "", "muted"));
        if (row.ambiguous) detail.append(element("div",t.multiple,"muted"));
        const buttons = element("div",null,"row-actions");
        if (status === "ignored") buttons.append(this.btn(t.restore,() => this.changeIgnore(row,false)));
        else if (!["added","used","companion"].includes(status)) {
          if (status === "available" && this.loaded && !this.writeGuard) buttons.append(this.btn(t.add,() => this.openConfirmation(row),"primary"));
          if (this.approved.has(row.id)) {
            detail.append(element("div",t.approved,"muted"));
            buttons.append(this.btn(t.revoke,() => void this.update("revoke",{entity_id:row.id})));
          } else if (status === "available" && this.loaded && !this.writeGuard && this.mode === "auto" && row.stable && !row.ambiguous) {
            buttons.append(this.btn(t.approve,() => this.approve(row)));
          }
          buttons.append(this.btn(t.ignore,() => this.changeIgnore(row,true),"quiet"));
        }
        item.append(name,detail,buttons); card.append(item);
      }
      content.push(card);
    }
    // A single atomic replacement, in normal layout flow; header, filters,
    // scrollbar and dialog remain mounted.
    const oldScroll = this.ui.scroll.scrollTop || 0;
    list.replaceChildren(...content);
    this.ui.scroll.scrollTop = oldScroll;
  }
}

if (!customElements.get("energy-device-manager-panel-v030b3")) {
  customElements.define("energy-device-manager-panel-v030b3", EnergyDeviceManagerPanel);
}
