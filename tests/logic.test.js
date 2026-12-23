// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 Energy Device Manager contributors
import test from "node:test";
import assert from "node:assert/strict";
import { checkedPreferences, inspectSensors, prepareAddition, verifyAddition, groupSensors, formatReading }
  from "../custom_components/energy_device_manager/static/logic.js";

const energy = (name, value="3", overrides={}) => ({
  state: value, attributes: {friendly_name:name, device_class:"energy", state_class:"total_increasing", unit_of_measurement:"kWh", ...overrides}
});
const power = {state:"50",attributes:{device_class:"power",state_class:"measurement",unit_of_measurement:"W"}};
const states = {
  "sensor.washer":energy("Washer"), "sensor.washer_daily":energy("Washer daily"),
  "sensor.dryer":energy("Dryer"), "sensor.solar":energy("Solar"),
  "sensor.solar_alt":energy("Solar alternative"), "sensor.missing":energy("Missing stats"),
  "sensor.invalid":"placeholder", "sensor.offline":energy("Offline","unavailable"),
  "sensor.bad_unit":energy("Wrong unit","2",{unit_of_measurement:"W"}),
  "sensor.bad_class":energy("Wrong class","2",{state_class:"measurement"}),
  "sensor.power":power, "sensor.disabled":energy("Disabled"),
  "sensor.negative":energy("Negative","-2"), "sensor.stats_unit":energy("Wrong stats unit"),
  "sensor.daily_dryer":energy("Dryer daily")
};
const ids = Object.keys(states);
const registry = ids.map(id => ({
  entity_id:id,
  device_id:id.includes("washer")?"washer":id.includes("solar")?"solar":id.includes("dryer")?"dryer":id,
  platform:"demo", disabled_by:id==="sensor.disabled"?"user":null
}));
const devices = [...new Set(registry.map(e=>e.device_id))].map(id=>({id,name:"Example "+id}));
const stats = ids.filter(id=>id!=="sensor.missing").map(id=>({
  statistic_id:id, has_sum:true, unit_class:"energy", statistics_unit_of_measurement:id==="sensor.stats_unit"?"W":"kWh"
}));
const prefs = {
  energy_sources:[{type:"solar", stat_energy_from:"sensor.solar", power_config:{sensor:"sensor.solar_power"}}],
  device_consumption:[{stat_consumption:"sensor.dryer",name:"Existing custom name", included_in_stat:"sensor.parent"}],
  device_consumption_water:[{stat_consumption:"sensor.water"}],
  fixed_costs:[{period:"month",number_amount:12.10}]
};
const inspect = (p=prefs,s=states,e=registry,d=devices,m=stats)=>inspectSensors(s,e,d,m,p);
const get = (rows,id)=>rows.find(r=>r.id===id);
test("eligible energy sensor, group ambiguity and device label",()=>{
  const row = get(inspect(),"sensor.washer");
  assert.equal(row.status,"available");
  assert.equal(row.ambiguous,true);
  assert.equal(row.device,"Example washer");
});
test("existing consumers and all source sensors are excluded",()=>{
  const rows=inspect();
  assert.equal(get(rows,"sensor.dryer").status,"added");
  assert.equal(get(rows,"sensor.solar").status,"used");
  assert.equal(get(rows,"sensor.solar_alt").reason,"same_device");
  assert.equal(get(rows,"sensor.daily_dryer").reason,"same_device");
});
test("invalid units, classes, statistics and readings cannot be added",()=>{
  const rows=inspect();
  for (const id of ["bad_unit","bad_class","missing","offline","negative","stats_unit"])
    assert.equal(get(rows,"sensor."+id).status,"review");
  assert.equal(get(rows,"sensor.missing").reason,"statistics");
  assert.equal(get(rows,"sensor.offline").reason,"unavailable");
});
test("power-only and disabled sensors are never added",()=>{
  const rows=inspect();
  assert.equal(get(rows,"sensor.power").status,"power");
  assert.equal(get(rows,"sensor.disabled"),undefined);
  assert.throws(()=>prepareAddition(prefs,rows,"sensor.power"));
});
test("sources in nested fields are excluded",()=>{
  const p={...prefs,energy_sources:[{type:"grid",power_config:{stat_rate:"sensor.washer"}}]};
  assert.equal(get(inspect(p),"sensor.washer").status,"used");
});
test("unsupported preference shape fails closed",()=>{
  for (const p of [null, {}, {...prefs,device_consumption:null}, {...prefs,config_hash:"x"}])
    assert.throws(()=>checkedPreferences(p));
});
test("write is partial, preserves all existing consumer fields and never mutates snapshot",()=>{
  const before=structuredClone(prefs);
  const request=prepareAddition(prefs,inspect(),"sensor.washer");
  assert.deepEqual(Object.keys(request),["type","device_consumption"]);
  assert.deepEqual(request,{type:"energy/save_prefs",device_consumption:[
    prefs.device_consumption[0],{stat_consumption:"sensor.washer"}
  ]});
  assert.deepEqual(prefs,before);
});
test("no duplicates or otherwise ineligible entries",()=>{
  for (const id of ["sensor.dryer","sensor.solar","sensor.daily_dryer","sensor.missing","sensor.unknown"])
    assert.throws(()=>prepareAddition(prefs,inspect(),id));
  const next={...prefs,device_consumption:[...prefs.device_consumption,{stat_consumption:"sensor.washer"}]};
  assert.throws(()=>prepareAddition(next,inspect(next),"sensor.washer_daily"));
});
test("verify successful addition while preserving existing preferences",()=>{
  const after={...prefs,device_consumption:[...prefs.device_consumption,{stat_consumption:"sensor.washer",name:"Washer"}]};
  assert.equal(verifyAddition(prefs,after,"sensor.washer"),true);
  assert.equal(verifyAddition(prefs,{...after,energy_sources:[]},"sensor.washer"),false);
  assert.equal(verifyAddition(prefs,{...after,device_consumption:[{stat_consumption:"sensor.washer"}]},"sensor.washer"),false);
  assert.equal(verifyAddition(prefs,{...after,device_consumption:[...after.device_consumption,{stat_consumption:"sensor.washer"}]},"sensor.washer"),false);
});
test("standalone sensor with no registry device can be reviewed",()=>{
  assert.equal(get(inspect(prefs,states,[],[],stats),"sensor.washer").status,"available");
});

