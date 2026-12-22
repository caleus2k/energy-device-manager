// SPDX-License-Identifier: MIT
// SPDX-FileCopyrightText: 2026 Energy Device Manager contributors
// Minimal in-process DOM stand-in for testing interactions, not browser rendering.
import test from "node:test";
import assert from "node:assert/strict";

class Node {
  constructor(tag = "element") { this.tag = tag; this.children = []; this.listeners = {}; this.style = {}; this.textContent = ""; }
  attachShadow() { return this.shadowRoot = new Node("shadow"); }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  setAttribute(name, value) { this[name] = value; }
  addEventListener(name, fn) { this.listeners[name] = fn; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  click() { if (!this.disabled) this.listeners.click?.(); }
}
globalThis.HTMLElement = Node;
globalThis.document = {createElement: tag => new Node(tag)};
globalThis.customElements = {
  items:new Map(), get(name){return this.items.get(name);},
  define(name, klass){this.items.set(name,klass);}
};
const storage = new Map();
Object.defineProperty(globalThis,"localStorage",{value:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},configurable:true});
await import("../custom_components/energy_device_manager/static/panel.js");

const Panel = customElements.get("energy-device-manager-panel-v011");
const find = (node, fn) => fn(node)?node:node.children.map(child=>find(child,fn)).find(Boolean);
const button = (node, label) => find(node, n=>n.tag==="button"&&n.textContent===label);
const settle = () => new Promise(resolve=>setImmediate(resolve));

function fixture(admin=true, fail=false) {
  storage.clear();
  const panel=new Panel();
  const data={
    prefs:{energy_sources:[],device_consumption:[],fixed_costs:[{number_amount:12.10}]},
    writes:[]
  };
  panel.isConnected=true;
  panel.hass = {
    language:"de", user:{id:"unit-test",is_admin:admin},
    states:{"sensor.washer":{state:"3.4",attributes:{
      friendly_name:"Washer",device_class:"energy",state_class:"total_increasing",unit_of_measurement:"kWh"
    }}},
    async callWS(message){
      switch(message.type) {
        case "energy/get_prefs": return structuredClone(data.prefs);
        case "config/entity_registry/list": return [{entity_id:"sensor.washer",device_id:"w",platform:"demo"}];
        case "config/device_registry/list": return [{id:"w",name:"Washer"}];
        case "recorder/list_statistic_ids": return [{statistic_id:"sensor.washer",has_sum:true,unit_class:"energy",statistics_unit_of_measurement:"kWh"}];
        case "energy/save_prefs":
          data.writes.push(message);
          if(fail) throw Error("simulated failure");
          data.prefs.device_consumption=structuredClone(message.device_consumption);
          return structuredClone(data.prefs);
        case "energy/validate": return {device_consumption:[[]]};
        default: throw Error("Unknown request");
      }
    }
  };
  panel.connectedCallback();
  return {panel,data};
}
test("panel requires consent, supports ignore/restore, writes once and verifies",async ()=>{
  const {panel,data}=fixture();
  try {
    await settle();
    assert.equal(panel.loaded,true);
    assert.equal(data.writes.length,0);
    button(panel.root,"Ignorieren").click();
    assert.equal(panel.ignored.has("sensor.washer"),true);
    assert.equal(button(panel.root,"Wiederherstellen"),undefined);
    panel.selectFilter("ignored");
    button(panel.root,"Wiederherstellen").click();
    panel.selectFilter("available");
    button(panel.root,"Hinzufügen").click();
    assert.equal(panel.confirmation.open,true);
    button(panel.confirmation,"Abbrechen").click();
    assert.equal(data.writes.length,0);
    button(panel.root,"Hinzufügen").click();
    button(panel.confirmation,"Einzelverbraucher hinzufügen").click();
    await settle();
    assert.equal(data.writes.length,1);
    assert.equal(data.prefs.fixed_costs[0].number_amount,12.10);
    assert.equal(panel.rows[0].status,"added");
    assert.equal(panel.statusType,"success");
    assert.equal(button(panel.root,"Hinzufügen"),undefined);
  } finally {panel.disconnectedCallback();}
});
test("failed write is never silently retried", async()=>{
  const {panel,data}=fixture(true,true);
  try{
    await settle();
    button(panel.root,"Hinzufügen").click();
    button(panel.confirmation,"Einzelverbraucher hinzufügen").click();
    await settle();
    assert.equal(data.writes.length,1);
    assert.equal(panel.statusType,"error");
    assert.equal(panel.loaded,false);
  } finally {panel.disconnectedCallback();}
});
test("non-administrator cannot load or add", async()=>{
  const {panel,data}=fixture(false);
  try{
    await settle();
    assert.equal(panel.loaded,false);
    assert.equal(panel.statusType,"error");
    assert.equal(data.writes.length,0);
  } finally {panel.disconnectedCallback();}
});

test("default filter shows only open sensors and stable controls survive refresh", async()=>{
  const {panel,data}=fixture();
  try {
    await settle();
    assert.equal(panel.filter,"available");
    const {scroll,input,select,list} = panel.ui;
    const original = list.children[0];
    input.value = "Washer";
    input.listeners.input();
    await panel.refresh();
    assert.equal(panel.ui.scroll, scroll);
    assert.equal(panel.ui.input, input);
    assert.equal(panel.ui.select, select);
    assert.equal(panel.ui.list, list);
    assert.equal(list.children[0], original);
    assert.equal(panel.query, "Washer");
    assert.equal(data.writes.length,0);
  } finally {panel.disconnectedCallback();}
});
test("refresh does not replace rows during scroll; updates after idle", async()=>{
  const {panel}=fixture();
  try {
    await settle();
    const card = panel.ui.list.children[0];
    panel.scrollingUntil = Date.now()+1000;
    panel.rows[0].value = "197.789";
    panel.render();
    assert.equal(panel.ui.list.children[0],card);
    panel.scrollingUntil = 0;
    panel.renderRows();
    assert.notEqual(panel.ui.list.children[0],card);
    assert.ok(find(panel.ui.list,n=>n.textContent==="197,79 kWh"));
  } finally {panel.disconnectedCallback();}
});
test("marked export is never offered as a consumer", async()=>{
  const {panel,data}=fixture();
  try {
    await settle();
    panel.rows.push({...panel.rows[0], id:"sensor.washer_export",name:"Washer Energieeinspeisung",status:"export",reason:"export_hint"});
    panel.selectFilter("available");
    assert.equal(panel.ui.list.children.length,1);
    panel.selectFilter("export");
    assert.equal(button(panel.root,"Hinzufügen"),undefined);
    assert.ok(find(panel.root,n=>n.textContent==="Washer Energieeinspeisung"));
    assert.equal(data.writes.length,0);
  } finally {panel.disconnectedCallback();}
});
