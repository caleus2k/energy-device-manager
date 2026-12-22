// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 Energy Device Manager contributors
// Original UI. Home Assistant panel and WebSocket API references: PROVENANCE.md.
import { checkedPreferences, inspectSensors, prepareAddition, verifyAddition } from "./logic.js";

const messages = {
  de: {
    heading: "Energieverbraucher", subtitle: "Energieverbraucher finden, prüfen und hinzufügen.",
    refresh: "Aktualisieren", energy: "Energie-Einstellungen", ready: "Bereit zur Prüfung",
    available: "Offen", added: "Eingebunden", review: "Prüfen", power: "Nur Leistung",
    used: "Bereits verwendet", ignored: "Ignoriert", all: "Alle", search: "Gerät oder Entität suchen",
    empty: "Keine passenden Sensoren.", loading: "Lese Geräte und Energiekonfiguration …",
    add: "Hinzufügen", ignore: "Ignorieren", restore: "Wiederherstellen",
    device: "Gerät", choose: "Sensor auswählen", refreshOk: "Daten aktuell",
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
    mode: "Manuelle Freigabe", local: "Lokale Vorschau · Alpha 0.1.0",
    help: "Die Liste wird automatisch alle 30 Sekunden aktualisiert, solange diese Seite geöffnet ist. Es wird nichts ohne Bestätigung hinzugefügt.",
    ignoreHelp: "Die Ignorierliste gilt für diesen Browser und dieses Benutzerkonto.",
    details: "Hinweis", back: "Zurück", menu: "Menü öffnen",
  },
  en: {
    heading: "Energy consumers", subtitle: "Discover, review and add individual energy consumers.",
    refresh: "Refresh", energy: "Energy settings", ready: "Ready for review",
    available: "Available", added: "Added", review: "Review", power: "Power only",
    used: "Already used", ignored: "Ignored", all: "All", search: "Search devices or entities",
    empty: "No matching sensors.", loading: "Reading devices and energy preferences …",
    add: "Add", ignore: "Ignore", restore: "Restore",
    device: "Device", choose: "Choose sensor", refreshOk: "Up to date",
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
    mode: "Manual approval", local: "Local preview · Alpha 0.1.0",
    help: "The list refreshes every 30 seconds while this page is open. Nothing is added without confirmation.",
    ignoreHelp: "The ignore list is specific to this browser and user account.",
    details: "Notice", back: "Back", menu: "Open menu",
  }
};