test("German and English export/generation names are excluded from consumption",()=>{
  const sample={
    "sensor.terrasse_energie":energy("Süd Terrasse Energie"),
    "sensor.terrasse_energieeinspeisung":energy("Süd Terrasse Energieeinspeisung","0"),
    "sensor.shelly_returned_energy":energy("Returned energy","0"),
    "sensor.pv_yield":energy("PV yield","2"),
    "sensor.opaque":energy("Meter","3"),
    "sensor.unknown_export":energy("Export","unavailable"),
  };
  const registry=Object.keys(sample).map(id=>({
    entity_id:id,device_id:id.includes("terrasse")?"terrace":id,
    original_name:id==="sensor.opaque"?"Energieeinspeisung":""
  }));
  const statistics=Object.keys(sample).map(statistic_id=>({statistic_id,has_sum:true,statistics_unit_of_measurement:"kWh"}));
  const prefs={energy_sources:[],device_consumption:[]};
  const rows=inspectSensors(sample,registry,[],statistics,prefs);
  const consumption=get(rows,"sensor.terrasse_energie");
  assert.equal(consumption.status,"available");
  assert.equal(consumption.ambiguous,false);
  for (const id of Object.keys(sample).filter(id=>id!==consumption.id)) {
    assert.equal(get(rows,id).status,"export");
    assert.throws(()=>prepareAddition(prefs,rows,id));
  }
});
test("already configured export is reported as configured, never removed",()=>{
  const sample={"sensor.export":energy("Grid export","12")};
  const p={energy_sources:[{type:"grid",stat_energy_to:"sensor.export"}],device_consumption:[]};
  const rows=inspectSensors(sample,[],[],[],p);
  assert.equal(rows[0].status,"used");
  assert.throws(()=>prepareAddition(p,rows,"sensor.export"));
});
test("power on a metered device is contextual rather than a new helper candidate",()=>{
  const sample={"sensor.e":energy("Load energy"),"sensor.p":power,"sensor.other":power};
  const registry=[{entity_id:"sensor.e",device_id:"one"},{entity_id:"sensor.p",device_id:"one"},{entity_id:"sensor.other",device_id:"two"}];
  const stats=[{statistic_id:"sensor.e",has_sum:true,statistics_unit_of_measurement:"kWh"}];
  const rows=inspectSensors(sample,registry,[],stats,{energy_sources:[],device_consumption:[]});
  assert.equal(get(rows,"sensor.p").status,"companion");
  assert.equal(get(rows,"sensor.other").status,"power");
});
test("grouping uses device IDs, not matching names",()=>{
  const groups=groupSensors([
    {id:"sensor.a",deviceId:"device1",device:"Plug"},
    {id:"sensor.b",deviceId:"device1",device:"Plug"},
    {id:"sensor.c",deviceId:"device2",device:"Plug"},
    {id:"sensor.d",deviceId:null,name:"Plug"},
    {id:"sensor.e",deviceId:null,name:"Plug"},
  ]);
  assert.equal(groups.length,4);
  assert.equal(groups[0].rows.length,2);
});
test("format readings without mutating totals and handle unknown values",()=>{
  assert.equal(formatReading("34.265583333333","kWh","de"),"34,27 kWh");
  assert.equal(formatReading("0","W","de"),"0 W");
  assert.equal(formatReading("unavailable","W","de"),"—");
  assert.equal(formatReading("1.234","Wh","en"),"1.23 Wh");
});
