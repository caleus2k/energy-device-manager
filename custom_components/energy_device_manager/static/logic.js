// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: 2026 Energy Device Manager contributors
// Original logic; API contracts and references are listed in PROVENANCE.md.

const ENERGY_UNITS = new Set(["Wh", "kWh", "MWh"]);
const POWER_UNITS = new Set(["W", "kW", "MW"]);
const TOTAL_CLASSES = new Set(["total", "total_increasing"]);

export function checkedPreferences(value) {
  if (
    !value || !Array.isArray(value.device_consumption) ||
    !Array.isArray(value.energy_sources) ||
    value.device_consumption.some(item => !item || typeof item !== "object")
  ) {
    throw new Error("Unsupported energy preferences; no change made.");
  }
  // An unknown concurrency protocol must not be bypassed.
  if ("config_hash" in value || "config_hash_per_key" in value) {
    throw new Error("Unknown energy configuration locking protocol.");
  }
  return value;
}

// Use all source fields, including nested power and battery configurations, as
// conservative exclusions. Names can only exclude possible export/production;
// they never establish that an unknown sensor measures consumption.
function collectSensorIds(value, into) {
  if (typeof value === "string" && value.startsWith("sensor.")) into.add(value);
  else if (value && typeof value === "object") {
    for (const child of Object.values(value)) collectSensorIds(child, into);
  }
  return into;
}

function isNumeric(state) {
  return typeof state === "string" && state.trim() !== "" &&
    Number.isFinite(Number(state));
}

// Sensor names are not a direction-of-flow contract. These explicit words
// only screen out possible generation/export from the write path. Unknown
// names still require the user's consumption confirmation.
function possibleExport(id, attributes, entry) {
  const name = [id, attributes.friendly_name, entry?.name, entry?.original_name]
    .filter(Boolean).join(" ").normalize("NFKC").toLowerCase();
  const words = name.replace(/[^\p{L}\p{N}]+/gu, " ");
  return /(?:einspeis|rückspeis|rueckspeis|gesamteinspeis|energieerzeug|stromerzeug|solarertrag|pv ertrag|export|feed in|feedin|returned energy|energy returned|return energy|energy return|energy generation|generation energy|energy production|production energy|solar yield|pv yield)/u.test(words);
}

export function formatReading(value, unit, locale) {
  if (!isNumeric(value)) return "—";
  try {
    return new Intl.NumberFormat(locale || "en", {maximumFractionDigits:2}).format(Number(value)) + " " + unit;
  } catch {
    return new Intl.NumberFormat("en", {maximumFractionDigits:2}).format(Number(value)) + " " + unit;
  }
}

export function groupSensors(rows) {
  const groups = new Map();
  for (const row of rows) {
    // Never combine unregistered entities or devices with the same display name.
    const key = row.deviceId ? "device:" + row.deviceId : "entity:" + row.id;
    if (!groups.has(key)) groups.set(key, {key, name:row.device || row.name, integration:row.integration, rows:[]});
    groups.get(key).rows.push(row);
  }
  return [...groups.values()];
}