const css = `
:host {display:block; min-height:100%; color:var(--primary-text-color,#202b32); background:var(--primary-background-color,#f3f6f7); font-family:var(--paper-font-body1_-_font-family,system-ui,sans-serif);}
* {box-sizing:border-box}
header {display:flex; align-items:center; gap:14px; padding:16px 24px; min-height:64px; background:var(--app-header-background-color,var(--primary-color,#1976a4)); color:var(--app-header-text-color,#fff);}
header strong {font-size:20px; font-weight:650;}
header button {background:none; color:inherit; border:0; font-size:24px; padding:4px; display:none;}
header small {margin-left:auto; opacity:.9;}
main {max-width:1250px; margin:auto; padding:30px 24px 60px;}
.intro {display:flex; gap:18px; align-items:center; justify-content:space-between; margin-bottom:22px;}
h1 {font-size:clamp(23px,3vw,34px); margin:0 0 6px; letter-spacing:-.7px;}
p {margin:0; line-height:1.55; color:var(--secondary-text-color,#586976);}
.actions,.toolbar,.row-actions {display:flex; gap:8px; align-items:center; flex-wrap:wrap;}
button,input,a.control {font:inherit;}
button,a.control {border:1px solid var(--divider-color,#d7e1e4); padding:9px 13px; border-radius:9px; cursor:pointer; color:var(--primary-text-color,#24333d); background:var(--card-background-color,#fff); text-decoration:none;}
button:focus-visible,a:focus-visible,input:focus-visible {outline:3px solid var(--primary-color,#1680bc); outline-offset:2px;}
button:hover,a.control:hover {border-color:var(--primary-color,#1680bc);}
button:disabled {opacity:.55; cursor:not-allowed;}
button.primary {background:var(--primary-color,#1680bc); color:white; border-color:transparent; font-weight:600;}
button.quiet {border:none; background:none; color:var(--secondary-text-color,#52616a); padding:9px 5px;}
.summary {display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; margin-bottom:18px;}
.metric,.surface {background:var(--card-background-color,#fff); border:1px solid var(--divider-color,#dbe4e7); border-radius:14px;}
.metric {padding:17px 18px; text-align:left; cursor:pointer;}
.metric .n {font-size:27px; font-weight:700; display:block; margin-top:9px;}
.metric.active {border:2px solid var(--primary-color,#1680bc); padding:16px 17px;}
.metric .l {font-size:13px; color:var(--secondary-text-color,#52616a);}
.notice {padding:11px 15px; border-radius:9px; margin-bottom:18px; border:1px solid var(--divider-color,#dbe4e7); background:var(--card-background-color,#fff); font-size:14px; overflow-wrap:anywhere;}
.notice.error {border-left:4px solid var(--error-color,#b63d36);}
.notice.success {border-left:4px solid var(--success-color,#219653);}
.toolbar {padding:14px; border-bottom:1px solid var(--divider-color,#e4eaed);}
.toolbar input {flex:1; min-width:190px; padding:11px; background:var(--primary-background-color,#f5f7f8); color:inherit; border:1px solid var(--divider-color,#dbe4e7); border-radius:9px;}
.toolbar select {font:inherit; color:inherit; background:var(--card-background-color,#fff); padding:10px; border:1px solid var(--divider-color,#dbe4e7); border-radius:9px;}
.list {padding:0 14px;}
.item {display:grid; grid-template-columns:minmax(0,1fr) minmax(160px,.55fr) auto; align-items:center; gap:18px; padding:18px 4px; border-bottom:1px solid var(--divider-color,#e3e9eb);}
.item:last-child {border-bottom:0;}
.name {font-weight:650; overflow-wrap:anywhere;}
.muted {font-size:12px; color:var(--secondary-text-color,#687580); overflow-wrap:anywhere; margin-top:4px;}
.status {font-size:13px; font-weight:600; color:var(--secondary-text-color,#687580);}
.status.available {color:var(--success-color,#218253);}
.status.review,.status.power {color:var(--warning-color,#a06b1c);}
.row-actions {justify-content:flex-end;}
.empty {padding:32px 10px; text-align:center; color:var(--secondary-text-color,#687580);}
footer {padding:15px 3px; font-size:12px; color:var(--secondary-text-color,#687580); line-height:1.5;}
dialog {background:var(--card-background-color,#fff); color:var(--primary-text-color,#202b32); border:1px solid var(--divider-color,#dbe4e7); border-radius:16px; max-width:min(520px,calc(100vw - 32px)); padding:25px;}
dialog::backdrop {background:#0b182c88;}
dialog h2 {margin-top:0;}
dialog .actions {justify-content:flex-end;margin-top:22px;}
@media(max-width:720px) {header {padding:12px 16px;} header button {display:block;} header small {display:none;} main {padding:22px 14px 40px;} .intro {align-items:start;flex-direction:column;} .summary {grid-template-columns:repeat(2,minmax(0,1fr));} .item {grid-template-columns:minmax(0,1fr) auto; gap:10px;} .item > .detail {grid-row:2;grid-column:1/-1;} .row-actions {grid-column:2;grid-row:1;} .row-actions button {font-size:13px;padding:8px;} }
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
    this.filter = "all";
    this.query = "";
    this.busy = false;
    this.status = "";
    this.statusType = "";
    this.ignored = new Set();
    this.ignoreKey = null;
    this.loaded = false;
    this.requested = false;
  }

  get t() {
    return messages[this._hass?.language?.toLowerCase().startsWith("de") ? "de" : "en"];
  }

  connectedCallback() {
    if (!this.root) this.build();
    this.timer = setInterval(() => {
      if (!this.confirmation.open && !this.busy) void this.refresh();
    }, 30000);
    this.start();
  }

  disconnectedCallback() {
    clearInterval(this.timer);
    this.timer = null;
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
    this.ignoreKey = "energy_device_manager:v1:" + user.id;
    try {
      const loaded = JSON.parse(localStorage.getItem(this.ignoreKey) || "[]");
      if (Array.isArray(loaded)) this.ignored = new Set(loaded.filter(v => typeof v === "string"));
    } catch { /* Private browsing may disable storage. Session still works. */ }
    void this.refresh();
  }

  build() {
    const style = element("style", css);
    this.root = element("div");
    this.shadowRoot.append(style, this.root);
    this.confirmation = element("dialog");
    this.confirmation.addEventListener("cancel", () => {this.pending = null;});
    this.shadowRoot.append(this.confirmation);
    this.render();
  }

  btn(label, onClick, className = "") {
    const b = element("button", label, className);
    b.type = "button";
    b.disabled = this.busy;
    b.addEventListener("click", onClick);
    return b;
  }

  async loadSnapshot() {
    if (!this._hass?.user?.is_admin) throw new Error(this.t.noPermission);
    const call = (type, options = {}) => this._hass.callWS({type, ...options});
    const [prefs, entities, devices, stats] = await Promise.all([
      call("energy/get_prefs"), call("config/entity_registry/list"),
      call("config/device_registry/list"), call("recorder/list_statistic_ids", {statistic_type:"sum"})
    ]);
    checkedPreferences(prefs);
    if (![entities, devices, stats].every(Array.isArray)) throw new Error("Unsupported registry or statistics response.");
    return {prefs, rows: inspectSensors(this._hass.states, entities, devices, stats, prefs)};
  }

  async refresh() {
    if (!this.isConnected || this.busy || !this._hass?.user?.is_admin) return;
    this.busy = true;
    this.status = this.t.loading;
    this.statusType = "";
    this.render();
    try {
      const snapshot = await this.loadSnapshot();
      this.rows = snapshot.rows;
      this.prefs = snapshot.prefs;
      this.loaded = true;
      this.status = this.t.refreshOk + " · " + new Date().toLocaleTimeString(this._hass.language);
    } catch (error) {
      this.prefs = null;
      this.loaded = false;
      this.rows = [];
      this.status = this.t.failed + " " + (error?.message || "");
      this.statusType = "error";
    } finally {
      this.busy = false;
      this.render();
    }
  }

  changeIgnore(row, ignore) {
    if (ignore) this.ignored.add(row.id);
    else this.ignored.delete(row.id);
    try { if (this.ignoreKey) localStorage.setItem(this.ignoreKey, JSON.stringify([...this.ignored])); } catch {}
    this.render();
  }

  displayedStatus(row) {
    return (row.status !== "added" && row.status !== "used" && this.ignored.has(row.id)) ? "ignored" : row.status;
  }

  openConfirmation(row) {
    if (this.busy || !this.loaded || row.status !== "available") return;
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
    if (this.busy || !this.loaded || !this._hass?.user?.is_admin) return;
    this.busy = true;
    this.status = this.t.loading;
    this.statusType = "";
    this.render();
    try {
      // Re-read just before issuing the single partial update. Never send a stale
      // list from the UI, or retry a failed write with guessed API arguments.
      const current = await this.loadSnapshot();
      const finalPrefs = checkedPreferences(await this._hass.callWS({type:"energy/get_prefs"}));
      if (JSON.stringify(finalPrefs) !== JSON.stringify(current.prefs)) {
        throw new Error("Energy preferences changed during review; no write sent.");
      }
      const request = prepareAddition(finalPrefs, current.rows, id);
      await this._hass.callWS(request);
      const after = await this.loadSnapshot();
      this.prefs = after.prefs;
      this.rows = after.rows;
      this.loaded = true;
      if (!verifyAddition(current.prefs, after.prefs, id)) {
        this.status = this.t.verifyWarning;
        this.statusType = "error";
      } else {
        this.status = this.t.saved;
        this.statusType = "success";
        // Validation is post-write and advisory; it does not silently undo data.
        try {
          const validation = await this._hass.callWS({type:"energy/validate"});
          const position = after.prefs.device_consumption.findIndex(item => item.stat_consumption === id);
          const issues = validation?.device_consumption?.[position];
          if (!Array.isArray(issues)) throw new Error("Unknown validation reply");
          if (issues.length) this.status = this.t.validationWarning;
        } catch { this.status = this.t.validationUnavailable; }
      }
    } catch (error) {
      // A transport failure can mean a write reached the server. Do not retry.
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

  render() {
    if (!this.root) return;
    const t = this.t;
    const header = element("header");
    const menu = this.btn("☰", () => this.dispatchEvent(new CustomEvent("hass-toggle-menu", {bubbles:true, composed:true})));
    menu.setAttribute("aria-label", t.menu);
    header.append(menu, element("strong", "Energy Device Manager"), element("small", t.local));
    const main = element("main");
    const intro = element("section", null, "intro");
    const introText = element("div");
    introText.append(element("h1", t.heading), element("p", t.subtitle));
    const actions = element("div", null, "actions");
    const link = element("a", t.energy, "control");
    link.href = "/config/energy";
    actions.append(link, this.btn(t.refresh, () => void this.refresh(), "primary"));
    intro.append(introText, actions); main.append(intro);
    const summary = element("div", null, "summary");
    for (const [filter, title, count] of [
      ["all", t.all, this.rows.length],
      ["available", t.available, this.rows.filter(r => this.displayedStatus(r) === "available").length],
      ["added", t.added, this.rows.filter(r => this.displayedStatus(r) === "added").length],
      ["review", t.review, this.rows.filter(r => ["review","power","used"].includes(this.displayedStatus(r))).length],
    ]) {
      const card = this.btn(null, () => {this.filter = filter; this.render();}, "metric" + (this.filter === filter ? " active" : ""));
      card.append(element("span", title, "l"), element("span", String(count), "n"));
      summary.append(card);
    }
    main.append(summary);
    const notice = element("div", this.status || t.help, "notice " + this.statusType);
    notice.setAttribute("role","status"); notice.setAttribute("aria-live","polite"); main.append(notice);
    const surface = element("section", null, "surface");
    const toolbar = element("div", null, "toolbar");
    const input = element("input");
    input.type = "search"; input.placeholder = t.search; input.value = this.query;
    input.setAttribute("aria-label",t.search);
    const select = element("select");
    select.setAttribute("aria-label",t.choose);
    for (const key of ["all","available","added","review","power","used","ignored"]) {
      const opt = element("option", t[key]); opt.value = key; select.append(opt);
    }
    select.value = this.filter;
    const list = element("div", null, "list");
    const updateList = () => {
      this.renderRows(list);
    };
    input.addEventListener("input", () => {this.query = input.value; updateList();});
    select.addEventListener("change", () => {this.filter = select.value; this.render();});
    toolbar.append(input,select);
    surface.append(toolbar,list);
    main.append(surface);
    main.append(element("footer", t.help + " " + t.ignoreHelp));
    this.root.replaceChildren(header,main);
    updateList();
  }

  renderRows(list) {
    const t = this.t;
    list.replaceChildren();
    const rows = this.rows.filter(row => {
      const status = this.displayedStatus(row);
      const matchesFilter = this.filter === "all" ||
        (this.filter === "review" && ["review","power","used"].includes(status)) ||
        status === this.filter;
      return matchesFilter && [row.device,row.name,row.id,row.integration].join(" ").toLowerCase().includes(this.query.toLowerCase());
    });
    if (!rows.length) {
      list.append(element("div", t.empty, "empty")); return;
    }
    for (const row of rows) {
      const status = this.displayedStatus(row);
      const item = element("article",null,"item");
      const name = element("div");
      name.append(element("div",row.name,"name"),element("div", row.id,"muted"),
        element("div", [row.device,row.integration,row.value + " " + row.unit].filter(Boolean).join(" · "),"muted"));
      const detail = element("div",null,"detail");
      detail.append(element("div",t[status], "status " + status),
        element("div", t[row.reason] || "", "muted"));
      if (row.ambiguous) detail.append(element("div",t.multiple,"muted"));
      const buttons = element("div",null,"row-actions");
      if (status === "ignored") buttons.append(this.btn(t.restore,() => this.changeIgnore(row,false)));
      else if (status !== "added" && status !== "used") {
        if (status === "available" && this.loaded) buttons.append(this.btn(t.add,() => this.openConfirmation(row),"primary"));
        buttons.append(this.btn(t.ignore,() => this.changeIgnore(row,true),"quiet"));
      }
      item.append(name,detail,buttons); list.append(item);
    }
  }
}

if (!customElements.get("energy-device-manager-panel")) {
  customElements.define("energy-device-manager-panel", EnergyDeviceManagerPanel);
}