export function inspectSensors(states, entities, devices, statistics, prefs) {
  checkedPreferences(prefs);
  const registry = new Map(entities.map(entry => [entry.entity_id, entry]));
  const deviceMap = new Map(devices.map(device => [device.id, device]));
  const stats = new Map(statistics.map(item => [item.statistic_id, item]));
  const consumed = new Set(prefs.device_consumption.map(item => item.stat_consumption));
  const associated = collectSensorIds(prefs.device_consumption, new Set());
  const sourceIds = collectSensorIds(prefs.energy_sources, new Set());
  for (const key of ["device_consumption_water", "device_consumption_gas", "device_consumption_heat", "fixed_costs"]) {
    collectSensorIds(prefs[key], sourceIds);
  }
  const occupiedDevices = new Set();
  for (const id of [...associated, ...sourceIds]) {
    const device = registry.get(id)?.device_id;
    if (device) occupiedDevices.add(device);
  }
  const rows = [];
  for (const [id, state] of Object.entries(states)) {
    if (!id.startsWith("sensor.")) continue;
    const attributes = state.attributes || {};
    const entry = registry.get(id);
    const deviceId = entry?.device_id;
    const device = deviceMap.get(deviceId);
    if (entry?.disabled_by || device?.disabled_by) continue;
    const unit = attributes.unit_of_measurement;
    const kind = attributes.device_class;
    if (kind !== "energy" && kind !== "power") continue;
    const metadata = stats.get(id);
    const info = {
      id, deviceId: deviceId || null,
      device: device?.name_by_user || device?.name || "",
      name: attributes.friendly_name || entry?.name || id,
      kind, unit: unit || "—", value: state.state,
      integration: entry?.platform || "",
      status: "review", reason: "attributes"
    };
    if (consumed.has(id)) [info.status, info.reason] = ["added", "dashboard"];
    else if (sourceIds.has(id) || associated.has(id)) [info.status, info.reason] = ["used", "source"];
    else if (possibleExport(id, attributes, entry)) [info.status, info.reason] = ["export", "export_hint"];
    else if (kind === "power") [info.status, info.reason] = [
      "power", attributes.state_class === "measurement" && POWER_UNITS.has(unit) ? "power_only" : "attributes"
    ];
    else if (!ENERGY_UNITS.has(unit) || !TOTAL_CLASSES.has(attributes.state_class)) {}
    else if (!isNumeric(state.state) || Number(state.state) < 0) info.reason = "unavailable";
    else if (!metadata?.has_sum ||
      (metadata.unit_class && metadata.unit_class !== "energy") ||
      !ENERGY_UNITS.has(metadata.statistics_unit_of_measurement || metadata.unit_of_measurement)) {
      info.reason = "statistics";
    } else if (deviceId && occupiedDevices.has(deviceId)) info.reason = "same_device";
    else [info.status, info.reason] = ["available", "ready"];
    rows.push(info);
  }
  // Multiple cumulative counters from one device may measure the same load.
  // Show them all, but explicitly mark the ambiguity for manual confirmation.
  const counts = new Map();
  for (const row of rows) {
    if (row.deviceId && row.kind === "energy" && !["export","used"].includes(row.status)) {
      counts.set(row.deviceId, (counts.get(row.deviceId) || 0) + 1);
    }
  }
  for (const row of rows) {
    row.ambiguous = row.status === "available" && (counts.get(row.deviceId) || 0) > 1;
    // A power entity on a device with an existing or eligible energy counter
    // needs no new helper by default. This is not a claim that the two match.
    if (row.status === "power" && row.deviceId &&
        rows.some(other => other.deviceId === row.deviceId && other.kind === "energy" &&
          ["available", "added", "used"].includes(other.status))) {
      [row.status, row.reason] = ["companion", "companion_power"];
    }
  }
  return rows.sort((a, b) => (a.device || a.name).localeCompare(b.device || b.name) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

export function prepareAddition(prefs, rows, id) {
  checkedPreferences(prefs);
  const selected = rows.find(row => row.id === id);
  if (!selected || selected.status !== "available") {
    throw new Error("Sensor is no longer eligible. Refresh and review.");
  }
  if (prefs.device_consumption.some(row => row.stat_consumption === id)) {
    throw new Error("Sensor already exists in the energy dashboard.");
  }
  // Only the individual electricity consumers list is sent. No energy sources,
  // tariffs, water, gas, fixed costs or existing entry fields are rewritten.
  return {
    type: "energy/save_prefs",
    device_consumption: [...prefs.device_consumption, {stat_consumption: id}],
  };
}

export function verifyAddition(before, after, id) {
  checkedPreferences(before);
  checkedPreferences(after);
  if (after.device_consumption.filter(item => item.stat_consumption === id).length !== 1) return false;
  const equivalent = (left, right) => {
    if (Object.is(left, right)) return true;
    if (!left || !right || typeof left !== "object" || typeof right !== "object") return false;
    if (Array.isArray(left) !== Array.isArray(right)) return false;
    const keys = Object.keys(left);
    return keys.length === Object.keys(right).length &&
      keys.every(key => Object.hasOwn(right, key) && equivalent(left[key], right[key]));
  };
  return before.device_consumption.every(old =>
    after.device_consumption.some(current => equivalent(old, current))
  ) && Object.keys(before).filter(key => key !== "device_consumption").every(key =>
    equivalent(before[key], after[key])
  );
}
