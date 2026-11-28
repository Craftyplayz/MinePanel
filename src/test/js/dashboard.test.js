"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const web = path.join(__dirname, "../../client/resources/web");
const sources = ["protocol.js", "layout.js", "rules.js", "app.js", "player-links.js", "features.js", "model.js"].map(name => fs.readFileSync(path.join(web, name), "utf8"));

function empty() {
  return { empty: true, itemId: null, name: null, count: 0, maxCount: 0,
    damage: null, maxDamage: null, remainingDurability: null, enchantments: [],
    icon: null, foil: false, tooltip: [], contentsUnknown: false, contents: null };
}

function item(overrides = {}) {
  return { ...empty(), empty: false, itemId: "minecraft:stone", name: "Stone", count: 32, maxCount: 64,
    icon: "e0-1a2b", tooltip: [[{ text: "Stone", color: null, format: "" }]], ...overrides };
}

function inventory() {
  const slots = Array.from({ length: 36 }, empty);
  slots[0] = item();
  return { slots, selectedHotbarSlot: 0,
    equipment: { head: empty(), chest: empty(), legs: empty(), feet: empty(),
      offhand: empty(), mainhand: item() }, accessories: [] };
}

function statistics(entries = [counter()]) {
  return { entries };
}

function counter(overrides = {}) {
  return { id: "minecraft:custom/minecraft:jump", label: "Jumps", category: "General", value: 40, session: 3,
    display: "40", sessionDisplay: "3", changedAt: null, sessionRate: "6", recentRate: null, ...overrides };
}

function history(overrides = {}) {
  return { sessionId: 1, active: true, events: [
    { id: 1, timestamp: 100, category: "lifecycle", label: "Joined world", details: "Overworld" },
    { id: 2, timestamp: 90, category: "death", label: "Player died", details: "Fell from a height" }
  ], ...overrides };
}

function details() {
  return {
    world: { kind: "singleplayer", name: "Test World", biome: "minecraft:plains", biomeName: "Plains",
      weather: "clear", day: 3, time: 6000, gameMode: "survival" },
    motion: { mode: "ground", speed: 4.3, horizontalSpeed: 4.3, verticalSpeed: 0, yaw: 180, pitch: 0,
      icon: item({ itemId: "minecraft:netherite_boots", name: "Netherite Boots", count: 1, maxCount: 1 }),
      glider: null, idleSince: null },
    xp: { level: 5, progress: 0.5, points: 63, gained: { 10: 0, 30: 0, 60: 12, 300: 40, 600: 40, 3600: 90 } },
    portal: { crossing: null, obsidian: [], lit: null },
    pickups: [], advancements: null, villagers: [], enderChest: null, performance: performance(),
    build: { available: false, reason: "missing", placement: null, materials: [] },
    icons: { name: "Steve", uuid: "8667ba71-b85a-4004-af54-457a9734eed7",
      head: item({ itemId: "minecraft:player_head", name: "Steve's Head", count: 1, icon: "e0-head" }),
      enderChest: item({ itemId: "minecraft:ender_chest", name: "Ender Chest", count: 1, icon: "e0-ender" }) },
    sensors: sensors(), registries: registries(), appearance: appearance(), backpacks: null, ae2: null, enderStorage: null
  };
}

function sensors(overrides = {}) {
  return { moonPhase: 0, spawnDistance: 120, air: 300, maxAir: 300, armor: 0, onFire: false, inWater: false,
    inLava: false, inRain: false, sneaking: false, sprinting: false, sleeping: false, riding: null, using: null,
    bossBar: false, raid: false, light: null, look: null, nearby: null, screen: null, ...overrides };
}

function appearance(overrides = {}) {
  return { skin: "p0-0a1b2c3d4e5f60718293", slim: false,
    armor: [{ slot: "chest", model: "humanoid", texture: "r0-1a2b3c4d5e6f70819203", color: null },
      { slot: "legs", model: "humanoid_leggings", texture: "r0-2b3c4d5e6f7081920314", color: "#a06540" }],
    rightHand: { icon: "e0-sword", flat: true, rotation: [0, -90, 55], translation: [0, 4, 0.5], scale: [0.85, 0.85, 0.85] },
    leftHand: null, ...overrides };
}

function registries(overrides = {}) {
  return { items: [{ id: "minecraft:stone", name: "Stone", icon: "e0-1a2b" }],
    blocks: [{ id: "minecraft:stone", name: "Stone", icon: "e0-1a2b" }, { id: "minecraft:water", name: "Water", icon: null }],
    entities: [{ id: "minecraft:creeper", name: "Creeper", icon: "e0-egg" }], effects: [], biomes: [],
    stats: [{ id: "minecraft:custom/minecraft:jump", name: "Jumps", icon: null }], ...overrides };
}

function performance(fps = [58, 60, 61, 60, 59, 30, 60, 62, 60, 60, 61, 60]) {
  return { fps, windows: { 10: { seconds: 10, average: 57, low: 24 }, 30: { seconds: 12, average: 57, low: 24 },
    60: { seconds: 12, average: 57, low: 24 }, 600: { seconds: 12, average: 57, low: 24 } } };
}

function snapshot(overrides = {}) {
  return { schemaVersion: 5, revision: 4, capturedAt: 100, available: true,
    sessionSeconds: 3665, dimension: "minecraft:overworld", position: { x: 1, y: 64, z: -3 },
    health: 18, maxHealth: 20, absorption: 2, inventory: inventory(),
    statistics: statistics(), history: history(), food: 18, saturation: 5.5, effects: [], ...details(), ...overrides };
}

function initial(state = snapshot()) {
  return { schemaVersion: 5, type: "initial", modVersion: "0.1.0", state };
}

function update(state = {}) {
  return { schemaVersion: 5, type: "update",
    state: { schemaVersion: 5, baseRevision: 4, revision: 7, capturedAt: 101, ...state } };
}

function unavailable(overrides = {}) {
  return snapshot({ available: false, sessionSeconds: null, dimension: null,
    position: { x: null, y: null, z: null }, health: null, maxHealth: null,
    absorption: null, inventory: null, statistics: null, history: history({ active: false }),
    food: null, saturation: null, effects: null, world: null, motion: null, xp: null, portal: null, pickups: null,
    advancements: null, villagers: null, enderChest: null, performance: null, build: null, icons: null, sensors: null,
    registries: null, appearance: null, backpacks: null, ae2: null, enderStorage: null, ...overrides });
}

function defaultFetch(storedLayout = null, requests = []) {
  return async (url, options = {}) => {
    requests.push({ url, ...options });
    if (url === "/api/layout") {
      return options.method === "PUT" ? { ok: true, json: async () => ({ saved: true }) }
        : { ok: true, json: async () => ({ layout: storedLayout }) };
    }
    return { ok: true, json: async () => ({ websocketPort: 8765 }) };
  };
}

function harness(fetchImpl = defaultFetch()) {
  class Element {
    constructor(tagName = "div") {
      this.tagName = tagName; this.children = []; this.dataset = {}; this.className = "";
      this.writes = 0; this.text = ""; this.value = ""; this.open = false; this.hidden = false;
      this.listeners = {}; this.replacements = 0; this.attributes = {}; this.src = "";
      const props = {};
      this.style = { setProperty: (key, value) => { props[key] = value; }, getPropertyValue: key => props[key] ?? "" };
      const owner = this;
      this.classList = {
        add(name) { if (!owner.classList.contains(name)) owner.className = `${owner.className} ${name}`.trim(); },
        remove(name) { owner.className = owner.className.split(" ").filter(part => part !== name).join(" "); },
        contains(name) { return owner.className.split(" ").includes(name); },
        toggle(name, force) { if (force ?? !owner.classList.contains(name)) owner.classList.add(name); else owner.classList.remove(name); }
      };
      this.rect = { left: 0, top: 0, width: 100, height: 40 };
    }
    get textContent() { return this.text + this.children.map(child => child.textContent).join(""); }
    set textContent(value) { this.text = value; this.children = []; this.writes++; }
    set innerHTML(value) { throw new Error(`Unsafe HTML: ${value}`); }
    appendChild(child) { this.children.push(child); }
    prepend(...children) { this.children.unshift(...children); }
    replaceChildren(...children) { this.children = children; this.text = ""; this.replacements++; }
    setAttribute(key, value) { this.attributes[key] = String(value); }
    getBoundingClientRect() { return this.rect; }
    // Layout size; `layoutSize` stands in for a box whose on-screen rect a transform has scaled.
    get clientWidth() { return (this.layoutSize ?? this.rect).width; }
    get clientHeight() { return (this.layoutSize ?? this.rect).height; }
    setPointerCapture() {}
    click() { this.clicks = (this.clicks ?? 0) + 1; }
    addEventListener(type, listener) { (this.listeners[type] ||= []).push(listener); }
    emit(type, event = {}) {
      for (const listener of this.listeners[type] || []) {
        listener({ target: this, currentTarget: this, preventDefault() {}, ...event });
      }
    }
  }
  const elements = new Map();
  const sockets = [];
  class Socket {
    constructor(url) { this.url = url; this.listeners = {}; this.closed = []; sockets.push(this); }
    addEventListener(type, listener, options) {
      (this.listeners[type] ||= []).push({ listener, once: options?.once });
    }
    emit(type, data) {
      const listeners = this.listeners[type] || [];
      this.listeners[type] = listeners.filter(entry => !entry.once);
      for (const entry of listeners) entry.listener(data);
    }
    message(value) { this.emit("message", { data: JSON.stringify(value) }); }
    close(...args) { this.closed.push(args); }
  }
  const timers = new Map();
  const events = {};
  const downloads = [];
  // window.confirm: every question asked, and the answer to give.
  const confirms = { answer: true, asked: [] };
  let timerId = 0;
  const documentElement = new Element("html");
  const context = vm.createContext({
    document: {
      documentElement,
      querySelector(selector) {
        if (!elements.has(selector)) elements.set(selector, new Element());
        return elements.get(selector);
      },
      createElement: tagName => new Element(tagName)
    },
    window: {
      innerWidth: 1280, innerHeight: 800,
      setTimeout(callback, delay) { timers.set(++timerId, { callback, delay }); return timerId; },
      clearTimeout(id) { timers.delete(id); },
      addEventListener(type, callback) { events[type] = callback; },
      getComputedStyle: () => ({ paddingLeft: "14px", paddingRight: "14px", paddingTop: "12px" }),
      confirm(message) { confirms.asked.push(message); return confirms.answer; }
    },
    Blob: class { constructor(parts, options) { this.parts = parts; this.type = options?.type; } },
    URL: { createObjectURL: blob => { downloads.push(blob); return "blob:layout"; }, revokeObjectURL() {} },
    fetch: fetchImpl, WebSocket: Socket
  });
  for (const source of sources) vm.runInContext(source, context);
  return {
    sockets, timers, elements, events, downloads, documentElement, confirms,
    get(selector) { return elements.get(selector); },
    apply(previous, message) {
      context.previousTestState = previous;
      context.testMessage = message;
      return vm.runInContext("applyMessage(previousTestState, testMessage)", context);
    },
    run(code) { return vm.runInContext(code, context); },
    state() { return vm.runInContext("currentPlayerState", context); },
    async flush() { for (let i = 0; i < 12; i++) await Promise.resolve(); },
    async runTimers(delay) {
      for (const [id, timer] of [...timers]) {
        if (delay === undefined || timer.delay === delay) {
          timers.delete(id);
          await timer.callback();
        }
      }
      await this.flush();
    },
    async reconnect() {
      const timer = [...timers.values()][0];
      assert.ok(timer);
      timers.clear();
      timer.callback();
      await this.flush();
    }
  };
}

const plain = value => JSON.parse(JSON.stringify(value));
const findAll = (element, match, found = []) => {
  if (match(element)) found.push(element);
  for (const child of element.children) findAll(child, match, found);
  return found;
};
const byKey = (element, key) => findAll(element, child => child.dataset.key === key)[0];
const savedLayout = requests => JSON.parse(requests.filter(request => request.method === "PUT").at(-1).body);
/** Sets a control's value (or checked state) and fires its change event, as a person would. */
const setValue = (element, value) => {
  if (typeof value === "boolean") element.checked = value;
  else element.value = value;
  element.emit("change");
};
const hotbar = h => h.get("#inventory-grid").children.slice(0, 9);
const main = h => h.get("#inventory-grid").children.slice(9, 36);
const equipment = h => h.get("#inventory-grid").children.slice(36, 41);
const extras = h => h.get("#inventory-grid").children.slice(41, 43);
const spares = h => h.get("#inventory-grid").children.slice(43, 49);
const slotParts = slot => {
  const [placeholder, icon, fallback, count, durability] = slot.children;
  return { placeholder, icon, fallback, count, durability, bar: durability.children[0] };
};

test("complete snapshot preserves telemetry, all 36 slots and equipment", () => {
  const h = harness();
  assert.deepEqual(plain(h.apply(undefined, initial())), snapshot());
  assert.deepEqual(plain(h.apply(undefined, initial(unavailable()))), unavailable());
});

test("position field deltas merge and revision gaps are valid with exact sent baseline", () => {
  const h = harness();
  const next = h.apply(snapshot(), update({ position: { x: 9 }, health: 12, sessionSeconds: 4000 }));
  assert.deepEqual(plain(next.position), { x: 9, y: 64, z: -3 });
  assert.equal(next.revision, 7);
  assert.equal(next.health, 12);
  assert.equal(next.sessionSeconds, 4000);
  assert.equal(next.dimension, "minecraft:overworld");
});

test("slot movement, stack split, counts, equipment and selection apply together", () => {
  const h = harness();
  const previous = snapshot();
  const before = JSON.stringify(previous);
  const next = h.apply(previous, update({ inventory: {
    slots: [{ index: 0, item: empty() }, { index: 9, item: item({ count: 20 }) },
      { index: 2, item: item({ count: 12 }) }],
    selectedHotbarSlot: 2, equipment: { mainhand: item({ count: 12 }), offhand: item({ count: 1 }) }
  } }));
  assert.equal(next.inventory.slots[0].empty, true);
  assert.equal(next.inventory.slots[9].count, 20);
  assert.equal(next.inventory.slots[2].count, 12);
  assert.equal(next.inventory.selectedHotbarSlot, 2);
  assert.equal(next.inventory.equipment.offhand.count, 1);
  assert.equal(JSON.stringify(previous), before);
});

test("shulker boxes and bundles are accepted in any inventory slot", () => {
  const h = harness();
  const shulker = item({ itemId: "minecraft:shulker_box", name: "Shulker Box", count: 1, maxCount: 1,
    contents: [item(), ...Array.from({ length: 26 }, empty)] });
  const bundle = item({ itemId: "minecraft:bundle", name: "Bundle", count: 1, maxCount: 1, contents: [item()] });
  const next = h.apply(snapshot(), update({ inventory: {
    slots: [{ index: 5, item: shulker }, { index: 20, item: bundle }] } }));
  assert.equal(next.inventory.slots[5].contents.length, 27);
  assert.equal(next.inventory.slots[20].contents[0].itemId, "minecraft:stone");
  const nested = item({ contents: [item({ contents: [] })] });
  assert.throws(() => h.apply(snapshot(), update({ inventory: { slots: [{ index: 5, item: nested }] } })));
});

test("damage, durability and enchantment changes replace a full item", () => {
  const h = harness();
  const sword = item({ itemId: "minecraft:diamond_sword", name: "Sword", count: 1, maxCount: 1,
    damage: 12, maxDamage: 1561, remainingDurability: 1549,
    enchantments: [{ id: "minecraft:sharpness", name: "Sharpness", level: 3 }] });
  const next = h.apply(snapshot(), update({ inventory: {
    slots: [{ index: 0, item: sword }], equipment: { mainhand: sword, head: sword }
  } }));
  assert.deepEqual(plain(next.inventory.slots[0]), sword);
  assert.deepEqual(plain(next.inventory.equipment.head), sword);
  const after = h.apply(next, update({ baseRevision: 7, revision: 8, inventory: {
    slots: [{ index: 0, item: item() }], equipment: { mainhand: item() }
  } }));
  assert.equal(after.inventory.slots[0].enchantments.length, 0);
  assert.equal(after.inventory.slots[0].damage, null);
});

test("selection-only and equipment-only deltas omit slots; oversized stacks remain valid", () => {
  const h = harness();
  const selected = h.apply(snapshot(), update({ inventory: {
    selectedHotbarSlot: 1, equipment: { mainhand: empty() }
  } }));
  assert.equal(selected.inventory.selectedHotbarSlot, 1);
  assert.equal(selected.inventory.slots[0].count, 32);
  const equipped = h.apply(snapshot(), update({ inventory: { equipment: { offhand: item({ count: 65 }) } } }));
  assert.equal(equipped.inventory.equipment.offhand.count, 65);
});

test("item names, empty maxCount, bounds and derived durability must be consistent", () => {
  const h = harness();
  for (const bad of [
    emptyWithMaxCount(), item({ name: null }), item({ name: "" }),
    item({ maxCount: 2147483648 }), item({ damage: 1 }),
    item({ maxDamage: 10, damage: 11, remainingDurability: 0 }),
    item({ maxDamage: 10, damage: 1, remainingDurability: 8 }),
    item({ maxDamage: 10, damage: null, remainingDurability: null })
  ]) {
    const state = snapshot();
    state.inventory.slots[9] = bad;
    assert.throws(() => h.apply(undefined, initial(state)));
  }
  function emptyWithMaxCount() { return { ...empty(), maxCount: 64 }; }
});

test("protocol text, identifier and enchantment limits match Java validation", () => {
  const h = harness();
  const enchantment = { id: "minecraft:efficiency", name: "Efficiency", level: 1 };
  for (const bad of [
    item({ itemId: "stone" }), item({ itemId: "Minecraft:stone" }),
    item({ name: "x".repeat(257) }), item({ name: "\uD800" }), item({ name: "\uDC00" }),
    item({ enchantments: Array.from({ length: 65 }, () => enchantment) }),
    item({ enchantments: [{ ...enchantment, level: 0 }] }),
    item({ enchantments: [{ ...enchantment, level: 256 }] }),
    item({ enchantments: [{ ...enchantment, id: "efficiency" }] }),
    item({ enchantments: [{ ...enchantment, name: "\uD800" }] })
  ]) {
    const state = snapshot();
    state.inventory.slots[9] = bad;
    assert.throws(() => h.apply(undefined, initial(state)));
  }
  const state = snapshot();
  state.inventory.slots[9] = item({ name: "😀".repeat(128),
    enchantments: Array.from({ length: 64 }, () => ({ ...enchantment, level: 255 })) });
  assert.equal(h.apply(undefined, initial(state)).inventory.slots[9].name.length, 256);
});

test("availability transitions require full snapshots and baseline", () => {
  const h = harness();
  const gone = h.apply(snapshot(), update(unavailable({ revision: 7, capturedAt: 101, baseRevision: 4 })));
  assert.equal(gone.inventory, null);
  const back = h.apply(gone, update(snapshot({ revision: 8, baseRevision: 7 })));
  assert.equal(back.inventory.slots.length, 36);
  assert.throws(() => h.apply(snapshot(), update({ available: false, inventory: null })));
  const missing = unavailable({ revision: 7 });
  assert.throws(() => h.apply(snapshot(), { schemaVersion: 5, type: "update", state: missing }));
  assert.throws(() => h.apply(snapshot(), update({ inventory: null })));
  assert.throws(() => h.apply(undefined, initial(snapshot({ inventory: null }))));
});

test("schema, missing baseline, outdated and duplicate revisions are rejected", () => {
  const h = harness();
  const invalid = [
    update({ baseRevision: undefined }), update({ baseRevision: 3 }),
    update({ revision: 4 }), update({ revision: 3 }), update({ revision: 1.5 }),
    update({ schemaVersion: 1 }), { ...update(), schemaVersion: 1 },
    { ...update(), type: "other" }, update({ capturedAt: undefined })
  ];
  for (const message of invalid) assert.throws(() => h.apply(snapshot(), message));
  assert.throws(() => h.apply(undefined, update()));
  assert.throws(() => h.apply(snapshot(), initial()));
});

test("initial snapshot requires every telemetry and inventory field", () => {
  const h = harness();
  for (const key of Object.keys(snapshot())) {
    const state = snapshot();
    delete state[key];
    assert.throws(() => h.apply(undefined, initial(state)), key);
  }
  for (const state of [snapshot({ position: { x: 1, y: 2 } }),
    snapshot({ health: "20" }), snapshot({ sessionSeconds: -1 }),
    snapshot({ dimension: null }), unavailable({ inventory: inventory() })]) {
    assert.throws(() => h.apply(undefined, initial(state)));
  }
});

test("all full item fields, slot count and equipment keys are validated", () => {
  const h = harness();
  for (const key of Object.keys(item())) {
    const state = snapshot();
    delete state.inventory.slots[9][key];
    assert.throws(() => h.apply(undefined, initial(state)), key);
  }
  for (const mutate of [
    inv => inv.slots.pop(), inv => inv.slots.push(empty()),
    inv => delete inv.equipment.head, inv => { inv.equipment.unknown = empty(); },
    inv => { inv.selectedHotbarSlot = 9; }, inv => { inv.equipment.mainhand = empty(); },
    inv => { inv.slots[9] = item({ count: -1 }); },
    inv => { inv.slots[9] = item({ count: 2147483648 }); },
    inv => { inv.slots[9] = item({ enchantments: [{ id: "x", level: 1 }] }); }
  ]) {
    const state = snapshot();
    mutate(state.inventory);
    assert.throws(() => h.apply(undefined, initial(state)));
  }
});

test("patch indices, duplicate slots, equipment keys and selected consistency reject atomically", () => {
  const h = harness();
  for (const patch of [
    { slots: [{ index: -1, item: empty() }] }, { slots: [{ index: 36, item: empty() }] },
    { slots: [{ index: 1.5, item: empty() }] },
    { slots: [{ index: 9, item: item() }, { index: 9, item: empty() }] },
    { slots: [{ index: 9, item: { empty: true } }] },
    { slots: [], equipment: { unknown: empty() } }, { slots: [], equipment: null },
    { slots: [], selectedHotbarSlot: 9 }, { slots: [], selectedHotbarSlot: 2 },
    { slots: [{ index: 0, item: empty() }] }
  ]) {
    const previous = snapshot();
    const before = JSON.stringify(previous);
    assert.throws(() => h.apply(previous, update({ inventory: patch })));
    assert.equal(JSON.stringify(previous), before);
  }
  assert.throws(() => h.apply(snapshot({ inventory: null }),
    update({ inventory: { slots: [{ index: 9, item: item() }] } })));
});

test("DOM rendering preserves telemetry and uses text-only efficient slot updates", async () => {
  const h = harness();
  await h.flush();
  const socket = h.sockets[0];
  socket.emit("open");
  socket.message(initial());
  assert.equal(h.get("#health-value").textContent, "18 / 20 +2");
  assert.equal(h.get("#health-fill").style.width, "90%");
  assert.equal(h.get("#absorption-fill").style.left, "90%");
  assert.equal(h.get("#absorption-fill").style.width, "10%");
  assert.equal(h.get("#session-value").textContent, "1h 1m");
  assert.equal(h.get("#dimension-value").textContent, "minecraft:overworld");
  assert.equal(h.get("#position-value").textContent, "X 1.0 · Y 64.0 · Z -3.0");
  assert.equal(h.get("#held-value").textContent, "Holding Stone × 32");
  const slots = [...hotbar(h), ...main(h)];
  assert.equal(slots.length, 36);
  assert.equal(equipment(h).length, 5);
  const writes = slots.map(element => element.children.map(child => child.writes));
  socket.message(update({ inventory: { slots: [{ index: 9, item: item({ name: "<img onerror=attack>" }) }] } }));
  slots.forEach((element, index) => {
    if (index !== 9) assert.deepEqual(element.children.map(child => child.writes), writes[index], `slot ${index}`);
  });
  assert.equal(slots[9].attributes["aria-label"], "<img onerror=attack> × 32");
  assert.equal(slotParts(slots[9]).fallback.textContent, "<O");
  assert.equal(slots[1].attributes["aria-label"], "Empty");
});

test("unavailable and socket close clear all live values and reconnect needs fresh initial", async () => {
  const h = harness();
  await h.flush();
  const socket = h.sockets[0];
  socket.message(initial());
  socket.message(update(unavailable({ revision: 7, baseRevision: 4 })));
  assert.equal(h.get("#health-value").textContent, "—");
  assert.equal(h.get("#inventory-status").textContent, "Unavailable");
  assert.doesNotMatch(h.get("#held-value").textContent, /Stone/);
  socket.emit("close");
  assert.equal(h.state(), undefined);
  assert.equal(h.timers.size, 1);
  await h.reconnect();
  const fresh = h.sockets[1];
  fresh.message(update());
  assert.equal(fresh.closed[0][0], 1002);
  fresh.emit("close");
  await h.reconnect();
  h.sockets[2].message(initial(snapshot({ revision: 0 })));
  assert.equal(h.state().revision, 0);
});

test("invalid JSON/schema/baseline clear live data, close and reconnect", async () => {
  for (const data of ["{", JSON.stringify(update({ baseRevision: 0 })), JSON.stringify({ ...update(), schemaVersion: 1 })]) {
    const h = harness();
    await h.flush();
    const socket = h.sockets[0];
    socket.message(initial());
    socket.emit("message", { data });
    assert.equal(h.state(), undefined);
    assert.equal(h.get("#health-value").textContent, "—");
    assert.equal(h.get("#inventory-status").textContent, "Unavailable");
    assert.equal(socket.closed[0][0], 1002);
    socket.message(initial());
    assert.equal(h.state(), undefined);
    socket.emit("close");
    assert.equal(h.timers.size, 1);
  }
});

test("a malformed late patch cannot publish partially updated state or slot text", async () => {
  const h = harness();
  await h.flush();
  const socket = h.sockets[0];
  socket.message(initial());
  socket.message(update({ health: 3, position: { x: 99 }, inventory: {
    slots: [{ index: 9, item: item({ name: "Must not appear" }) },
      { index: 36, item: item() }]
  } }));
  assert.equal(h.state(), undefined);
  assert.equal(h.get("#health-value").textContent, "—");
  assert.equal(h.get("#position-value").textContent, "Position unavailable");
  assert.doesNotMatch(main(h)[0].textContent, /Must not appear/);
  assert.equal(socket.closed[0][0], 1002);
});

test("events from closed or superseded sockets never corrupt fresh data", async () => {
  const h = harness();
  await h.flush();
  const old = h.sockets[0];
  old.message(initial());
  old.emit("close");
  old.message(initial());
  assert.equal(h.state(), undefined);
  await h.reconnect();
  h.sockets[1].message(initial(snapshot({ revision: 20 })));
  old.message(update());
  old.emit("open");
  old.emit("error");
  old.emit("close");
  assert.equal(h.state().revision, 20);
  assert.equal(h.timers.size, 0);
  assert.equal(h.get("#connection-status").textContent, "Connected");
});

test("pagehide prevents reconnects, in-flight fetches and late socket events", async () => {
  const h = harness();
  await h.flush();
  const socket = h.sockets[0];
  socket.message(initial());
  h.events.pagehide();
  socket.emit("close");
  socket.emit("error");
  socket.message(initial());
  assert.equal(h.state(), undefined);
  assert.equal(h.timers.size, 0);
  assert.equal(socket.closed.length, 1);
  let resolve;
  const pending = harness(() => new Promise(callback => { resolve = callback; }));
  pending.events.pagehide();
  resolve({ ok: true, json: async () => ({ websocketPort: 8765 }) });
  await pending.flush();
  assert.equal(pending.sockets.length, 0);
  assert.equal(pending.timers.size, 0);
  let resolveJson;
  const parsing = harness(async () => ({
    ok: true, json: () => new Promise(callback => { resolveJson = callback; })
  }));
  await parsing.flush();
  parsing.events.pagehide();
  resolveJson({ websocketPort: 8765 });
  await parsing.flush();
  assert.equal(parsing.sockets.length, 0);
  assert.equal(parsing.timers.size, 0);
});

test("session failure, invalid ports and socket error clear data and retry", async () => {
  for (const fetchImpl of [
    async () => { throw new Error("offline"); },
    async () => ({ ok: false }),
    ...[0, 65536, 1.5, "8765"].map(websocketPort =>
      async () => ({ ok: true, json: async () => ({ websocketPort }) }))
  ]) {
    const h = harness(fetchImpl);
    await h.flush();
    assert.equal(h.sockets.length, 0);
    assert.equal(h.timers.size, 1);
    assert.equal(h.get("#inventory-status").textContent, "Unavailable");
    h.events.pagehide();
    assert.equal(h.timers.size, 0);
  }
  const h = harness();
  await h.flush();
  h.sockets[0].message(initial());
  h.sockets[0].emit("error");
  assert.equal(h.state(), undefined);
  assert.equal(h.get("#health-value").textContent, "—");
  h.sockets[0].emit("close");
  assert.equal(h.timers.size, 1);
});

test("persisted pageshow restores a fresh socket without accepting pre-pagehide events", async () => {
  const h = harness();
  await h.flush();
  const old = h.sockets[0];
  old.message(initial());
  h.events.pagehide();
  old.emit("close");
  assert.equal(h.timers.size, 0);
  h.events.pageshow({ persisted: false });
  await h.flush();
  assert.equal(h.sockets.length, 1);
  h.events.pageshow({ persisted: true });
  await h.flush();
  assert.equal(h.sockets.length, 2);
  const fresh = h.sockets[1];
  assert.equal(h.state(), undefined);
  fresh.message(initial(snapshot({ revision: 30 })));
  old.message(update());
  old.emit("open");
  old.emit("error");
  old.emit("close");
  assert.equal(h.state().revision, 30);
  assert.equal(h.timers.size, 0);
  h.events.pageshow({ persisted: true });
  await h.flush();
  assert.equal(h.sockets.length, 2);
  fresh.emit("close");
  assert.equal(h.timers.size, 1);
  h.events.pagehide();
  assert.equal(h.timers.size, 0);
});

const stone = (overrides = {}) => counter({ id: "minecraft:mined/minecraft:stone", label: "Stone", category: "Mined",
  value: 12, session: 12, display: "12", sessionDisplay: "12", changedAt: 500, ...overrides });

test("statistics accept Java bounds and merge incremental updates by id", () => {
  const h = harness();
  for (const value of [0, 1, 2147483647]) {
    for (const session of [0, value]) {
      for (const changedAt of [null, 0, Number.MAX_SAFE_INTEGER]) {
        const state = snapshot({ statistics: statistics([counter({ value, session, changedAt })]) });
        assert.deepEqual(plain(h.apply(undefined, initial(state)).statistics), state.statistics);
      }
    }
  }
  assert.equal(h.apply(undefined, initial(snapshot({ statistics: null }))).statistics, null);
  const entries = Array.from({ length: 4096 }, (_, index) => counter({ id: `minecraft:custom/minecraft:c${index}` }));
  assert.equal(h.apply(undefined, initial(snapshot({ statistics: statistics(entries) }))).statistics.entries.length, 4096);
  const added = h.apply(snapshot(), update({ statistics: { upsert: [stone()] } }));
  assert.deepEqual(plain(added.statistics.entries.map(entry => entry.id)),
    ["minecraft:custom/minecraft:jump", "minecraft:mined/minecraft:stone"]);
  const changed = h.apply(added, update({ baseRevision: 7, revision: 8,
    statistics: { upsert: [counter({ value: 41, session: 4, display: "41", sessionDisplay: "4", changedAt: 900 })] } }));
  assert.equal(changed.statistics.entries[0].value, 41);
  assert.equal(changed.statistics.entries[1].label, "Stone", "omitted statistics are kept");
});

test("statistics reject malformed entries, ids, bounds and deltas", () => {
  const h = harness();
  const invalid = [undefined, {}, { entries: null },
    statistics(Array.from({ length: 4097 }, (_, index) => counter({ id: `minecraft:custom/minecraft:c${index}` }))),
    statistics([counter(), counter()])];
  for (const key of Object.keys(counter())) {
    const entry = counter();
    delete entry[key];
    invalid.push(statistics([entry]));
  }
  for (const overrides of [
    { id: "minecraft:jump" }, { id: "custom/minecraft:jump" }, { id: "minecraft:custom/jump" },
    { id: "minecraft:a/b/minecraft:jump" }, { label: "" }, { label: "x".repeat(257) }, { label: "\uD800" },
    { category: "" }, { category: null }, { value: -1 }, { value: 0.5 }, { value: "3" }, { value: 2147483648 },
    { session: -1 }, { session: 41 }, { session: 0.5 }, { display: "" }, { sessionDisplay: null },
    { changedAt: -1 }, { changedAt: "now" }, { sessionRate: "" }, { recentRate: 5 }
  ]) invalid.push(statistics([counter(overrides)]));
  for (const value of invalid) {
    assert.throws(() => h.apply(undefined, initial(snapshot({ statistics: value }))), JSON.stringify(value)?.slice(0, 80));
  }
  assert.throws(() => h.apply(undefined, initial(unavailable({ statistics: statistics() }))));
  for (const patch of [{ upsert: [counter({ value: -1 })] }, { upsert: null }, { other: [] }]) {
    assert.throws(() => h.apply(snapshot(), update({ statistics: patch })));
  }
  assert.throws(() => h.apply(snapshot({ statistics: null }), update({ statistics: { upsert: [stone()] } })),
    "a delta needs earlier statistics to merge into");
});

test("food, saturation and status effects are validated", () => {
  const h = harness();
  const speed = { id: "minecraft:speed", name: "Speed", amplifier: 1, endsAt: 1000, beacon: true };
  const state = snapshot({ food: 0, saturation: 20, effects: [speed, { ...speed, id: "minecraft:night_vision",
    name: "Night Vision", amplifier: 0, endsAt: null, beacon: false }] });
  assert.deepEqual(plain(h.apply(undefined, initial(state)).effects), state.effects);
  const next = h.apply(snapshot(), update({ food: 3, saturation: 0.5, effects: [speed] }));
  assert.deepEqual([next.food, next.saturation, next.effects.length], [3, 0.5, 1]);
  for (const overrides of [{ food: 21 }, { food: -1 }, { food: 1.5 }, { food: null }, { saturation: 20.5 },
    { saturation: -1 }, { saturation: null }, { effects: null }, { effects: [{ ...speed, id: "speed" }] },
    { effects: [{ ...speed, amplifier: 256 }] }, { effects: [{ ...speed, endsAt: -5 }] },
    { effects: [{ ...speed, beacon: "yes" }] }, { effects: [{ ...speed, name: "" }] },
    { effects: Array.from({ length: 65 }, () => speed) }]) {
    assert.throws(() => h.apply(undefined, initial(snapshot(overrides))), JSON.stringify(overrides).slice(0, 80));
  }
  assert.throws(() => h.apply(undefined, initial(unavailable({ food: 20 }))));
  assert.throws(() => h.apply(undefined, initial(unavailable({ effects: [] }))));
});

const categories = ["lifecycle", "death", "dimension", "kill", "mine", "place",
  "container", "inventory", "drop", "damage", "heal", "advancement"];

test("history permits empty details, nonmonotonic timestamps, all categories and 500 ordered events", () => {
  const h = harness();
  const events = Array.from({ length: 500 }, (_, index) => ({
    id: index + 1, timestamp: 100 - Math.min(index, 100),
    category: categories[index % categories.length],
    label: "Event", details: index % 2 ? "" : "x".repeat(1024)
  }));
  const value = history({ events });
  assert.deepEqual(plain(h.apply(undefined, initial(snapshot({ history: value }))).history), value);
  assert.deepEqual(plain(h.apply(undefined, initial(snapshot({
    history: history({ sessionId: 0, active: false, events: [] })
  }))).history), { sessionId: 0, active: false, events: [] });
  assert.equal(h.apply(undefined, initial(snapshot({
    history: history({ sessionId: Number.MAX_SAFE_INTEGER, events: [{
      id: Number.MAX_SAFE_INTEGER, timestamp: Number.MAX_SAFE_INTEGER,
      category: "kill", label: "Kill", details: ""
    }] })
  }))).history.sessionId, Number.MAX_SAFE_INTEGER);
});

test("history rejects null, missing fields, oversized arrays, unordered ids and malformed events", () => {
  const h = harness();
  const invalid = [null, undefined, {}, history({ events: null }),
    history({ events: Array.from({ length: 501 }, (_, index) => ({ ...history().events[0], id: index + 1 })) })];
  for (const key of Object.keys(history())) {
    const value = history();
    delete value[key];
    invalid.push(value);
  }
  for (const key of Object.keys(history().events[0])) {
    const event = { ...history().events[0] };
    delete event[key];
    invalid.push(history({ events: [event] }));
  }
  for (const overrides of [
    { id: 0 }, { id: -1 }, { id: 0.5 }, { id: Number.MAX_SAFE_INTEGER + 1 },
    { timestamp: -1 }, { timestamp: 0.5 }, { timestamp: "2" },
    { timestamp: Number.MAX_SAFE_INTEGER + 1 }, { category: "chat" },
    { label: "" }, { label: null }, { label: "x".repeat(257) },
    { details: null }, { details: "x".repeat(1025) }, { details: "\uDC00" }
  ]) invalid.push(history({ events: [{ ...history().events[0], ...overrides }] }));
  invalid.push(history({ events: [history().events[0], history().events[0]] }),
    history({ events: [...history().events].reverse() }),
    history({ sessionId: -1 }), history({ sessionId: 0.5 }), history({ active: "true" }));
  for (const value of invalid) {
    assert.throws(() => h.apply(undefined, initial(snapshot({ history: value }))));
  }
  assert.throws(() => h.apply(undefined, initial(unavailable({ history: history() }))));
});

test("history deltas rewrite merged events, append new ones and evict below firstId", () => {
  const h = harness();
  const previous = snapshot();
  const merged = h.apply(previous, update({ history: { sessionId: 1, active: true, firstId: 1, upsert: [
    { id: 2, timestamp: 95, category: "mine", label: "Mined 3 × Stone", details: "Last at 1, 2, 3" },
    { id: 3, timestamp: 96, category: "kill", label: "Killed Zombie", details: "minecraft:zombie" }
  ] } }));
  assert.deepEqual(plain(merged.history.events.map(event => event.label)), ["Joined world", "Mined 3 × Stone", "Killed Zombie"]);
  const evicted = h.apply(merged, update({ baseRevision: 7, revision: 8, history: {
    sessionId: 1, active: false, firstId: 2, upsert: [] } }));
  assert.deepEqual(plain(evicted.history.events.map(event => event.id)), [2, 3]);
  assert.equal(evicted.history.active, false);
  for (const patch of [
    { sessionId: 2, active: true, firstId: 1, upsert: [] },
    { sessionId: 1, active: true, firstId: 0, upsert: [] },
    { sessionId: 1, active: true, firstId: 5, upsert: [] },
    { sessionId: 1, active: true, firstId: 2, upsert: [{ ...history().events[0], id: 1 }] },
    { sessionId: 1, active: true, firstId: 1, upsert: [{ ...history().events[0], category: "chat" }] },
    { sessionId: 1, active: "yes", firstId: 1, upsert: [] },
    { sessionId: 1, active: true, firstId: 1 }
  ]) {
    assert.throws(() => h.apply(previous, update({ history: patch })), JSON.stringify(patch));
  }
});

test("statistics and history deltas leave omitted fields unchanged", () => {
  const h = harness();
  const previous = snapshot();
  const before = JSON.stringify(previous);
  const value = statistics([counter({ value: 0, session: 0, display: "0", sessionDisplay: "0" })]);
  const events = history({ events: [] });
  const next = h.apply(previous, update({ statistics: value, history: events }));
  assert.deepEqual(plain(next.statistics), value);
  assert.deepEqual(plain(next.history), events);
  assert.equal(JSON.stringify(previous), before);
  const healthOnly = h.apply(next, update({ baseRevision: 7, revision: 8, health: 1 }));
  assert.deepEqual(plain(healthOnly.statistics), value);
  assert.deepEqual(plain(healthOnly.history), events);
  assert.equal(h.apply(previous, update({ statistics: null })).statistics, null);
  for (const fields of [
    { statistics: { entries: [{ id: "minecraft:custom/minecraft:jump", session: 1 }] } },
    { history: { events: [] } }, { history: null }, { history: { active: false } }
  ]) assert.throws(() => h.apply(previous, update(fields)));
});

test("availability transition snapshots require statistics and history even with an existing baseline", () => {
  const h = harness();
  for (const key of ["statistics", "history"]) {
    const gone = unavailable({ revision: 7, baseRevision: 4 });
    delete gone[key];
    assert.throws(() => h.apply(snapshot(), update(gone)));
    const back = snapshot({ revision: 8, baseRevision: 7 });
    delete back[key];
    assert.throws(() => h.apply(unavailable({ revision: 7 }), update(back)));
  }
});

test("chosen statistics render in order with the game's formatting; recent shows other changes from the last minute", async () => {
  const h = harness();
  await h.flush();
  const now = Date.now();
  h.sockets[0].message(initial(snapshot({ statistics: statistics([
    counter({ changedAt: now - 1000 }),
    counter({ id: "minecraft:custom/minecraft:walk_one_cm", label: "Distance Walked", value: 12345, session: 50,
      display: "123.45 m", sessionDisplay: "0.5 m", changedAt: now - 2000, sessionRate: "1.2 m", recentRate: "3 m" }),
    counter({ id: "minecraft:custom/minecraft:play_time", label: "Time Played", display: "1.02 h",
      changedAt: now - 500 }),
    stone({ changedAt: now - 3000 }),
    stone({ id: "minecraft:used/minecraft:diamond_pickaxe", label: "Diamond Pickaxe", category: "Used",
      changedAt: now - 1000 }),
    stone({ id: "minecraft:mined/minecraft:dirt", label: "Dirt", changedAt: now - 61_000 })
  ]) })));
  const pinned = h.get("#statistics-entries").children;
  const cells = row => row.children.map(cell => cell.textContent);
  assert.deepEqual(pinned.map(cells), [["Distance Walked", "123.45 m", "+0.5 m", "1.2 m/h", "3 m/h"],
    ["Sprint One Cm", "0", "", "", ""], ["Jumps", "40", "+3", "6/h", ""], ["Deaths", "0", "", "", ""],
    ["Mob Kills", "0", "", "", ""], ["Player Kills", "0", "", "", ""], ["Time Played", "1.02 h", "+3", "6/h", ""]],
    "chosen statistics follow the settings order, with hourly rates; ones not received read as zero");
  assert.equal(h.get("#statistics-columns").hidden, false, "column headings show above chosen statistics");
  const recent = h.get("#statistics-recent").children;
  assert.deepEqual(recent.map(row => cells(row).slice(0, 3)), [["Diamond PickaxeUsed", "12", "+12"], ["StoneMined", "12", "+12"]],
    "recent excludes chosen, excluded and older-than-a-minute statistics, newest first");
  assert.equal(h.get("#statistics-recent-section").hidden, false);
  const replacements = h.get("#statistics-entries").replacements;
  h.sockets[0].message(update({ health: 17 }));
  assert.equal(h.get("#statistics-entries").replacements, replacements, "unchanged statistics are not rebuilt");
  h.sockets[0].message(update({ baseRevision: 7, revision: 8, statistics: null }));
  assert.equal(h.get("#statistics-status").textContent, "Unavailable");
  assert.deepEqual(h.get("#statistics-entries").children.map(row => cells(row).slice(0, 3)), [["Distance Walked", "0", ""],
    ["Sprint One Cm", "0", ""], ["Jumps", "0", ""], ["Deaths", "0", ""], ["Mob Kills", "0", ""],
    ["Player Kills", "0", ""], ["Time Played", "0", ""]], "unavailable statistics read as zero under their last known labels");
  assert.equal(h.get("#statistics-recent-section").hidden, true);
});

test("recent statistics have buttons to pin them or hide them from recent", async () => {
  const h = harness();
  await h.flush();
  const now = Date.now();
  h.sockets[0].message(initial(snapshot({ statistics: statistics([
    stone({ changedAt: now - 3000 }),
    stone({ id: "minecraft:used/minecraft:diamond_pickaxe", label: "Diamond Pickaxe", category: "Used", changedAt: now - 1000 })
  ]) })));
  const recent = () => h.get("#statistics-recent").children;
  const [, hide] = recent()[0].children.at(-1).children;
  hide.emit("click");
  assert.equal(plain(h.run("layout.settings.statistics.recentExcluded")).includes("minecraft:used/minecraft:diamond_pickaxe"), true,
    "hiding keeps a statistic out of recent");
  assert.deepEqual(recent().map(row => row.children[0].textContent), ["StoneMined"]);
  const [pin] = recent()[0].children.at(-1).children;
  pin.emit("click");
  assert.equal(plain(h.run("layout.settings.statistics.shown")).at(-1), "minecraft:mined/minecraft:stone",
    "pinning adds a statistic to the permanent list");
  assert.equal(h.get("#statistics-entries").children.at(-1).children[0].textContent, "StoneMined");
  assert.equal(h.get("#statistics-recent-section").hidden, true);
});

test("recent statistics can be kept until replaced, limited to the chosen number of rows", async () => {
  const h = harness();
  await h.flush();
  const now = Date.now();
  h.sockets[0].message(initial(snapshot({ statistics: statistics([
    stone({ changedAt: now - 1000 }),
    stone({ id: "minecraft:mined/minecraft:dirt", label: "Dirt", changedAt: now - 120_000 }),
    stone({ id: "minecraft:mined/minecraft:sand", label: "Sand", changedAt: now - 600_000 })
  ]) })));
  assert.equal(h.get("#statistics-recent").children.length, 1, "the one-minute default hides older changes");
  assert.equal(h.get("#statistics-recent-hint").textContent, "· changed in the last minute");
  h.get("#statistics-settings").emit("click");
  assert.equal(h.get("#statistics-recent-lifetime").value, "60");
  assert.equal(h.get("#statistics-recent-rows").value, "8");
  h.get("#statistics-recent-lifetime").value = "0";
  h.get("#statistics-recent-lifetime").emit("change");
  assert.equal(plain(h.run("layout.settings.statistics.recentLifetime")), 0);
  assert.equal(h.get("#statistics-recent").children.length, 3, "until replaced keeps every change");
  assert.equal(h.get("#statistics-recent-hint").textContent, "· latest changes");
  h.get("#statistics-recent-rows").value = "2";
  h.get("#statistics-recent-rows").emit("change");
  assert.equal(h.get("#statistics-recent").children.length, 2, "newer changes push the oldest out");
  assert.equal(h.get("#statistics-recent").children[1].children[0].textContent.startsWith("Dirt"), true);
});

test("the statistics window chooses shown statistics and what may appear under recent, and saves them", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  const now = Date.now();
  h.sockets[0].message(initial(snapshot({ statistics: statistics([counter(), stone({ changedAt: now - 1000 }),
    stone({ id: "minecraft:mined/minecraft:sand", label: "Sand", changedAt: null })]) })));
  assert.equal(h.get("#statistics-dialog").hidden, true);
  h.get("#statistics-settings").emit("click");
  assert.equal(h.get("#statistics-dialog").hidden, false);
  const options = () => h.get("#statistics-options").children;
  const row = label => options().flatMap(group => group.children.slice(1))
    .find(value => value.children[0].textContent === label);
  assert.deepEqual(options().map(group => group.children[0].textContent), ["General", "Mined", "Not received yet"],
    "chosen statistics the server has not sent yet are still listed");
  const [, show, recent] = row("Stone").children;
  assert.equal(show.children[0].checked, false);
  assert.equal(recent.children[0].checked, true);
  show.children[0].checked = true;
  show.children[0].emit("change");
  assert.deepEqual(h.get("#statistics-entries").children.at(-1).children[0].textContent, "StoneMined",
    "a newly shown statistic is pinned");
  assert.equal(h.get("#statistics-recent").children.length, 0, "and no longer listed as recent");
  const labels = category => options().find(group => group.children[0].textContent === category)
    .children.slice(1).map(value => value.children[0].textContent);
  assert.deepEqual(labels("Mined"), ["Stone", "Sand"], "pinned statistics sort first in their category");
  show.children[0].checked = false;
  show.children[0].emit("change");
  assert.deepEqual(labels("Mined"), ["Sand", "Stone"], "and unpinning sorts them back");
  show.children[0].checked = true;
  show.children[0].emit("change");
  const jumpRecent = row("Jumps").children[2].children[0];
  jumpRecent.checked = false;
  jumpRecent.emit("change");
  assert.equal(plain(h.run("layout.settings.statistics.recentExcluded")).includes("minecraft:custom/minecraft:jump"), true);
  h.get("#statistics-search").value = "sto";
  h.get("#statistics-search").emit("input");
  assert.deepEqual(options().map(group => group.children[0].textContent), ["Mined"]);
  await h.runTimers(400);
  const saved = JSON.parse(requests.filter(request => request.method === "PUT").at(-1).body);
  assert.equal(saved.settings.statistics.shown.at(-1), "minecraft:mined/minecraft:stone");
  h.get("#statistics-defaults").emit("click");
  assert.equal(plain(h.run("layout.settings.statistics.shown")).includes("minecraft:mined/minecraft:stone"), false);
  h.get("#statistics-dialog-close").emit("click");
  assert.equal(h.get("#statistics-dialog").hidden, true);
});

test("activity log is newest first with filters, search and safe text, without unchanged rebuilds", async () => {
  const h = harness();
  await h.flush();
  const socket = h.sockets[0];
  const label = "<img src=x onerror=attack>";
  const details = "<script>attack()</script>";
  const events = [...history().events, { id: 3, timestamp: 1, category: "kill", label, details }];
  socket.message(initial(snapshot({ history: history({ events }) })));
  const list = h.get("#history-entries");
  assert.equal(h.get("#history-status").textContent, "Current session · 3");
  assert.equal(list.children.length, 3);
  const newest = list.children[0];
  assert.equal(newest.tagName, "details");
  assert.equal(newest.dataset.category, "kill");
  const [time, category, text] = newest.children[0].children;
  assert.match(time.textContent, /^\d\d:\d\d:\d\d$/);
  assert.equal(category.textContent, "Kill");
  assert.equal(category.className, "category prio-2");
  assert.equal(text.textContent, label);
  assert.equal(newest.children[1].textContent, details);
  assert.equal(list.children[1].children[0].children[2].textContent, "Player died");
  newest.open = true;
  const replacements = list.replacements;
  const writes = text.writes;
  socket.message(update({ health: 16 }));
  assert.equal(list.replacements, replacements);
  assert.equal(text.writes, writes);
  assert.equal(newest.open, true);
  h.get("#history-category").value = "death";
  h.get("#history-category").emit("change");
  assert.equal(list.children.length, 1);
  assert.match(list.textContent, /Player died/);
  h.get("#history-search").value = "HEIGHT";
  h.get("#history-search").emit("input");
  assert.equal(list.children.length, 1);
  assert.equal(h.get("#history-empty").textContent, "");
  const filteredReplacements = list.replacements;
  h.get("#history-search").value = " height ";
  h.get("#history-search").emit("input");
  assert.equal(list.replacements, filteredReplacements);
  h.get("#history-search").value = "no match";
  h.get("#history-search").emit("input");
  assert.equal(list.children.length, 0);
  assert.equal(h.get("#history-empty").textContent, "No matching events.");
  h.get("#history-category").value = "all";
  h.get("#history-search").value = "attack()";
  h.get("#history-search").emit("input");
  assert.equal(list.children[0], newest);
  assert.equal(newest.open, true);
});

test("merged events update in place keeping expansion; session changes reset nodes", async () => {
  const h = harness();
  await h.flush();
  const socket = h.sockets[0];
  socket.message(initial());
  const list = h.get("#history-entries");
  const death = list.children[0];
  death.open = true;
  socket.message(update({ history: { sessionId: 1, active: true, firstId: 1, upsert: [
    { ...history().events[1], details: "Updated details" },
    { id: 3, timestamp: 102, category: "dimension", label: "Nether", details: "" }
  ] } }));
  assert.equal(list.children[1], death);
  assert.equal(death.open, true);
  assert.equal(death.children[1].textContent, "Updated details");
  assert.equal(list.children[0].children[1].textContent, "No additional details.");
  socket.message(update({ baseRevision: 7, revision: 8, history: history({ sessionId: 2 }) }));
  assert.equal(h.get("#history-status").textContent, "Current session · 2");
  assert.notEqual(list.children[0], death);
  assert.equal(list.children[0].open, false);
});

test("history stays as previous session on world exit but clears on disconnect and resets on reconnect", async () => {
  const h = harness();
  await h.flush();
  const socket = h.sockets[0];
  socket.message(initial());
  const retained = h.get("#history-entries").children[0];
  retained.open = true;
  socket.message(update(unavailable({ revision: 7, baseRevision: 4 })));
  assert.equal(h.get("#history-status").textContent, "Previous session · 2");
  assert.equal(h.get("#history-entries").children[0], retained);
  assert.equal(retained.open, true);
  assert.equal(h.get("#statistics-status").textContent, "Unavailable");
  socket.emit("close");
  assert.equal(h.get("#history-status").textContent, "No session");
  assert.equal(h.get("#history-entries").children.length, 0);
  assert.equal(h.get("#history-empty").textContent, "No gameplay events.");
  assert.equal(h.get("#statistics-entries").children.every(row => row.children[1].textContent === "0"), true);
  await h.reconnect();
  h.sockets[1].message(initial(snapshot({ history: history({ sessionId: 0, active: false, events: [] }) })));
  assert.equal(h.get("#history-status").textContent, "No session");
  h.sockets[1].message(update());
  assert.equal(h.get("#history-entries").children.length, 0);
});

test("statistics and history unsafe labels use only text and malformed replacements clear live data atomically", async () => {
  const h = harness();
  await h.flush();
  const socket = h.sockets[0];
  socket.message(initial(snapshot({ statistics: statistics([
    counter({ label: "<img onerror=attack>", category: "Combat" })
  ]) })));
  assert.match(h.get("#statistics-entries").textContent, /Combat/);
  assert.match(h.get("#statistics-entries").textContent, /<img onerror=attack>/);
  socket.message(update({ statistics: statistics([counter({ label: "Must not appear" })]),
    history: history({ events: [{ ...history().events[0], id: 0 }] }) }));
  assert.equal(h.state(), undefined);
  assert.equal(h.get("#statistics-status").textContent, "Unavailable");
  assert.doesNotMatch(h.get("#statistics-entries").textContent, /Must not appear/);
  assert.equal(h.get("#history-entries").children.length, 0);
  assert.equal(socket.closed[0][0], 1002);
});

test("tooltips are validated like the Java model", () => {
  const h = harness();
  const valid = item({ tooltip: [
    [{ text: "Sword", color: "#55ffff", format: "bi" }], [],
    [{ text: "When in Main Hand:", color: "#aaaaaa", format: "" }, { text: " 7", color: null, format: "u" }]
  ], foil: true });
  const state = snapshot();
  state.inventory.slots[9] = valid;
  assert.deepEqual(plain(h.apply(undefined, initial(state)).inventory.slots[9]), valid);
  for (const bad of [
    item({ tooltip: null }), item({ tooltip: [null] }), item({ tooltip: Array.from({ length: 65 }, () => []) }),
    item({ tooltip: [Array.from({ length: 33 }, () => ({ text: "x", color: null, format: "" }))] }),
    item({ tooltip: [[{ text: "", color: null, format: "" }]] }),
    item({ tooltip: [[{ text: "x", color: "red", format: "" }]] }),
    item({ tooltip: [[{ text: "x", color: "#FFFFFF", format: "" }]] }),
    item({ tooltip: [[{ text: "x", color: null, format: "x" }]] }),
    item({ tooltip: [[{ text: "x", color: null }]] }),
    item({ icon: "../secret" }), item({ icon: "" }), item({ icon: 7 }), item({ foil: "yes" }),
    { ...empty(), icon: "e0-1" }, { ...empty(), foil: true }, { ...empty(), tooltip: [[]] }
  ]) {
    const value = snapshot();
    value.inventory.slots[9] = bad;
    assert.throws(() => h.apply(undefined, initial(value)), JSON.stringify(bad));
  }
});

test("hovering a slot shows the game's tooltip lines with Minecraft colors and formats", async () => {
  const h = harness();
  await h.flush();
  const sword = item({ name: "Sword", count: 1, maxCount: 1, tooltip: [
    [{ text: "<b>Sword</b>", color: "#55ffff", format: "bi" }], [],
    [{ text: "minecraft:diamond_sword", color: "#555555", format: "" }]
  ] });
  h.sockets[0].message(initial(snapshot({ inventory: { ...inventory(),
    slots: [sword, ...inventory().slots.slice(1)], equipment: { ...inventory().equipment, mainhand: sword } } })));
  const tooltip = h.get("#tooltip");
  const slot = hotbar(h)[0];
  slot.emit("pointerenter", { clientX: 10, clientY: 20 });
  assert.equal(tooltip.hidden, false);
  assert.equal(tooltip.children.length, 3);
  const name = tooltip.children[0].children[0];
  assert.equal(name.textContent, "<b>Sword</b>");
  assert.equal(name.className, "b i");
  assert.equal(name.style.color, "#55ffff");
  assert.equal(name.style.textShadow, "1px 1px 0 rgb(21, 63, 63)");
  assert.equal(tooltip.children[1].children.length, 0);
  assert.equal(tooltip.style.left, "26px");
  h.sockets[0].message(update({ inventory: { slots: [{ index: 0, item: item({ name: "Renamed",
    tooltip: [[{ text: "Renamed", color: null, format: "" }]] }) }], equipment: { mainhand: item({ name: "Renamed",
    tooltip: [[{ text: "Renamed", color: null, format: "" }]] }) } } }));
  assert.equal(tooltip.textContent, "Renamed", "an open tooltip follows item changes");
  slot.emit("pointerleave");
  assert.equal(tooltip.hidden, true);
  hotbar(h)[1].emit("pointerenter", { clientX: 0, clientY: 0 });
  assert.equal(tooltip.hidden, true, "empty slots have no tooltip");
});

test("slots show game-rendered icons, counts and durability bars without a glint", async () => {
  const h = harness();
  await h.flush();
  const socket = h.sockets[0];
  socket.message(initial());
  const stone = slotParts(hotbar(h)[0]);
  assert.equal(stone.icon.src, "/icon/e0-1a2b.png");
  assert.equal(stone.icon.hidden, false);
  assert.equal(stone.count.textContent, "32");
  assert.equal(stone.durability.hidden, true);
  assert.equal(stone.placeholder.hidden, true);
  assert.equal(hotbar(h)[0].className, "slot selected");
  assert.equal(hotbar(h)[0].attributes["aria-label"], "Stone × 32");
  const empty = slotParts(hotbar(h)[1]);
  assert.equal(empty.icon.hidden, true);
  assert.equal(empty.placeholder.hidden, false);
  const tool = item({ name: "Diamond Pickaxe", count: 1, maxCount: 1, damage: 390, maxDamage: 1561,
    remainingDurability: 1171, foil: true, icon: "e3-ff" });
  socket.message(update({ inventory: { slots: [{ index: 1, item: tool }], selectedHotbarSlot: 1,
    equipment: { mainhand: tool, head: tool } } }));
  const pickaxe = slotParts(hotbar(h)[1]);
  assert.equal(pickaxe.count.textContent, "");
  assert.equal(pickaxe.icon.src, "/icon/e3-ff.png");
  assert.equal(hotbar(h)[1].children.some(child => child.className === "glint"), false,
    "enchanted items get no glint overlay");
  assert.equal(pickaxe.durability.hidden, false);
  assert.equal(pickaxe.bar.style.width, "75%");
  assert.equal(pickaxe.bar.style.background, "hsl(90, 100%, 50%)");
  assert.equal(hotbar(h)[0].className, "slot");
  assert.equal(h.get("#held-value").textContent, "Holding Diamond Pickaxe");
  assert.equal(slotParts(equipment(h)[0]).icon.src, "/icon/e3-ff.png");
  const src = pickaxe.icon.src;
  socket.message(update({ baseRevision: 7, revision: 8, health: 3 }));
  assert.equal(pickaxe.icon.src, src, "unchanged icons are not reloaded");
  pickaxe.icon.emit("error");
  assert.equal([...h.timers.values()].some(timer => timer.delay === 1500), true, "a missing icon is retried");
  pickaxe.icon.emit("error");
  assert.equal(pickaxe.icon.hidden, true);
  assert.equal(pickaxe.fallback.hidden, false);
  assert.equal(pickaxe.fallback.textContent, "DP");
});

test("layout engine keeps tiles in the grid without overlaps and settles them upward", () => {
  const h = harness();
  const result = h.run(`(() => {
    const overlapping = (layout) => layout.tiles.filter(t => t.enabled).some((a, i, all) =>
      all.some((b, j) => i !== j && overlaps(a, b)));
    // The original four tiles only, so the expected positions stay readable.
    const fresh = defaultLayout();
    const base = { ...fresh, tiles: fresh.tiles.map(t => ["player", "inventory", "statistics", "history"].includes(t.id)
      ? t : { ...t, enabled: false }) };
    const moved = placeTile(base, "history", { x: 0, y: 0 }, false);
    const resized = placeTile(base, "player", { w: 12, h: 3 }, false);
    const clamped = placeTile(base, "player", { x: 11, y: -5, w: 1, h: 999 }, false);
    const dragging = placeTile(base, "player", { x: 0, y: 30 }, true);
    const hidden = setTileEnabled(base, "inventory", false);
    const shown = setTileEnabled(base, "map", true);
    return { overlapping: [base, moved, resized, clamped, dragging, hidden, shown].map(overlapping),
      moved: moved.tiles.find(t => t.id === "history"), player: moved.tiles.find(t => t.id === "player"),
      resized: resized.tiles.filter(t => t.enabled).map(t => [t.id, t.x, t.y, t.w, t.h]),
      clamped: clamped.tiles.find(t => t.id === "player"),
      dragging: dragging.tiles.find(t => t.id === "player").y,
      dropped: placeTile(base, "player", { x: 0, y: 30 }, false).tiles.find(t => t.id === "player").y,
      hiddenHistoryY: hidden.tiles.find(t => t.id === "history").y,
      shownMap: shown.tiles.find(t => t.id === "map"), rows: layoutRows(base) };
  })()`);
  assert.deepEqual(plain(result.overlapping), [false, false, false, false, false, false, false]);
  assert.deepEqual(plain(result.moved), { id: "history", enabled: true, x: 0, y: 0, w: 8, h: 9 });
  assert.equal(result.player.y, 9, "displaced tiles move below the dropped tile");
  assert.deepEqual(plain(result.resized), [["player", 0, 0, 12, 3], ["inventory", 4, 3, 8, 8],
    ["statistics", 0, 3, 4, 9], ["history", 4, 11, 8, 9]]);
  assert.deepEqual(plain(result.clamped), { id: "player", enabled: true, x: 10, y: 0, w: 2, h: 60 });
  assert.equal(result.dragging, 30, "a dragged tile stays under the pointer");
  assert.equal(result.dropped, 9, "after dropping, the tile settles just below the tiles it passed");
  assert.equal(result.hiddenHistoryY, 0, "disabling a tile lets others move up");
  assert.deepEqual(plain(result.shownMap), { id: "map", enabled: true, x: 0, y: 17, w: 6, h: 6 });
  assert.equal(result.rows, 17);
});

test("imported or stored layouts are validated and completed", () => {
  const h = harness();
  const normalize = value => h.run(`normalizeLayout(${JSON.stringify(value)})`);
  const partial = normalize({ version: 1, tiles: [{ id: "history", enabled: true, x: 0, y: 5, w: 12, h: 2 }] });
  assert.deepEqual(plain(partial.tiles[0]), { id: "history", enabled: true, x: 0, y: 0, w: 12, h: 3 });
  assert.equal(partial.tiles.length, h.run("TILE_IDS.length"));
  assert.equal(partial.tiles.filter(tile => tile.enabled).length, 1, "missing tiles are added disabled");
  for (const bad of [null, [], { version: 3, tiles: [] }, { version: 1 }, { version: 2 },
    { version: 1, tiles: [{ id: "chat", enabled: true, x: 0, y: 0, w: 1, h: 1 }] },
    { version: 1, tiles: [{ id: "player", enabled: 1, x: 0, y: 0, w: 4, h: 4 }] },
    { version: 1, tiles: [{ id: "player", enabled: true, x: 0.5, y: 0, w: 4, h: 4 }] },
    { version: 1, tiles: [{ id: "player", enabled: true, x: 0, y: 0, w: 4, h: 4 },
      { id: "player", enabled: true, x: 4, y: 0, w: 4, h: 4 }] }]) {
    assert.throws(() => normalize(bad), JSON.stringify(bad));
  }
});

test("the saved layout is loaded after the session and applied to tile grid placement", async () => {
  const stored = { version: 1, tiles: [
    { id: "inventory", enabled: true, x: 0, y: 0, w: 12, h: 6 },
    { id: "player", enabled: false, x: 0, y: 6, w: 4, h: 4 }] };
  const requests = [];
  const h = harness(defaultFetch(stored, requests));
  assert.equal(h.get("#tile-player").hidden, false, "defaults render before the saved layout arrives");
  await h.flush();
  assert.deepEqual(requests.map(request => request.url), ["/api/session", "/api/layout"]);
  assert.equal(h.get("#tile-player").hidden, true);
  assert.equal(h.get("#tile-inventory").style.getPropertyValue("--grid-column"), "1 / span 12");
  assert.equal(h.get("#tile-inventory").style.getPropertyValue("--grid-row"), "1 / span 6");
  assert.equal(h.get("#tile-history").hidden, true, "tiles missing from a saved layout start hidden");
  const toggles = h.get("#tile-toggles").children;
  assert.deepEqual(toggles.map(chip => [chip.textContent, chip.attributes["aria-pressed"]]),
    [["Player", "false"], ["Inventory", "true"], ["Statistics", "false"], ["Activity log", "false"],
      ["JourneyMap", "false"], ["Build progress", "false"], ["Movement", "false"], ["Experience", "false"],
      ["Recent pickups", "false"], ["Advancements", "false"], ["Villager trades", "false"], ["Performance", "false"],
      ["AFK", "false"], ["3D render", "false"], ["Personal backpack", "false"], ["Backpacks", "false"],
      ["Backpacks 2", "false"], ["Backpacks 3", "false"], ["Backpacks 4", "false"], ["AE2 crafting", "false"],
      ["Ender Storage", "false"], ["Ender Storage 2", "false"], ["Ender Storage 3", "false"], ["Ender Storage 4", "false"]]);
  await h.runTimers(400);
  const saves = requests.filter(request => request.url === "/api/layout" && request.method === "PUT");
  assert.equal(saves.length, 1, "a version 1 layout is saved back converted");
  assert.equal(JSON.parse(saves[0].body).version, 2);
  h.sockets[0].emit("close");
  await h.reconnect();
  assert.equal(requests.filter(request => request.url === "/api/layout" && !request.method).length, 1, "layout loads once");
});

test("customize mode toggles tiles, saves to the config file, resets, exports and imports", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  assert.equal(h.get("#edit-toolbar").hidden, true);
  h.get("#edit-toggle").emit("click");
  assert.equal(h.get("#edit-toolbar").hidden, false);
  assert.equal(h.get("#grid").className, "grid editing");
  assert.equal(h.get("#edit-toggle").attributes["aria-pressed"], "true");
  assert.equal(h.get("#tile-toggles").hidden, true, "the tile chips are in the closed Tiles dropdown");
  h.get("#tiles-menu-button").emit("click");
  assert.equal(h.get("#tile-toggles").hidden, false);
  assert.equal(h.get("#tiles-menu-button").attributes["aria-expanded"], "true");
  h.get("#tile-toggles").children[4].emit("click");
  assert.equal(h.get("#tile-map").hidden, false);
  assert.equal(h.get("#tile-toggles").hidden, false, "it stays open to flip several tiles");
  h.get("#toggles-menu-button").emit("click");
  assert.equal(h.get("#tile-toggles").hidden, true, "opening Toggles closes Tiles");
  assert.equal(h.get("#rule-toggles").hidden, false);
  assert.equal(h.get("#rule-toggles").children[0].textContent, "No toggles yet. Make them in Rules… → Toggles.");
  h.events.pointerdown({ target: h.get("#grid") });
  assert.equal(h.get("#rule-toggles").hidden, true, "a click elsewhere closes it");
  assert.equal(h.get("#toggles-menu-button").attributes["aria-expanded"], "false");
  assert.equal(h.get("#layout-status").textContent, "Saving…");
  h.get("#tile-toggles").children[0].emit("click");
  await h.runTimers(400);
  const saves = requests.filter(request => request.method === "PUT");
  assert.equal(saves.length, 1, "rapid changes are saved once");
  const saved = JSON.parse(saves[0].body);
  assert.equal(saved.tiles.find(tile => tile.id === "map").enabled, true);
  assert.equal(saved.tiles.find(tile => tile.id === "player").enabled, false);
  assert.equal(saves[0].headers["Content-Type"], "application/json");
  assert.equal(h.get("#layout-status").textContent, "Saved to config/minepanel/layout.json");

  h.get("#layout-export").emit("click");
  assert.equal(h.downloads.length, 1);
  assert.deepEqual(JSON.parse(h.downloads[0].parts[0]), saved);

  h.confirms.answer = false;
  h.get("#layout-reset").emit("click");
  assert.match(h.confirms.asked[0], /^Reset the “Default” profile/);
  assert.equal(h.get("#tile-player").hidden, true, "cancelling the question keeps the layout");
  h.confirms.answer = true;
  h.get("#layout-reset").emit("click");
  assert.equal(h.get("#tile-player").hidden, false);
  assert.equal(h.get("#tile-map").hidden, true);

  const file = h.get("#layout-file");
  file.files = [{ text: async () => JSON.stringify({ version: 1, tiles: [
    { id: "statistics", enabled: true, x: 2, y: 0, w: 10, h: 5 }] }) }];
  file.emit("change");
  await h.flush();
  assert.equal(h.get("#tile-statistics").style.getPropertyValue("--grid-column"), "3 / span 10");
  assert.equal(h.get("#tile-player").hidden, true);
  file.files = [{ text: async () => "{\"version\":9}" }];
  file.emit("change");
  await h.flush();
  assert.equal(h.get("#layout-status").textContent, "That file is not a MinePanel layout (Invalid layout)");
  assert.equal(h.get("#layout-status").className, "save-status error");
  assert.equal(h.get("#tile-statistics").style.getPropertyValue("--grid-column"), "3 / span 10",
    "a rejected import leaves the layout unchanged");

  h.get("#edit-done").emit("click");
  assert.equal(h.get("#edit-toolbar").hidden, true);
  assert.equal(h.get("#grid").className, "grid");
});

test("failed layout saves are reported", async () => {
  const h = harness(async (url, options = {}) => options.method === "PUT" ? { ok: false }
    : url === "/api/layout" ? { ok: true, json: async () => ({ layout: null }) }
      : { ok: true, json: async () => ({ websocketPort: 8765 }) });
  await h.flush();
  h.get("#layout-reset").emit("click");
  await h.runTimers(400);
  assert.equal(h.get("#layout-status").textContent, "Not saved");
  assert.equal(h.get("#layout-status").className, "save-status error");
});

test("the update rate is a global layout setting saved for the game to pick up", async () => {
  const requests = [];
  const stored = { ...plain(harness().run("defaultLayout()")), updates: { intervalMillis: 100 } };
  const h = harness(defaultFetch(stored, requests));
  await h.flush();
  const select = h.get("#update-rate");
  assert.deepEqual(select.children.map(option => option.textContent),
    ["20× per second", "10× per second", "4× per second", "2× per second", "1× per second"]);
  assert.equal(select.value, "100", "the stored rate is shown");

  select.value = "50";
  select.emit("change");
  await h.runTimers(400);
  const saved = JSON.parse(requests.filter(request => request.method === "PUT").at(-1).body);
  assert.deepEqual(saved.updates, { intervalMillis: 50 });

  const normalize = value => h.run(`normalizeLayout(${JSON.stringify(value)})`);
  assert.deepEqual(plain(normalize({ version: 1, tiles: [] }).updates), { intervalMillis: 250 }, "defaults to 4/s");
  for (const bad of [{ intervalMillis: 16 }, { intervalMillis: "50" }, []]) {
    assert.throws(() => normalize({ version: 1, tiles: [], updates: bad }), JSON.stringify(bad));
  }
});

test("tiles move and resize by dragging only in customize mode, snapping to grid cells", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  const grid = h.get("#grid");
  grid.rect = { left: 0, top: 0, width: 1218, height: 2000 };
  const player = h.get("#tile-player");
  player.rect = { left: 14, top: 12, width: 390, height: 190 };
  const head = h.get("#head-player");
  const layout = () => plain(h.run("layout")).tiles.find(tile => tile.id === "player");
  head.emit("pointerdown", { button: 0, clientX: 20, clientY: 20, pointerId: 1 });
  head.emit("pointermove", { clientX: 520, clientY: 220 });
  assert.deepEqual(layout(), { id: "player", enabled: true, x: 0, y: 0, w: 4, h: 4 }, "no dragging outside customize mode");

  h.get("#edit-toggle").emit("click");
  head.emit("pointerdown", { button: 0, clientX: 20, clientY: 20, pointerId: 1 });
  assert.equal(player.className, "dragging");
  head.emit("pointermove", { clientX: 520, clientY: 220 });
  assert.deepEqual(layout(), { id: "player", enabled: true, x: 5, y: 4, w: 4, h: 4 });
  head.emit("pointerup");
  assert.equal(player.className, "");
  const dropped = plain(h.run("layout")).tiles;
  assert.equal(dropped.find(tile => tile.id === "player").y, 0, "dropped tiles settle upward");
  assert.equal(dropped.find(tile => tile.id === "player").x, 5);

  const handle = player.children.at(-1);
  assert.equal(handle.className, "resize-handle");
  player.rect = { left: 514, top: 12, width: 390, height: 190 };
  handle.emit("pointerdown", { button: 0, clientX: 900, clientY: 200, pointerId: 2 });
  handle.emit("pointermove", { clientX: 1100, clientY: 300 });
  handle.emit("pointerup");
  const resized = plain(h.run("layout")).tiles.find(tile => tile.id === "player");
  assert.deepEqual([resized.w, resized.h], [6, 6]);
  await h.runTimers(400);
  assert.equal(requests.filter(request => request.method === "PUT").length, 1);
});

test("inventory arrangement shows only whole rows that fit, preferring rows, then slot size, then equipment", () => {
  const h = harness();
  const arrange = (width, height, armor) => plain(h.run(`inventoryArrangement(${width}, ${height}, ${armor})`));
  assert.deepEqual(arrange(500, 300, true), { wide: false, slot: 52,
    rows: ["hotbar", "main3", "main2", "main1", "equipment"], height: 272 });
  assert.deepEqual(arrange(700, 250, true), { wide: true, slot: 52, rows: ["hotbar", "main3", "main2", "main1"],
    height: 217 }, "with room for an armor column, armor sits beside the storage rows");
  assert.deepEqual(arrange(700, 250, false), { wide: true, slot: 52, rows: ["hotbar", "main3", "main2", "main1"],
    height: 217 }, "with armor hidden, the offhand, ender chest and head column still sits beside the rows");
  assert.deepEqual(arrange(500, 110, true), { wide: false, slot: 52, rows: ["hotbar", "main3"], height: 107 },
    "too short for everything: keep full-size slots and add only rows that fully fit");
  assert.deepEqual(arrange(500, 60, true).rows, ["hotbar"]);
  assert.deepEqual(arrange(200, 300, false), { wide: false, slot: 19,
    rows: ["hotbar", "main3", "main2", "main1", "equipment"], height: 107 },
    "narrow tiles shrink slots instead of dropping rows");
  for (const width of [60, 150, 333, 480, 900]) {
    for (const height of [20, 45, 100, 170, 260, 500]) {
      for (const armor of [true, false]) {
        const result = arrange(width, height, armor);
        const columns = !result.wide ? 9 : armor ? 11 : 10;
        assert.ok(result.height <= height, `fits height ${width}x${height}`);
        assert.ok(columns * result.slot + (columns - 1) * 3 + (columns - 9) * 9 <= width, `fits width ${width}x${height}`);
        assert.equal(result.rows[0], "hotbar", "the hotbar is always the first row kept");
      }
    }
  }
});

test("inventory grid places rows and armor, toggles armor and drops rows as the tile shrinks", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  h.sockets[0].message(initial());
  const body = h.get("#inventory-body");
  const grid = h.get("#inventory-grid");
  const resize = rect => { body.rect = rect; h.events.resize(); };
  resize({ left: 0, top: 0, width: 524, height: 340 });
  assert.equal(grid.style.getPropertyValue("--slot"), "52px");
  assert.equal(grid.style.gridTemplateColumns, "repeat(9, var(--slot))");
  assert.deepEqual([hotbar(h)[0].style.gridRow, main(h)[0].style.gridRow, main(h)[26].style.gridRow,
    equipment(h)[4].style.gridRow, equipment(h)[4].style.gridColumn], ["5", "2", "4", "1", "5"]);
  assert.deepEqual(extras(h).map(slot => [slot.style.gridRow, slot.style.gridColumn]), [["1", "9"], ["1", "6"]],
    "the ender chest follows the offhand and the head ends the equipment row");
  assert.deepEqual(spares(h).map(slot => slot.hidden ? null : slot.style.gridColumn), ["7", "8", null, null, null, null],
    "spare slots fill the equipment row between the ender chest and the head");
  assert.equal(h.get("#held-value").hidden, false);

  resize({ left: 0, top: 0, width: 728, height: 280 });
  assert.equal(grid.style.gridTemplateColumns, "var(--slot) 6px repeat(9, var(--slot)) 6px var(--slot)");
  assert.deepEqual(equipment(h).map(slot => [slot.style.gridRow, slot.style.gridColumn]),
    [["1", "1"], ["2", "1"], ["3", "1"], ["4", "1"], ["4", "13"]], "armor column beside rows, offhand by the hotbar");
  assert.deepEqual(extras(h).map(slot => [slot.style.gridRow, slot.style.gridColumn]), [["1", "13"], ["3", "13"]],
    "the head tops the offhand column with the ender chest above the offhand");
  assert.deepEqual(spares(h).map(slot => slot.hidden ? null : [slot.style.gridRow, slot.style.gridColumn]),
    [["2", "13"], null, null, null, null, null], "a spare slot fills the side column between head and ender chest");
  assert.equal(hotbar(h)[0].style.gridColumn, "3");

  h.get("#armor-toggle").emit("click");
  assert.equal(h.get("#armor-toggle").attributes["aria-pressed"], "false");
  assert.deepEqual(equipment(h).map(slot => slot.hidden), [true, true, true, true, false], "only armor hides");
  assert.equal(grid.style.gridTemplateColumns, "repeat(9, var(--slot)) 6px var(--slot)");
  assert.deepEqual([equipment(h)[4], ...extras(h)].map(slot => [slot.style.gridRow, slot.style.gridColumn]),
    [["4", "11"], ["1", "11"], ["3", "11"]], "the offhand, head and ender chest stay beside the rows");
  assert.equal(hotbar(h)[0].style.gridColumn, "1");
  await h.runTimers(400);
  assert.equal(JSON.parse(requests.filter(request => request.method === "PUT").at(-1).body).settings.inventory.showArmor,
    false, "the armor choice is saved with the layout");

  resize({ left: 0, top: 0, width: 524, height: 100 });
  assert.equal(main(h).every(slot => slot.hidden), true);
  assert.equal(hotbar(h).every(slot => !slot.hidden && slot.style.gridRow === "1"), true);
  assert.equal(grid.style.getPropertyValue("--slot"), "52px");
  assert.equal(h.get("#held-value").hidden, false, "spare height shows the held item");
  resize({ left: 0, top: 0, width: 524, height: 80 });
  assert.equal(h.get("#held-value").hidden, true, "the held-item line gives way before slots shrink");
  assert.equal(grid.style.getPropertyValue("--slot"), "52px");
  resize({ left: 0, top: 0, width: 524, height: 128 });
  assert.deepEqual(main(h).map(slot => slot.hidden), [...Array(18).fill(true), ...Array(9).fill(false)],
    "the main row next to the hotbar appears first");
});

test("inventory sizes slots from the layout box, not a rect a tile animation has scaled", async () => {
  const h = harness(defaultFetch(null, []));
  await h.flush();
  h.sockets[0].message(initial());
  const body = h.get("#inventory-body");
  const grid = h.get("#inventory-grid");
  // Mid-animation the tile is still scaled to its old, wider size; the layout box is already the new one.
  body.rect = { left: 0, top: 0, width: 728, height: 280 };
  body.layoutSize = { width: 436, height: 280 };
  h.events.resize();
  assert.equal(grid.style.gridTemplateColumns, "repeat(9, var(--slot))");
  assert.equal(grid.style.getPropertyValue("--slot"), "42px", "nine columns across the 408px content box");
});

test("the player head opens a lookup menu with groups, links and a page picker, contacting nothing until clicked", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  h.sockets[0].message(initial());
  await h.flush();
  const head = extras(h)[0];
  const menu = h.get("#player-menu");
  const dialog = h.get("#player-link-dialog");
  assert.equal(menu.hidden, true);
  assert.equal(head.className, "slot clickable", "the head is framed like any other slot");
  assert.equal(extras(h)[1].className, "slot clickable", "and so is the ender chest");

  head.emit("click");
  assert.equal(menu.hidden, false);
  const [header, ...groups] = menu.children;
  assert.match(header.textContent, /^Steve8667ba71-b85a-4004-af54-457a9734eed7Copy nameCopy UUID$/);
  assert.deepEqual(groups.map(row => row.dataset.group),
    ["profile", "renders", "hypixel", "pvp", "data", "search"], "no server suggestions in singleplayer");
  assert.ok(groups.every(row => row.children[1].textContent.length > 0), "every group says what it holds");

  groups[0].emit("click");
  const nameMc = menu.children.find(row => row.dataset.site === "NameMC");
  assert.equal(menu.children[0].className, "player-menu-item player-menu-back");
  assert.deepEqual([nameMc.tagName, nameMc.href, nameMc.target, nameMc.rel],
    ["a", "https://namemc.com/profile/Steve", "_blank", "noopener noreferrer"]);
  assert.match(nameMc.textContent, /^NameMCnamemc\.comName history/, "each site shows its domain and what it does");
  menu.children[0].emit("click");
  assert.equal(menu.children.length, 7, "Back returns to the groups");

  menu.children.find(row => row.dataset.group === "renders").emit("click");
  const face = menu.children.find(row => row.dataset.site === "2D face");
  assert.deepEqual([face.tagName, face.href], ["a", "https://mc-heads.net/avatar/8667ba71b85a4004af54457a9734eed7"],
    "each MC Heads render is its own row, using the undashed UUID");
  assert.equal(menu.children.length, 12, "Back plus every MC Heads render");
  menu.children[0].emit("click");

  menu.children.find(row => row.dataset.group === "data").emit("click");
  const mojang = menu.children.find(row => row.dataset.site === "Mojang API");
  assert.equal(mojang.tagName, "button", "sites with several pages open the picker instead of a link");
  mojang.emit("click");
  assert.equal(dialog.hidden, false);
  assert.equal(h.get("#player-link-title").textContent, "Mojang API");
  const pages = h.get("#player-link-pages").children;
  assert.deepEqual(pages.map(page => page.dataset.page), ["Name → UUID", "Profile and skin"]);
  assert.deepEqual([pages[0].children[1].href, pages[0].children[1].rel],
    ["https://api.mojang.com/users/profiles/minecraft/Steve", "noopener noreferrer"]);
  assert.ok(pages.every(page => page.children[0].children[1].textContent.length > 0), "every page is described");

  h.events.keyup({ key: "Escape" });
  assert.deepEqual([dialog.hidden, menu.hidden], [true, false], "Escape closes the picker first");
  h.events.keyup({ key: "Escape" });
  assert.equal(menu.hidden, true, "then the menu");
  head.emit("click");
  head.emit("click");
  assert.equal(menu.hidden, true, "clicking the head again closes it");
  head.emit("click");
  h.events.pointerdown({ target: h.get("#inventory-grid") });
  assert.equal(menu.hidden, true, "clicking elsewhere closes it");
  assert.ok(requests.every(request => request.url.startsWith("/")), "no lookup site was contacted");

  h.run(`renderPlayerMenu({ name: "Alex", uuid: "0f2a4c1e-9b3d-3c5e-8f7a-1b2c3d4e5f60" }); undefined`);
  assert.match(menu.children[0].textContent, /Offline-mode account/);
  h.run(`playerMenuGroup = "renders"; renderPlayerMenu({ name: "Alex", uuid: "0f2a4c1e-9b3d-3c5e-8f7a-1b2c3d4e5f60" }); undefined`);
  const offlineFace = menu.children.find(row => row.dataset.site === "2D face");
  assert.deepEqual([offlineFace.tagName, offlineFace.attributes["aria-disabled"]], ["span", "true"],
    "UUID-only sites are greyed out for offline accounts");
  h.run(`playerMenuGroup = "profile"; renderPlayerMenu({ name: "Alex", uuid: "0f2a4c1e-9b3d-3c5e-8f7a-1b2c3d4e5f60" }); undefined`);
  assert.equal(menu.children.find(row => row.dataset.site === "Minecraft-Statistic").href,
    "https://minecraft-statistic.net/en/player/Alex.html", "name lookups still work");
  h.run(`openPlayerPages(PLAYER_LINK_GROUPS.find(group => group.id === "data").sites[0], { name: "Alex", uuid: "0f2a4c1e-9b3d-3c5e-8f7a-1b2c3d4e5f60" })`);
  assert.deepEqual(h.get("#player-link-pages").children.map(page => page.className), ["player-page", "player-page disabled"],
    "in the picker, only the pages that need a UUID are greyed out");

  assert.equal(h.run(`playerLinkUrl("https://x.test/{name}/{uuid}/{uuidDashed}", { name: "a b&c", uuid: "8667ba71-b85a-4004-af54-457a9734eed7" })`),
    "https://x.test/a%20b%26c/8667ba71b85a4004af54457a9734eed7/8667ba71-b85a-4004-af54-457a9734eed7");
  assert.deepEqual(plain(h.run(`suggestedPlayerLinks({ kind: "server", name: "MC.Hypixel.net:25565" }).map(site => site.name)`)),
    ["Plancke", "25Karma", "Sk1er", "SkyCrypt"]);
  assert.deepEqual(plain(h.run(`suggestedPlayerLinks({ kind: "server", name: "not2b2t.org" })`)), [],
    "only the server's own domain and its subdomains match");
  h.run(`currentPlayerState = { ...currentPlayerState, world: { ...currentPlayerState.world, kind: "server", name: "2b2t.org" } }`);
  head.emit("click");
  assert.deepEqual(menu.children.slice(1, 4).map(row => row.textContent.split("2b2tiers")[0]),
    ["Suggested for this server", "2B2Tiers", "All sites"], "sites for the current server come first");
});

test("player tile shows saturation and hunger above health, food, and status effects with timers and beacon markers", async () => {
  const h = harness();
  await h.flush();
  const now = Date.now();
  h.sockets[0].message(initial(snapshot({ saturation: 5, food: 17, effects: [
    { id: "minecraft:haste", name: "Haste", amplifier: 1, endsAt: now + 12_400, beacon: true },
    { id: "minecraft:night_vision", name: "Night Vision", amplifier: 0, endsAt: null, beacon: false },
    { id: "minecraft:speed", name: "Speed", amplifier: 0, endsAt: now + 3_725_000, beacon: false }
  ] })));
  assert.equal(h.get("#saturation-fill").style.width, "25%");
  assert.equal(h.get("#food-fill").style.width, "85%");
  assert.equal(h.get("#food-value").textContent, "17/5");
  const effects = h.get("#effects").children;
  assert.equal(effects.length, 3);
  const [icon, level, source, timer] = effects[0].children;
  assert.equal(icon.src, "/effect/minecraft/haste.png");
  assert.equal(level.textContent, "II");
  assert.equal(source.hidden, false);
  assert.equal(effects[0].className, "effect beacon");
  assert.equal(timer.textContent, "", "an active beacon effect hides its countdown");
  assert.equal(timer.hidden, true);
  assert.equal(effects[0].attributes.title, "Haste II · from a beacon");
  assert.equal(effects[1].children[3].textContent, "∞");
  assert.equal(effects[1].children[2].hidden, true);
  assert.equal(effects[2].children[3].textContent, "1:02:05");
  h.run(`tickEffects(${now + 10_000})`);
  assert.equal(effects[2].children[3].textContent, "1:01:55", "timers count down locally");
  h.run(`tickEffects(${now + 20_000})`);
  assert.equal(effects[2].children[3].textContent, "1:01:45");
  h.sockets[0].message(update({ effects: [{ id: "minecraft:haste", name: "Haste", amplifier: 1,
    endsAt: now + 30_000, beacon: false }] }));
  assert.equal(h.get("#effects").children[0], effects[0], "a refreshed effect keeps its element");
  assert.equal(timer.hidden, false, "the countdown returns once the beacon stops reaching the player");
  assert.equal(effects[0].className, "effect");
  assert.match(effects[0].attributes.title, /^Haste II · 0:\d\d$/);
  assert.equal(h.get("#effects").children.length, 1);
  h.sockets[0].message(update(unavailable({ revision: 8, baseRevision: 7 })));
  assert.equal(h.get("#effects").children.length, 0);
  assert.equal(h.get("#saturation-fill").style.width, "0%");
  assert.equal(h.get("#food-fill").style.width, "0%");
  assert.equal(h.get("#food-value").textContent, "—");
});

test("the JourneyMap tile embeds the local web map when it answers and retries while it is offline", async () => {
  let mapOnline = false;
  const requests = [];
  const h = harness(async (url, options = {}) => {
    requests.push({ url, ...options });
    if (url.startsWith("http://")) {
      if (!mapOnline) throw new TypeError("Failed to fetch");
      return { ok: true };
    }
    return defaultFetch(null)(url, options);
  });
  await h.flush();
  assert.equal(requests.some(request => request.url.startsWith("http://")), false, "a hidden map tile is not probed");
  h.get("#tile-toggles").children[4].emit("click");
  await h.flush();
  assert.equal(h.get("#tile-map").hidden, false);
  assert.equal(h.get("#map-frame").hidden, true);
  assert.equal(h.get("#map-offline").hidden, false);
  assert.match(h.get("#map-offline-text").textContent, /reachable at http:\/\/127\.0\.0\.1:8080\//);
  assert.equal(h.get("#map-status").textContent, "Offline");
  assert.equal(h.get("#map-open").href, "http://127.0.0.1:8080/");
  mapOnline = true;
  await h.runTimers(10_000);
  assert.equal(h.get("#map-frame").src, "http://127.0.0.1:8080/");
  assert.equal(h.get("#map-frame").hidden, false);
  assert.equal(h.get("#map-offline").hidden, true);
  assert.equal(h.get("#map-status").textContent, "Live");
  assert.equal([...h.timers.values()].some(timer => timer.delay === 30_000), true, "an online map is rechecked");

  h.get("#map-settings").emit("click");
  assert.equal(h.get("#map-address").hidden, false);
  assert.equal(h.get("#map-url").value, "http://127.0.0.1:8080/");
  h.get("#map-url").value = "https://example.com/";
  h.get("#map-address").emit("submit");
  assert.match(h.get("#map-url-error").textContent, /127\.0\.0\.1/);
  h.get("#map-url").value = "http://localhost:8181/";
  h.get("#map-address").emit("submit");
  await h.flush();
  assert.equal(h.get("#map-address").hidden, true);
  assert.equal(h.get("#map-frame").src, "http://localhost:8181/");
  assert.equal(plain(h.run("layout.settings.map")).url, "http://localhost:8181/");

  h.get("#tile-toggles").children[4].emit("click");
  assert.equal([...h.timers.values()].some(timer => timer.delay === 30_000 || timer.delay === 10_000), false,
    "hiding the map stops probing");
});

// ------------------------------------------------------------------------------------- World features

const now = () => Date.now();
const shulker = (overrides = {}) => item({ itemId: "minecraft:shulker_box", name: "Shulker Box", count: 1, maxCount: 1,
  icon: "e0-5b", contents: [item({ name: "Diamond", itemId: "minecraft:diamond" }), ...Array.from({ length: 26 }, empty)],
  ...overrides });
const crossing = (overrides = {}) => ({ id: 3, at: 1000, fromDimension: "minecraft:overworld",
  from: { x: 803, y: 64, z: -1605 }, toDimension: "minecraft:the_nether", to: { x: 99, y: 70, z: -200 },
  target: { x: 100, y: 64, z: -201 }, ...overrides });
const inNether = (overrides = {}) => snapshot({ dimension: "minecraft:the_nether", position: { x: 100, y: 70, z: -191 },
  ...overrides });
const villager = (overrides = {}) => ({ uuid: "123e4567-e89b-12d3-a456-426614174000", profession: "minecraft:librarian",
  professionName: "Librarian", level: 3, name: null, dimension: "minecraft:overworld", x: 1, y: 80, z: 23,
  seenAt: 100, tradedAt: 100, trades: [{ costA: item({ name: "Emerald", itemId: "minecraft:emerald", count: 17 }),
    costB: item({ name: "Book", itemId: "minecraft:book", count: 1 }),
    result: item({ name: "Enchanted Book", itemId: "minecraft:enchanted_book", count: 1, maxCount: 1,
      enchantments: [{ id: "minecraft:mending", name: "Mending", level: 1 }] }), uses: 0, maxUses: 12 }],
  ...overrides });

test("navigation, portal and experience maths match the game", () => {
  const h = harness();
  const result = h.run(`({
    south: bearingTo({ x: 0, z: 0 }, { x: 0, z: 10 }), west: bearingTo({ x: 0, z: 0 }, { x: -10, z: 0 }),
    north: bearingTo({ x: 0, z: 0 }, { x: 0, z: -10 }), east: bearingTo({ x: 0, z: 0 }, { x: 10, z: 0 }),
    right: relativeBearing(0, 90), behind: relativeBearing(270, 90), left: relativeBearing(10, 280),
    points: [0, 45, 90, 180, 225, 315].map(compassPoint),
    directions: axisDirections({ x: 97, z: -207 }, { x: 100, z: -201 }),
    close: obsidianCheck({ crossing: { at: 1, target: { x: 100, y: 64, z: -201 } }, obsidian: [{ at: 2, x: 103, y: 70, z: -199 }] }),
    far: obsidianCheck({ crossing: { at: 1, target: { x: 100, y: 64, z: -201 } }, obsidian: [{ at: 2, x: 97, y: 70, z: -207 }] }),
    stale: obsidianCheck({ crossing: { at: 5, target: { x: 0, y: 0, z: 0 } }, obsidian: [{ at: 2, x: 0, y: 0, z: 0 }] }),
    levels: [0, 15, 16, 30, 31, 100].map(xpAtLevel), costs: [0, 15, 30].map(xpForNextLevel),
    rate: xpPerHour({ gained: { 60: 50 } }, 60), eta: secondsToGain(100, 3600), idle: secondsToGain(5, 0),
    hundred: [nextHundred(5), nextHundred(100), nextHundred(250)]
  })`);
  assert.deepEqual(plain(result), { south: 0, west: 90, north: 180, east: 270, right: 90, behind: 180, left: 270,
    points: ["S", "SW", "W", "N", "NE", "SE"], directions: "3 E and 6 S",
    close: { block: { at: 2, x: 103, y: 70, z: -199 }, distance: Math.hypot(3, 2), ok: true, move: "3 W and 2 N" },
    far: { block: { at: 2, x: 97, y: 70, z: -207 }, distance: Math.hypot(3, 6), ok: false, move: "3 E and 6 S" },
    stale: null, levels: [0, 315, 352, 1395, 1507, 30970], costs: [7, 37, 112], rate: 3000, eta: 100, idle: null,
    hundred: [100, 200, 300] });
});

// ------------------------------------------------------------------------------------------------ Rules v2

/** The example layout from docs/RULES_V2.md. */
const docLayout = () => ({ version: 2, tiles: [], profiles: [{ id: "nether", name: "Nether", tiles: [] }],
  pinned: [{ source: "inventory", slot: 9, x: 10, y: 20 }, { source: "accessory", slot: 0, x: 30, y: 20 }],
  animation: { durationMs: 300, easing: "ease-out" },
  folders: [{ id: "combat", name: "Combat", enabled: true, collapsed: false }],
  places: [{ id: "home", name: "Home", world: "Test World", dimension: "minecraft:overworld", x: 120, y: 64, z: -340 }],
  toggles: [{ id: "afk", name: "AFK", on: false }],
  rules: [{ id: "xp-gain", name: "XP while gaining", enabled: true, folder: null,
    when: [{ type: "xpGained", compare: ">=", value: 1, window: 10 },
      { join: "and", not: true, type: "inCombat", within: 5 },
      { join: "or", type: "toggle", toggle: "afk" }],
    then: [{ do: "show", panel: "xp" }, { do: "set", panel: "xp", setting: "window", value: 10 }],
    else: [], timing: { delayMs: 0, lingerMs: 2000 }, animation: null }] });

/** The pure rules and layout functions, from a fresh dashboard context. */
function rulesApi() {
  return harness().run(`({ normalizeLayout, migrateLayoutV1, normalizeLayoutV1, createRuleEngine, effectiveView,
    evaluateCondition, ruleBlocks, defaultLayout, removeProfile, ruleSegments, moveRuleInList, moveSegment, fileRule,
    dropRule, dropFolder, newRuleIndex, RULE_TEMPLATES, ruleFromTemplate, shareRules, importShare, importRuleSet, exportRuleSet })`);
}

const ruleLayout = (R, rules, extra = {}) => R.normalizeLayout({ version: 2, tiles: [], ...extra, rules });
const rule = (id, when, then = [], more = {}) => ({ id, name: id, enabled: true, when, then, ...more });
const ruleEnv = (player = snapshot(), more = {}) => ({ player, width: 1280, clock: { minutes: 600, weekday: 1 }, ...more });
const toggleRow = (id, join) => join ? { join, type: "toggle", toggle: id } : { type: "toggle", toggle: id };
const toggleList = on => ["a", "b", "c", "d"].map(id => ({ id, name: id.toUpperCase(), on: on.includes(id) }));

test("rules v2: the documented layout round-trips and missing parts get defaults", () => {
  const R = rulesApi();
  const layout = plain(R.normalizeLayout(docLayout()));
  for (const key of ["rules", "folders", "places", "toggles", "animation", "pinned"]) {
    assert.deepEqual(layout[key], docLayout()[key], key);
  }
  assert.equal(layout.profiles[0].tiles.length, R.defaultLayout().tiles.length);
  assert.equal(layout.profiles[0].settings.xp.window, 60, "profile settings are completed with defaults");
  assert.deepEqual(plain(R.normalizeLayout(layout)), layout, "normalizing is idempotent");
  assert.deepEqual(plain(R.normalizeLayout(plain(R.defaultLayout()))), plain(R.defaultLayout()));
  const minimal = plain(R.normalizeLayout({ version: 2, tiles: [], rules: [{ id: "r", name: "R", enabled: false,
    when: [{ type: "inGame", join: "or" }, { type: "still" }, { type: "elytra", join: "or", not: false }] }] }));
  assert.deepEqual(minimal.rules[0], { id: "r", name: "R", enabled: false, folder: null,
    when: [{ type: "inGame" }, { type: "still", join: "and" }, { type: "elytra", join: "or" }],
    then: [], else: [], timing: { delayMs: 0, lingerMs: 2000 }, animation: null });
  assert.deepEqual(minimal.animation, { durationMs: 300, easing: "ease-out" });
  assert.deepEqual([minimal.folders, minimal.places, minimal.toggles], [[], [], []]);
  const removed = plain(R.removeProfile(R.normalizeLayout({ ...docLayout(), rules: [{ ...docLayout().rules[0],
    then: [{ do: "profile", profile: "nether" }, { do: "show", panel: "xp" }] }] }), "nether"));
  assert.deepEqual(removed.rules[0].then, [{ do: "show", panel: "xp" }], "removing a profile drops actions switching to it");
});

test("rules v2: invalid layouts are rejected, naming the rule", () => {
  const R = rulesApi();
  const withRule = change => {
    const value = docLayout();
    value.rules[0] = { ...value.rules[0], ...change };
    return value;
  };
  const withCondition = (index, change) => withRule({ when: docLayout().rules[0].when.map((condition, position) =>
    position === index ? { ...condition, ...change } : condition) });
  const then = action => withRule({ then: [action] });
  const named = [
    withCondition(0, { type: "weather2" }), withCondition(0, { compare: "~" }), withCondition(0, { compare: "between" }),
    withCondition(0, { compare: "between", value: 5, value2: 4 }), withCondition(0, { value: "1" }),
    withCondition(0, { window: 0 }), withCondition(0, { window: 3601 }), withCondition(0, { for: 5, within: 5 }),
    withCondition(0, { for: 0 }), withCondition(1, { within: undefined }), withCondition(1, { for: 3 }),
    withCondition(1, { join: "xor" }), withCondition(1, { not: "yes" }), withCondition(2, { toggle: "missing" }),
    withRule({ when: Array(33).fill({ type: "inGame" }) }), withRule({ when: "inGame" }),
    withRule({ then: Array(17).fill({ do: "show", panel: "xp" }) }), withRule({ else: [{ do: "hide", panel: "xp", fill: "xp" }] }),
    then({ do: "set", panel: "xp", setting: "window", value: 45 }), then({ do: "set", panel: "xp", setting: "colour", value: 1 }),
    then({ do: "place", panel: "history", x: 0, y: 0, w: 2, h: 3 }), then({ do: "place", panel: "xp", x: 11, y: 0, w: 2, h: 2 }),
    then({ do: "swap", panel: "xp", with: "xp" }), then({ do: "show", panel: "chat" }),
    then({ do: "profile", profile: "missing" }), then({ do: "notify", text: "x".repeat(129) }),
    then({ do: "notify", text: "" }), then({ do: "explode" }),
    withRule({ timing: { lingerMs: 499 } }), withRule({ timing: { delayMs: -1 } }), withRule({ folder: "missing" }),
    withRule({ animation: { durationMs: 300, easing: "bounce" } }), withRule({ enabled: "yes" }),
    withRule({ when: [{ type: "realTime", from: "24:00", to: "06:00" }] }),
    withRule({ when: [{ type: "realTime", from: "22:00", to: "06:00", days: [1, 1] }] }),
    withRule({ when: [{ type: "nearPlace", place: "home", radius: 5, x2: 1, y2: 1, z2: 1 }] }),
    withRule({ when: [{ type: "nearPlace", place: "away", radius: 5 }] }),
    withRule({ when: [{ type: "nearPlace", x: 0, y: 0, z: 0, radius: 0 }] }),
    withRule({ when: [{ type: "time", values: ["noon"] }] }),
    withRule({ when: [{ type: "time", ticks: { from: 0, to: 24000 } }] }),
    withRule({ when: [{ type: "statRose", stat: "minecraft:stone", compare: ">=", value: 1, window: 10 }] }),
    withRule({ when: [{ type: "holding", item: "Stone" }] }),
    withRule({ when: [{ type: "portalLinking" }] }),
    withRule({ when: [{ type: "ruleActive", rule: "xp-gain" }] })];
  for (const bad of named) {
    assert.throws(() => R.normalizeLayout(bad), /Rule "XP while gaining": /, JSON.stringify(bad.rules[0]).slice(0, 160));
  }
  const many = (count, make) => Array.from({ length: count }, (_, index) => make(index));
  const loop = ["a", "b", "c"].map((id, index, all) =>
    rule(id, [{ type: "ruleActive", rule: all[(index + 1) % 3] }]));
  for (const [bad, message] of [
    [{ ...docLayout(), rules: [docLayout().rules[0], docLayout().rules[0]] }, /same id/],
    [{ ...docLayout(), rules: loop }, /form a loop/],
    [{ ...docLayout(), rules: many(129, index => rule(`r${index}`, [])) }, /Too many rules/],
    [{ ...docLayout(), folders: many(33, index => ({ id: `f${index}`, name: "F", enabled: true, collapsed: false })) }, /folders/],
    [{ ...docLayout(), places: many(65, index => ({ ...docLayout().places[0], id: `p${index}` })) }, /places/],
    [{ ...docLayout(), toggles: many(17, index => ({ id: `t${index}`, name: "T", on: false })) }, /toggles/],
    [{ ...docLayout(), toggles: [docLayout().toggles[0], docLayout().toggles[0]] }, /Duplicate toggles/],
    [{ ...docLayout(), toggles: [{ id: "afk", name: "x".repeat(33), on: false }] }, /Invalid toggle/],
    [{ ...docLayout(), places: [{ ...docLayout().places[0], dimension: "Overworld" }] }, /Invalid place/],
    [{ ...docLayout(), places: [{ ...docLayout().places[0], x: 3e7 + 1 }] }, /Invalid place/],
    [{ ...docLayout(), folders: [{ id: "combat", name: "Combat", enabled: true }] }, /Invalid folder/],
    [{ ...docLayout(), animation: { durationMs: 5001, easing: "ease" } }, /animation/],
    [{ ...docLayout(), version: 3 }, /Invalid layout/]]) {
    assert.throws(() => R.normalizeLayout(bad), message);
  }
});

test("rules v2: the shared validator cases are accepted and rejected as LayoutStore.java does", () => {
  const R = rulesApi();
  const cases = JSON.parse(fs.readFileSync(path.join(__dirname, "../fixtures/layouts-v2.json"), "utf8"));
  assert.ok(cases.valid.length >= 10 && cases.invalid.length >= 90);
  for (const { name, layout } of cases.valid) {
    const normalized = plain(R.normalizeLayout(layout));
    assert.deepEqual(plain(R.normalizeLayout(normalized)), normalized, name);
  }
  for (const { name, layout } of cases.invalid) assert.throws(() => R.normalizeLayout(layout), /./, name);
});

test("rules v2: AND binds tighter than OR, and an empty When never matches", () => {
  const R = rulesApi();
  const when = [toggleRow("a"), toggleRow("b", "and"), toggleRow("c", "or"), toggleRow("d", "and")];
  assert.deepEqual(plain(R.ruleBlocks(when)), [[0, 1], [2, 3]]);
  for (let bits = 0; bits < 16; bits++) {
    const on = ["a", "b", "c", "d"].filter((_, index) => bits & (1 << index));
    const layout = ruleLayout(R, [rule("r", when)], { toggles: toggleList(on) });
    const state = R.createRuleEngine().evaluate(layout, ruleEnv(), 0).states.get("r");
    const [a, b, c, d] = ["a", "b", "c", "d"].map(id => on.includes(id));
    assert.equal(state.matched, a && b || c && d, `toggles on: ${on}`);
    assert.equal(state.active, a && b || c && d);
    assert.deepEqual(plain(state.blocks), [a && b, c && d]);
  }
  const empty = ruleLayout(R, [rule("e", [], [{ do: "show", panel: "xp" }], { else: [{ do: "hide", panel: "xp" }] })]);
  const evaluation = R.createRuleEngine().evaluate(empty, ruleEnv(), 0);
  assert.equal(evaluation.states.get("e").active, false);
  assert.equal(R.effectiveView(empty, evaluation).visible.has("xp"), false, "Else applies to a rule that never matches");
});

test("rules v2: for/within modifiers, not, delay and linger follow the clock", () => {
  const R = rulesApi();
  const run = (when, timing, steps, player = () => snapshot()) => {
    const engine = R.createRuleEngine();
    return steps.map(([at, on]) => {
      const layout = ruleLayout(R, [rule("r", when, [], timing ? { timing } : {})], { toggles: toggleList(on ? ["a"] : []) });
      const state = engine.evaluate(layout, ruleEnv(player()), at).states.get("r");
      return [state.conditions[0].ok, state.active];
    });
  };
  const ok = results => results.map(([value]) => value);
  const active = results => results.map(([, value]) => value);
  assert.deepEqual(ok(run([{ ...toggleRow("a"), for: 30 }], null,
    [[0, true], [29999, true], [30000, true], [31000, false], [32000, true], [61999, true], [62000, true]])),
  [false, false, true, false, false, false, true], "for: continuously true for N s; resets when false");
  assert.deepEqual(ok(run([{ ...toggleRow("a"), within: 5 }], null, [[0, true], [1000, false], [5000, false], [5001, false]])),
    [true, true, true, false], "within: true if true at any point in the last N s");
  assert.deepEqual(ok(run([{ ...toggleRow("a"), for: 10, not: true }], null, [[0, true], [10000, true]])),
    [true, false], "not applies after the modifier");
  assert.deepEqual(active(run([toggleRow("a")], { delayMs: 3000, lingerMs: 2000 },
    [[0, true], [2999, true], [3000, true], [4000, true], [4500, false], [5999, false], [6000, false]])),
  [false, false, true, true, true, true, false], "delay before activating, linger after the last match");
  const offline = run([{ type: "dimension", values: ["nether"], not: true }], null, [[0, true]], () => unavailable());
  assert.deepEqual(offline, [[false, false]], "unknown never counts as true, even with not");
  assert.deepEqual(run([{ type: "inGame", not: true }, toggleRow("a", "and")], null, [[0, true]], () => unavailable()),
    [[true, true]], "meta conditions still evaluate outside a world");
});

test("rules v2: list order wins per property; Else, folders, previews and notifications", () => {
  const R = rulesApi();
  const tiles = plain(R.defaultLayout().tiles);
  const layout = (on, folderEnabled = true) => ruleLayout(R, [
    rule("first", [toggleRow("a")], [{ do: "hide", panel: "movement" },
      { do: "set", panel: "inventory", setting: "showArmor", value: false }]),
    rule("second", [toggleRow("b")], [{ do: "show", panel: "movement" }, { do: "profile", profile: "nether" },
      { do: "notify", text: "Second on", cooldown: 10 }], { else: [{ do: "notify", text: "Second off" },
      { do: "hide", panel: "statistics" }] }),
    rule("needs-third", [{ type: "ruleActive", rule: "third" }], [{ do: "focus", panel: "map" }]),
    rule("third", [toggleRow("c")], [{ do: "place", panel: "xp", x: 0, y: 0, w: 4, h: 4 },
      { do: "swap", panel: "player", with: "history" }], { folder: "f" })
  ], { profiles: [{ id: "nether", name: "Nether", tiles, settings: { inventory: { showArmor: true }, xp: { window: 300 } } }],
    folders: [{ id: "f", name: "F", enabled: folderEnabled, collapsed: false }], toggles: toggleList(on), tiles });
  const engine = R.createRuleEngine();
  const step = (on, at, options = {}) => {
    const value = layout(on, options.folder);
    const evaluation = engine.evaluate(value, ruleEnv(), at, options.force);
    return { evaluation, view: R.effectiveView(value, evaluation) };
  };
  const all = step(["a", "b", "c"], 0);
  assert.equal(all.view.profileId, "nether");
  assert.equal(all.view.visible.has("movement"), false, "the higher rule's Hide beats the lower rule's Show");
  assert.deepEqual(plain(all.view.claims.filter(claim => claim.property === "visible:movement")
    .map(claim => [claim.rule, claim.won])), [["first", true], ["second", false]]);
  assert.equal(all.view.settings.inventory.showArmor, false, "setting claims apply on top of the switched profile");
  assert.equal(all.view.settings.xp.window, 300);
  assert.equal(all.view.focus, "map", "Rule active reads a rule listed below it");
  assert.deepEqual(plain(all.view.rects), { xp: { x: 0, y: 0, w: 4, h: 4 }, player: { swap: "history" },
    history: { swap: "player" } });
  assert.deepEqual(plain(all.evaluation.notifications.map(entry => entry.text)), ["Second on"]);
  assert.deepEqual(plain(all.evaluation.events.map(event => [event.rule, event.active])),
    [["first", true], ["second", true], ["third", true], ["needs-third", true]]);
  assert.deepEqual(plain(all.view.rules), ["first", "second", "needs-third", "third"]);

  const later = step(["a"], 5000);
  assert.equal(later.evaluation.states.get("second").active, false);
  assert.deepEqual(plain(later.evaluation.notifications.map(entry => entry.text)), ["Second off"],
    "Else notifies when the rule turns off");
  assert.equal(later.view.visible.has("statistics"), false, "an inactive rule applies Else");
  assert.equal(later.view.profileId, "default");
  assert.deepEqual(plain(step(["a", "b"], 6000).evaluation.notifications), [], "a notification waits for its cooldown");
  assert.deepEqual(plain(step(["a", "b"], 20000).evaluation.notifications), [], "and fires only when the rule turns on");
  const folderOff = step(["c"], 30000, { folder: false });
  assert.equal(folderOff.evaluation.states.get("third").enabled, false, "a disabled folder disables its rules");
  assert.equal(folderOff.evaluation.states.get("needs-third").active, false);
  const forced = step([], 40000, { force: { first: "on", second: "off" } });
  assert.equal(forced.evaluation.states.get("first").active, true);
  assert.equal(forced.evaluation.states.get("first").forced, "on");
  assert.equal(forced.view.visible.has("movement"), false);
  assert.ok(engine.log().length >= 8 && engine.log().every(event => typeof event.at === "number"));
});

test("rules v2: every condition type reads the snapshot", () => {
  const R = rulesApi();
  const now = 1_000_000;
  const refs = { places: [{ id: "home", name: "Home", world: "Test World", dimension: "minecraft:overworld",
    x: 120, y: 64, z: -340 }], toggles: [{ id: "afk", name: "AFK", on: true }] };
  const evaluate = (condition, player = snapshot(), extra = {}) => {
    const normalized = R.normalizeLayout({ version: 2, tiles: [], ...refs,
      rules: [rule("r", [condition]), rule("on", [])] }).rules[0].when[0];
    const ctx = { player, now, width: 1280, clock: { minutes: 23 * 60, weekday: 6 },
      toggles: new Map([["afk", true]]), places: new Map([["home", refs.places[0]]]), ruleActive: id => id === "on",
      amount: () => null, returnTrip: () => false, ...extra };
    return R.evaluateCondition(normalized, ctx).holds;
  };
  const damaged = item({ itemId: "minecraft:iron_pickaxe", count: 1, maxCount: 1, damage: 95, maxDamage: 100,
    remainingDurability: 5 });
  const withHeld = held => snapshot({ inventory: { ...inventory(), slots: [held, ...inventory().slots.slice(1)],
    equipment: { ...inventory().equipment, mainhand: held } } });
  const effect = (endsAt, amplifier = 1) => snapshot({ effects: [{ id: "minecraft:speed", name: "Speed", amplifier,
    endsAt, beacon: false }] });
  const event = (category, at) => history({ events: [{ id: 9, timestamp: at, category, label: category, details: "" }] });
  const enderStone = { seenAt: 1, slots: [item({ count: 10 }), ...Array.from({ length: 26 }, empty)] };
  const pickups = [{ id: 1, at: now - 5000, source: "Ground", item: item({ itemId: "minecraft:diamond", name: "Diamond" }), count: 3 }];
  const cases = [
    [{ type: "world", values: ["test world"] }, undefined, true],
    [{ type: "world", values: ["singleplayer"] }, undefined, true],
    [{ type: "world", values: ["Other"] }, undefined, false],
    [{ type: "dimension", values: ["overworld"] }, undefined, true],
    [{ type: "dimension", values: ["nether"] }, undefined, false],
    [{ type: "biome", values: ["Plains"] }, undefined, true],
    [{ type: "time", values: ["day"] }, undefined, true],
    [{ type: "time", ticks: { from: 23000, to: 1000 } }, undefined, false],
    [{ type: "time", ticks: { from: 5000, to: 7000 } }, undefined, true],
    [{ type: "weather", values: ["rain", "thunder"] }, undefined, false],
    [{ type: "day", compare: ">=", value: 3 }, undefined, true],
    [{ type: "day", compare: "between", value: 4, value2: 10 }, undefined, false],
    [{ type: "gameMode", values: ["survival"] }, undefined, true],
    [{ type: "nearPlace", place: "home", radius: 3 }, snapshot({ position: { x: 121, y: 64, z: -341 } }), true],
    [{ type: "nearPlace", place: "home", radius: 3 }, snapshot({ position: { x: 121, y: 64, z: -341 },
      world: { ...details().world, name: "Other" } }), false],
    [{ type: "nearPlace", place: "home", radius: 5, flat: true }, snapshot({ position: { x: 120, y: 200, z: -340 } }), true],
    [{ type: "nearPlace", place: "home", radius: 5 }, snapshot({ position: { x: 120, y: 200, z: -340 } }), false],
    [{ type: "nearPlace", x: 0, y: 60, z: -5, x2: 2, y2: 70, z2: 0 }, undefined, true],
    [{ type: "nearPlace", x: 0, y: 60, z: -5, x2: 2, y2: 70, z2: 0, dimension: "minecraft:the_nether" }, undefined, false],
    [{ type: "yLevel", compare: "<", value: 0 }, undefined, false],
    [{ type: "health", compare: "between", value: 15, value2: 18 }, undefined, true],
    [{ type: "food", compare: "=", value: 18 }, undefined, true],
    [{ type: "saturation", compare: ">", value: 6 }, undefined, false],
    [{ type: "absorption", compare: "!=", value: 0 }, undefined, true],
    [{ type: "xpLevel", compare: ">=", value: 5 }, undefined, true],
    [{ type: "effect", values: ["speed"], level: { compare: ">=", value: 2 }, remaining: { compare: ">", value: 30 } },
      effect(now + 60000), true],
    [{ type: "effect", values: ["speed"], remaining: { compare: ">", value: 90 } }, effect(now + 60000), false],
    [{ type: "effect", values: ["speed"], remaining: { compare: ">", value: 90 } }, effect(null), true],
    [{ type: "effect", values: ["speed"], level: { compare: ">=", value: 2 } }, effect(null, 0), false],
    [{ type: "movement", values: ["ground"] }, undefined, true],
    [{ type: "speed", axis: "horizontal", compare: ">", value: 4 }, undefined, true],
    [{ type: "speed", axis: "vertical", compare: "<", value: 0 }, undefined, false],
    [{ type: "still" }, undefined, false],
    [{ type: "still" }, snapshot({ motion: { ...details().motion, speed: 0.05 } }), true],
    [{ type: "afk", compare: ">=", value: 1 }, undefined, null],
    [{ type: "afk", compare: ">=", value: 1 }, snapshot({ motion: { ...details().motion, idleSince: now - 90000 } }), true],
    [{ type: "afk", compare: ">=", value: 2 }, snapshot({ motion: { ...details().motion, idleSince: now - 90000 } }), false],
    [{ type: "holding", item: "minecraft:stone", hand: "main" }, undefined, true],
    [{ type: "holding", item: "minecraft:stone", hand: "off" }, undefined, false],
    [{ type: "hasItem", item: "minecraft:stone", compare: "=", value: 32 }, undefined, true],
    [{ type: "hasItem", item: "minecraft:stone", compare: ">=", value: 42 }, snapshot({ enderChest: enderStone }), false],
    [{ type: "hasItem", item: "minecraft:stone", compare: ">=", value: 42, enderChest: true }, snapshot({ enderChest: enderStone }), true],
    [{ type: "freeSlots", compare: "=", value: 35 }, undefined, true],
    [{ type: "durability", target: "held", compare: "<", value: 10 }, withHeld(damaged), true],
    [{ type: "durability", target: "tool", compare: "<", value: 10 }, withHeld(damaged), true],
    [{ type: "durability", target: "armor", compare: "<", value: 10 }, withHeld(damaged), null],
    [{ type: "elytra" }, undefined, false],
    [{ type: "elytra" }, snapshot({ motion: { ...details().motion, glider: item({ name: "Elytra" }) } }), true],
    [{ type: "xpGained", compare: ">=", value: 12, window: 60 }, undefined, true],
    [{ type: "xpGained", compare: ">=", value: 1, window: 10 }, undefined, false],
    [{ type: "pickedUp", item: "minecraft:diamond", compare: ">=", value: 3, window: 10 }, snapshot({ pickups }), true],
    [{ type: "pickedUp", compare: ">=", value: 1, window: 4 }, snapshot({ pickups }), false],
    [{ type: "pickedUp", item: "minecraft:stone", compare: ">=", value: 1, window: 10 }, snapshot({ pickups }), false],
    [{ type: "statRose", stat: "minecraft:custom/minecraft:jump", compare: ">=", value: 1, window: 10 }, undefined, null],
    [{ type: "advancement", within: 10 }, snapshot({ history: event("advancement", now - 5000) }), true],
    [{ type: "advancement", within: 10 }, snapshot({ history: event("advancement", now - 15000) }), false],
    [{ type: "advancement", advancement: "minecraft:story/mine_stone", within: 10 },
      snapshot({ advancements: { tabs: [], entries: [{ id: "minecraft:story/mine_stone", doneAt: now - 2000 }] } }), true],
    [{ type: "advancement", advancement: "minecraft:story/mine_stone", within: 10 }, undefined, null],
    [{ type: "died", within: 10 }, snapshot({ history: event("death", now - 9000) }), true],
    [{ type: "died", within: 10 }, undefined, false],
    [{ type: "changedDimension", within: 60 }, snapshot({ history: event("dimension", now - 1000) }), true],
    [{ type: "joinedWorld", within: 60 }, undefined, false],
    [{ type: "joinedWorld", within: 60 }, snapshot({ sessionSeconds: 10 }), true],
    [{ type: "inCombat", within: 5 }, snapshot({ history: event("damage", now - 1000) }), true],
    [{ type: "inCombat", within: 5 }, snapshot({ history: event("heal", now - 1000) }), false],
    [{ type: "villagersNearby", radius: 32, compare: ">=", value: 1 }, snapshot({ villagers: [villager()] }), true],
    [{ type: "villagersNearby", radius: 30, compare: ">=", value: 1 }, snapshot({ villagers: [villager()] }), false],
    [{ type: "villagersNearby", radius: 32, compare: ">=", value: 1 }, inNether({ villagers: [villager()] }), false],
    [{ type: "toggle", toggle: "afk" }, undefined, true],
    [{ type: "ruleActive", rule: "on" }, undefined, true],
    [{ type: "width", compare: "<", value: 700 }, undefined, false],
    [{ type: "realTime", from: "22:00", to: "06:00" }, undefined, true],
    [{ type: "realTime", from: "22:00", to: "06:00", days: [1, 2, 3, 4, 5] }, undefined, false],
    [{ type: "realTime", from: "08:00", to: "17:00" }, undefined, false],
    [{ type: "sessionTime", compare: ">=", value: 60 }, undefined, true],
    [{ type: "inGame" }, undefined, true],
    [{ type: "inGame" }, unavailable(), false],
    [{ type: "toggle", toggle: "afk" }, unavailable(), true],
    [{ type: "world", values: ["test world"] }, unavailable(), null]];
  for (const [condition, player, expected] of cases) {
    assert.equal(evaluate(condition, player), expected, JSON.stringify(condition));
  }
  assert.equal(evaluate({ type: "width", compare: "<", value: 700 }, undefined, { width: 500 }), true);
  assert.equal(evaluate({ type: "realTime", from: "22:00", to: "06:00" }, undefined,
    { clock: { minutes: 6 * 60, weekday: 0 } }), false, "the end time is excluded");
});

test("rules v2: sensor conditions read the mod's sensors, and costly ones are unknown until sent", () => {
  const R = rulesApi();
  const evaluate = (condition, sensorOverrides = {}) => {
    const normalized = R.normalizeLayout({ version: 2, tiles: [], rules: [rule("r", [condition])] }).rules[0].when[0];
    const ctx = { player: snapshot({ sensors: sensors(sensorOverrides) }), now: 1000, width: 1280, clock: null,
      toggles: new Map(), places: new Map(), ruleActive: () => false, amount: () => null, returnTrip: () => false };
    return R.evaluateCondition(normalized, ctx).holds;
  };
  const nearby = { radius: 32, entities: [
    { type: "minecraft:zombie", hostile: true, distance: 3 }, { type: "minecraft:creeper", hostile: true, distance: 9.5 },
    { type: "minecraft:player", hostile: false, distance: 12 }, { type: "minecraft:skeleton", hostile: true, distance: 30 }] };
  const cases = [
    [{ type: "moonPhase", values: ["full"] }, {}, true],
    [{ type: "moonPhase", values: ["new"] }, { moonPhase: 4 }, true],
    [{ type: "moonPhase", values: ["new"] }, { moonPhase: 5 }, false],
    [{ type: "light", source: "block", compare: "<", value: 8 }, {}, null],
    [{ type: "light", source: "block", compare: "<", value: 8 }, { light: { block: 7, sky: 15, combined: 15 } }, true],
    [{ type: "light", source: "combined", compare: "<", value: 8 }, { light: { block: 7, sky: 15, combined: 15 } }, false],
    [{ type: "spawnDistance", compare: "<", value: 200 }, {}, true],
    [{ type: "spawnDistance", compare: "<", value: 200 }, { spawnDistance: null }, null],
    [{ type: "lookingAt", target: "block", distance: 5 }, {}, null],
    [{ type: "lookingAt", target: "block", distance: 5 }, { look: { kind: "none", id: null, distance: null } }, false],
    [{ type: "lookingAt", target: "block", id: "minecraft:stone", distance: 5 },
      { look: { kind: "block", id: "minecraft:stone", distance: 4.5 } }, true],
    [{ type: "lookingAt", target: "block", distance: 4 }, { look: { kind: "block", id: "minecraft:stone", distance: 4.5 } }, false],
    [{ type: "lookingAt", target: "entity", distance: 5 }, { look: { kind: "block", id: "minecraft:stone", distance: 2 } }, false],
    [{ type: "air", compare: "<", value: 5 }, { air: 80 }, true],
    [{ type: "air", compare: "<", value: 5 }, {}, false],
    [{ type: "armor", compare: ">=", value: 20 }, { armor: 20 }, true],
    [{ type: "onFire" }, { onFire: true }, true],
    [{ type: "inRain" }, {}, false],
    [{ type: "sleeping" }, { sleeping: true }, true],
    [{ type: "raid" }, { raid: true }, true],
    [{ type: "bossBar" }, { raid: true }, false],
    [{ type: "riding" }, { riding: "minecraft:boat" }, true],
    [{ type: "riding", entity: "minecraft:horse" }, { riding: "minecraft:boat" }, false],
    [{ type: "riding" }, {}, false],
    [{ type: "usingItem", values: ["eating", "drinking"] }, { using: "drinking" }, true],
    [{ type: "usingItem", values: ["eating"] }, {}, false],
    [{ type: "hostilesNearby", radius: 16, compare: ">=", value: 2 }, {}, null],
    [{ type: "hostilesNearby", radius: 16, compare: ">=", value: 2 }, { nearby }, true],
    [{ type: "hostilesNearby", radius: 8, compare: ">=", value: 2 }, { nearby }, false],
    [{ type: "hostilesNearby", radius: 32, entity: "minecraft:creeper", compare: "=", value: 1 }, { nearby }, true],
    [{ type: "mobNearby", entity: "minecraft:skeleton", radius: 32 }, { nearby }, true],
    [{ type: "mobNearby", entity: "minecraft:skeleton", radius: 16 }, { nearby }, false],
    [{ type: "playersNearby", radius: 16, compare: ">=", value: 1 }, { nearby }, true],
    [{ type: "playersNearby", radius: 10, compare: ">=", value: 1 }, { nearby }, false],
    [{ type: "screen", values: ["trading"] }, {}, null],
    [{ type: "screen", values: ["trading"] }, { screen: "trading" }, true],
    [{ type: "screen", values: ["trading"] }, { screen: "none" }, false]
  ];
  for (const [condition, overrides, expected] of cases) {
    assert.equal(evaluate(condition, overrides), expected, `${JSON.stringify(condition)} with ${JSON.stringify(overrides)}`);
  }
  // Outside a world every sensor condition is unknown.
  const ctx = { player: unavailable(), now: 0, toggles: new Map(), places: new Map() };
  const onFire = R.normalizeLayout({ version: 2, tiles: [], rules: [rule("r", [{ type: "onFire", not: true }])] }).rules[0];
  assert.equal(R.evaluateCondition(onFire.when[0], ctx).holds, null);
});

test("sensors and registries are validated like the Java model", () => {
  const h = harness();
  const good = h.apply(undefined, initial(snapshot({ sensors: sensors({ light: { block: 3, sky: 15, combined: 12 },
    look: { kind: "entity", id: "minecraft:cow", distance: 3.4 },
    nearby: { radius: 16, entities: [{ type: "minecraft:zombie", hostile: true, distance: 4.2 }] }, screen: "chest" }) })));
  assert.equal(good.sensors.nearby.entities[0].type, "minecraft:zombie");
  assert.equal(good.registries.entities[0].name, "Creeper");
  for (const bad of [{ moonPhase: 8 }, { air: -21 }, { armor: -1 }, { onFire: "yes" }, { riding: "horse" },
    { using: "sleeping" }, { screen: "chat" }, { light: { block: 16, sky: 0, combined: 0 } },
    { look: { kind: "none", id: "minecraft:stone", distance: null } }, { look: { kind: "block", id: "minecraft:stone", distance: 66 } },
    { nearby: { radius: 65, entities: [] } },
    { nearby: { radius: 16, entities: Array(129).fill({ type: "minecraft:cow", hostile: false, distance: 1 }) } },
    { nearby: { radius: 16, entities: [{ type: "minecraft:cow", hostile: 0, distance: 1 }] } }]) {
    assert.throws(() => h.apply(undefined, initial(snapshot({ sensors: sensors(bad) }))), JSON.stringify(bad).slice(0, 80));
  }
  for (const bad of [{ items: null }, { blocks: [{ id: "Stone", name: "Stone", icon: null }] },
    { stats: [{ id: "minecraft:custom/minecraft:jump", name: "", icon: null }] },
    { entities: [{ id: "minecraft:cow", name: "Cow", icon: "Bad Icon" }] },
    { items: Array(4097).fill({ id: "minecraft:stone", name: "Stone", icon: null }) }]) {
    assert.throws(() => h.apply(undefined, initial(snapshot({ registries: registries(bad) }))), JSON.stringify(bad).slice(0, 80));
  }
  assert.throws(() => h.apply(undefined, initial(snapshot({ sensors: undefined }))));
  assert.throws(() => h.apply(undefined, initial(unavailable({ sensors: sensors() }))));
});

test("rules v2: amounts count only what was gained inside their window", () => {
  const R = rulesApi();
  const ids = ["xp", "damage", "stat", "mined", "zombies", "placed"];
  const layout = ruleLayout(R, [
    rule("xp", [{ type: "xpGained", compare: ">=", value: 5, window: 20 }]),
    rule("damage", [{ type: "tookDamage", compare: ">=", value: 2, window: 10 }]),
    rule("stat", [{ type: "statRose", stat: "minecraft:custom/minecraft:jump", compare: ">=", value: 2, window: 30 }]),
    rule("mined", [{ type: "minedBlock", compare: ">=", value: 3, window: 10 }]),
    rule("zombies", [{ type: "killedMob", entity: "minecraft:zombie", compare: ">=", value: 2, window: 10 }]),
    rule("placed", [{ type: "placedBlock", block: "minecraft:stone", compare: ">=", value: 1, window: 10 }])]);
  const engine = R.createRuleEngine();
  const matched = (player, at) => {
    const states = engine.evaluate(layout, ruleEnv(player), at).states;
    return ids.filter(id => states.get(id).matched);
  };
  const t0 = 1_000_000;
  const kill = (id, label, details) => ({ id, timestamp: t0 + 1000, category: "kill", label, details });
  const player = (points, health, jumps, events, used = 0) => snapshot({ xp: { ...details().xp, points }, health,
    absorption: 0, history: history({ events }), statistics: statistics([counter({ value: jumps }),
      counter({ id: "minecraft:used/minecraft:stone", label: "Stone used", value: used, session: used })]) });
  assert.deepEqual(matched(player(100, 20, 40, [], 5), t0), [], "the first values are only a baseline");
  const events = [{ id: 5, timestamp: t0 + 1000, category: "mine", label: "Mined 2 × Stone", details: "Last at 1, 2, 3" },
    kill(6, "Killed 2 × Zombie", "minecraft:zombie"),
    kill(7, "Killed Skeleton", "minecraft:skeleton · counted from statistics (ranged or indirect kill)")];
  assert.deepEqual(matched(player(106, 16, 42, events, 6), t0 + 1000), ["xp", "damage", "stat", "zombies", "placed"]);
  const coalesced = [{ ...events[0], timestamp: t0 + 2000, label: "Mined 3 × Stone" }, ...events.slice(1)];
  assert.deepEqual(matched(player(106, 16, 42, coalesced, 6), t0 + 2000), ["xp", "damage", "stat", "mined", "zombies", "placed"],
    "a coalesced history event counts what it grew by");
  assert.deepEqual(matched(player(106, 16, 42, coalesced, 6), t0 + 11500), ["xp", "stat"],
    "older increases leave the window");
  assert.deepEqual(matched(unavailable(), t0 + 12000), [], "amounts are unknown outside a world");
});

test("rules v2: portal linking lasts until the portal is lit, you go back through, or time runs out", () => {
  const R = rulesApi();
  const layout = ruleLayout(R, [rule("link", [{ type: "portalLinking", minutes: 10 }])]);
  const engine = R.createRuleEngine();
  const t0 = 1_000_000;
  const matched = (player, at) => engine.evaluate(layout, ruleEnv(player), at).states.get("link").matched;
  const portal = (value, lit = null) => ({ crossing: value, obsidian: [], lit });
  assert.equal(matched(snapshot(), t0), false, "no crossing yet");
  assert.equal(matched(inNether({ portal: portal(crossing({ at: t0 })) }), t0 + 1000), true);
  assert.equal(matched(inNether({ portal: portal(crossing({ at: t0 }), { x: 100, y: 64, z: -201 }) }), t0 + 2000), false);
  assert.equal(matched(inNether({ portal: portal(crossing({ at: t0 })) }), t0 + 600001), false, "ends after N minutes");
  const back = crossing({ id: 4, at: t0 + 5000, fromDimension: "minecraft:the_nether", from: { x: 99, y: 70, z: -200 },
    toDimension: "minecraft:overworld", to: { x: 804, y: 64, z: -1604 }, target: { x: 792, y: 64, z: -1600 } });
  assert.equal(matched(snapshot({ portal: portal(back) }), t0 + 6000), false, "going back through the same portals");
  const elsewhere = crossing({ id: 5, at: t0 + 7000, from: { x: 2000, y: 64, z: 2000 }, to: { x: 250, y: 70, z: 250 },
    target: { x: 250, y: 64, z: 250 } });
  assert.equal(matched(inNether({ portal: portal(elsewhere) }), t0 + 8000), true, "a trip through a new portal");
});

/** A small deterministic random generator for the migration property test. */
function seeded(seed) {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
}

test("rules v2: migrating v1 rules keeps their logic, actions and order", () => {
  const R = rulesApi();
  const random = seeded(42);
  const pick = count => Math.floor(random() * count);
  // Each v1 condition is a distinct atom ("world: atom-N"); compare both logics over random atom values.
  for (let round = 0; round < 60; round++) {
    let atoms = 0;
    const groups = Array.from({ length: 1 + pick(5) }, () => Array.from({ length: 1 + pick(round % 3 === 0 ? 8 : 3) },
      () => ({ type: "world", values: [`atom-${atoms++}`], ...(random() < 0.3 ? { not: true } : {}) })));
    const v1 = { version: 1, tiles: [], rules: [{ id: "r", name: "R", enabled: true, groups }] };
    const migrated = plain(R.normalizeLayout(v1));
    const byId = new Map(migrated.rules.map(entry => [entry.id, entry]));
    const truth = (values, condition) => condition.type === "ruleActive"
      ? matches(values, byId.get(condition.rule)) : values[Number(condition.values[0].slice(5))] !== Boolean(condition.not);
    const matches = (values, entry) => R.ruleBlocks(entry.when).some(block => block.every(index => truth(values, entry.when[index])));
    for (let sample = 0; sample < 40; sample++) {
      const values = Array.from({ length: atoms }, () => random() < 0.5);
      const expected = groups.every(group => group.some(condition => values[Number(condition.values[0].slice(5))] !== Boolean(condition.not)));
      assert.equal(matches(values, byId.get("r")), expected, JSON.stringify({ groups, values }));
    }
    const helpers = migrated.rules.filter(entry => entry.id !== "r");
    const expanded = groups.reduce((count, group) => count * group.length, 1) * groups.length;
    assert.equal(helpers.length, expanded > 32 ? groups.length : 0);
    assert.ok(migrated.rules.every(entry => entry.when.length <= 32 && /^[a-z0-9-]{1,32}$/.test(entry.id)));
    if (helpers.length) assert.equal(migrated.rules.at(-1).id, "r", "helpers are listed above the rule using them");
  }
});

test("rules v2: v1 conditions, actions and limits convert as documented", () => {
  const R = rulesApi();
  const settings = { inventory: { showArmor: false }, statistics: { recentRows: 4, recentLifetime: 10 },
    movement: { showVertical: false, showGlider: false }, xp: { window: 300, goals: [40] },
    performance: { window: 30 }, pickups: { lifetime: 5, maxRows: 4, showSource: false } };
  const v1 = { version: 1, tiles: [{ id: "movement", enabled: true, x: 0, y: 0, w: 4, h: 4, rulesOnly: true }],
    profiles: [{ id: "nether", name: "Nether", tiles: [] }], pinned: [{ source: "inventory", slot: 9, x: 10, y: 20 }],
    updates: { intervalMillis: 100 }, rules: [
      { id: "a-very-long-rule-id-that-is-32ch", name: "Nether", enabled: true,
        groups: [[{ type: "dimension", values: ["nether"] }, { type: "health", min: 2, max: 5, not: true }],
          [{ type: "food", max: 6 }, { type: "saturation", min: 1 }, { type: "health" }, { type: "health", min: 9, max: 3 }],
          [{ type: "advancement", seconds: 30 }, { type: "combat" }, { type: "elytra" },
            { type: "time", values: ["night", "noon"] }]],
        profile: "nether", tiles: Object.fromEntries(["player", "inventory", "statistics", "history", "map", "build",
          "movement", "xp"].map((id, index) => [id, index % 2 ? "hide" : "show"])), settings },
      { id: "plain", name: "Plain", enabled: false, groups: [[{ type: "gameMode", values: ["creative", "hardcore"] }]] }] };
  const layout = plain(R.normalizeLayout(v1));
  assert.equal(layout.version, 2);
  assert.equal(layout.tiles.find(tile => tile.id === "movement").rulesOnly, true, "rules-only panels stay rules-only");
  assert.deepEqual([layout.pinned, layout.updates], [v1.pinned, v1.updates]);
  // 2 × 4 × 4 blocks × 3 rows = 96 rows: each group becomes a helper rule.
  assert.deepEqual(layout.rules.map(entry => entry.id), ["a-very-long-rule-id-that-i-p1", "a-very-long-rule-id-that-i-p2",
    "a-very-long-rule-id-that-i-p3", "a-very-long-rule-id-that-is-32ch", "a-very-long-rule-id-that-is-2", "plain"]);
  const [part1, part2, part3, main, rest, plainRule] = layout.rules;
  assert.deepEqual(part1.when, [{ type: "dimension", values: ["nether"] },
    { type: "health", join: "or", not: true, compare: "between", value: 2, value2: 5 }]);
  assert.deepEqual(part2.when.map(({ join, ...condition }) => condition), [{ type: "food", compare: "<=", value: 6 },
    { type: "saturation", compare: ">=", value: 1 }, { type: "health", compare: ">=", value: 0 },
    { type: "health", compare: "<", value: 0 }]);
  assert.deepEqual(part3.when.map(({ join, ...condition }) => condition), [{ type: "advancement", within: 30 },
    { type: "inCombat", within: 10 }, { type: "elytra" }, { type: "time", values: ["night"] }]);
  assert.deepEqual([part1.timing, part1.then, part1.enabled, part1.name], [{ delayMs: 0, lingerMs: 500 }, [], true, "Nether (part 1)"]);
  assert.deepEqual(main.when, [{ type: "ruleActive", rule: part1.id }, { type: "ruleActive", rule: part2.id, join: "and" },
    { type: "ruleActive", rule: part3.id, join: "and" }]);
  assert.deepEqual(main.timing, { delayMs: 0, lingerMs: 2000 }, "the old 2 s hold becomes the linger");
  const actions = [...main.then, ...rest.then];
  assert.equal(main.then.length, 16, "at most 16 actions per rule");
  assert.deepEqual([rest.name, rest.when, rest.enabled], ["Nether (2)", main.when, true], "the rest share the When list");
  assert.deepEqual(actions.slice(0, 3), [{ do: "profile", profile: "nether" }, { do: "show", panel: "player" },
    { do: "hide", panel: "inventory" }]);
  assert.equal(actions.length, 1 + 8 + 11);
  assert.deepEqual(actions.find(action => action.setting === "goals"), { do: "set", panel: "xp", setting: "goals", value: [40] });
  assert.deepEqual([plainRule.when, plainRule.enabled], [[{ type: "gameMode", values: ["creative"] }], false],
    "values that could never match are dropped");
  const v1Small = { version: 1, tiles: [], rules: [{ id: "s", name: "S", enabled: true,
    groups: [[{ type: "elytra" }, { type: "movement", values: ["swimming"] }], [{ type: "biome", values: ["desert"] }]] }] };
  assert.deepEqual(plain(R.normalizeLayout(v1Small)).rules[0].when, [{ type: "elytra" },
    { type: "biome", values: ["desert"], join: "and" }, { type: "movement", values: ["swimming"], join: "or" },
    { type: "biome", values: ["desert"], join: "and" }], "(A or B) and C becomes A and C or B and C");
  const tooMany = { version: 1, tiles: [], rules: Array.from({ length: 40 }, (_, index) => ({ id: `r${index}`, name: "R",
    enabled: true, groups: [0, 1, 2].map(() => [{ type: "elytra" }, { type: "elytra" }, { type: "elytra" }, { type: "elytra" }]) })) };
  assert.throws(() => R.normalizeLayout(tooMany), /more than the limit of 128/);
});

test("rules v2: migrated helper rules behave like the v1 rule in the engine", () => {
  const R = rulesApi();
  const v1 = { version: 1, tiles: plain(R.defaultLayout().tiles), rules: [{ id: "big", name: "Big", enabled: true, tiles: { xp: "hide" }, groups: [
    [{ type: "health", max: 5 }, { type: "food", max: 5 }, { type: "saturation", max: 1 }],
    [{ type: "dimension", values: ["nether"] }, { type: "biome", values: ["desert"] }, { type: "elytra" }],
    [{ type: "time", values: ["night"] }, { type: "gameMode", values: ["creative"] }, { type: "movement", values: ["swimming"] }]] }] };
  const layout = R.normalizeLayout(v1);
  assert.equal(layout.rules.length, 4);
  const engine = R.createRuleEngine();
  const xpShown = (player, at) => R.effectiveView(layout, engine.evaluate(layout, ruleEnv(player), at)).visible.has("xp");
  assert.equal(xpShown(inNether({ health: 4 }), 0), true, "two of three groups match");
  const all = inNether({ health: 4, world: { ...details().world, time: 15000 } });
  assert.equal(xpShown(all, 1000), false, "all three groups match");
  assert.equal(xpShown(inNether({ health: 4 }), 3000), true, "and it turns off after the linger");
});

test("rules v2: folders keep their rules together, and moves never split them", () => {
  const R = rulesApi();
  const list = folders => folders.split(" ").map((folder, index) => ({ id: `r${index}`, folder: folder === "-" ? null : folder }));
  const shape = rules => rules.map(rule => `${rule.id}:${rule.folder ?? "-"}`).join(" ");
  const rules = list("- a a - b");
  assert.deepEqual(plain(R.ruleSegments(rules, [{ id: "a" }, { id: "b" }, { id: "c" }]).map(segment =>
    [segment.folder, segment.rules.map(rule => rule.id)])),
  [[null, ["r0"]], ["a", ["r1", "r2"]], [null, ["r3"]], ["b", ["r4"]], ["c", []]], "an empty folder comes last");
  assert.equal(shape(R.moveRuleInList(rules, "r3", -1)), "r0:- r3:- r1:a r2:a r4:b", "a lone rule jumps a folder's run");
  assert.equal(shape(R.moveRuleInList(rules, "r2", -1)), "r0:- r2:a r1:a r3:- r4:b", "inside a folder it swaps");
  assert.equal(R.moveRuleInList(rules, "r1", -1), rules, "a folder's first rule doesn't leave it");
  assert.equal(shape(R.moveSegment(rules, 1, 1)), "r0:- r3:- r1:a r2:a r4:b", "a folder moves as a whole");
  assert.equal(R.moveSegment(rules, 0, -1), rules);
  const filed = list("- a a - b");
  assert.equal(shape(R.fileRule(filed, filed[0], "a")), "r1:a r2:a r0:a r3:- r4:b", "joins the end of the folder");
  const out = list("- a a - b");
  assert.equal(shape(R.fileRule(out, out[1], null)), "r0:- r2:a r1:- r3:- r4:b", "leaves just after the folder");
  const fresh = list("- a a - b");
  assert.equal(shape(R.fileRule(fresh, fresh[3], "c")), "r0:- r1:a r2:a r3:c r4:b", "a new folder starts in place");
  assert.equal(R.newRuleIndex(rules, "a"), 3);
  assert.equal(R.newRuleIndex(rules, "c"), 5);
  assert.equal(R.newRuleIndex(rules, null), 5);
});

test("rules v2: dragging a rule or folder drops it in place without splitting folders", () => {
  const R = rulesApi();
  const list = folders => folders.split(" ").map((folder, index) => ({ id: `r${index}`, folder: folder === "-" ? null : folder }));
  const shape = rules => rules.map(rule => `${rule.id}:${rule.folder ?? "-"}`).join(" ");
  const drop = (folders, ...args) => shape(R.dropRule(list(folders), ...args));
  assert.equal(drop("- a a - b", "r3", "r1", null), "r0:- r3:- r1:a r2:a r4:b", "above a folder, outside it");
  assert.equal(drop("- a a - b", "r0", "r2", "a"), "r1:a r0:a r2:a r3:- r4:b", "into the middle of a folder");
  assert.equal(drop("- a a - b", "r1", "r4", "b"), "r0:- r2:a r3:- r1:b r4:b", "from one folder to another");
  assert.equal(drop("- a a - b", "r2", null, null), "r0:- r1:a r3:- r4:b r2:-", "to the end, out of its folder");
  assert.equal(drop("- a a - b", "r1", "r1", "a"), "r0:- r1:a r2:a r3:- r4:b", "onto itself changes nothing");
  assert.equal(drop("- a a - b", "r0", "r2", null), "r1:a r2:a r0:- r3:- r4:b", "never inside a run without the folder");
  assert.equal(drop("- a a - b", "r0", "r4", "a"), "r1:a r2:a r0:a r3:- r4:b", "joins its folder's rules if dropped away");
  assert.equal(drop("- a a - b", "r3", null, "c"), "r0:- r1:a r2:a r4:b r3:c", "into an empty folder");
  const move = (folders, ...args) => shape(R.dropFolder(list(folders), ...args));
  assert.equal(move("- a a - b", "a", "r0"), "r1:a r2:a r0:- r3:- r4:b", "a folder moves as a whole");
  assert.equal(move("- a a - b", "a", null), "r0:- r3:- r4:b r1:a r2:a", "to the end");
  assert.equal(move("- b b a a", "a", "r2"), "r0:- r3:a r4:a r1:b r2:b", "inside another folder's run it goes before it");
  assert.equal(move("- a a - b", "a", "r2"), "r0:- r1:a r2:a r3:- r4:b", "inside its own run changes nothing");
  assert.equal(shape(R.dropFolder(list("- a a"), "c", "r0")), "r0:- r1:a r2:a", "an empty folder has nothing to move");
});

test("rules v2: every template adds a valid rule", () => {
  const R = rulesApi();
  for (const profiles of [[], [{ id: "phone", name: "Phone", tiles: [] }]]) {
    let layout = R.normalizeLayout({ version: 2, tiles: [], profiles });
    for (const template of R.RULE_TEMPLATES) {
      const rule = R.ruleFromTemplate(template, layout);
      layout = R.normalizeLayout({ ...layout, rules: [...layout.rules, rule] });
    }
    assert.equal(layout.rules.length, R.RULE_TEMPLATES.length);
    assert.equal(new Set(layout.rules.map(rule => rule.id)).size, layout.rules.length);
    assert.equal(layout.rules.find(rule => rule.name === "Phone layout").then[0].profile, profiles[0]?.id ?? "default");
    const again = R.ruleFromTemplate(R.RULE_TEMPLATES[0], layout);
    assert.notEqual(again.id, layout.rules[0].id, "adding a template twice gives a new id");
  }
});

test("rules v2: share strings carry rules with what they use, and importing only adds", () => {
  const R = rulesApi();
  const source = R.normalizeLayout({ version: 2, tiles: [], profiles: [{ id: "night", name: "Night", tiles: [] }],
    folders: [{ id: "trips", name: "Trips ✈", enabled: false, collapsed: true }],
    places: [{ id: "home", name: "Home", world: "W", dimension: "minecraft:overworld", x: 1, y: 2, z: 3 },
      { id: "far", name: "Far", world: "W", dimension: "minecraft:overworld", x: 9, y: 9, z: 9 }],
    toggles: [{ id: "afk", name: "AFK", on: true }],
    rules: [
      { id: "base", name: "Base", enabled: true, when: [{ type: "toggle", toggle: "afk" }] },
      { id: "go", name: "Go", enabled: true, folder: "trips", when: [{ type: "ruleActive", rule: "base" },
        { join: "and", type: "nearPlace", place: "home", radius: 5 }],
      then: [{ do: "profile", profile: "night" }, { do: "notify", text: "Bon voyage ✈", cooldown: 5 }] },
      { id: "other", name: "Other", enabled: true, when: [{ type: "nearPlace", place: "far", radius: 5 }] }] });
  const text = R.shareRules(source, ["go"]);
  assert.match(text, /^minepanel-rules:1:[A-Za-z0-9_-]+$/);
  const target = R.normalizeLayout({ version: 2, tiles: [],
    places: [{ id: "home", name: "Home", world: "W", dimension: "minecraft:overworld", x: 1, y: 2, z: 3 }],
    toggles: [{ id: "afk", name: "Other AFK", on: false }],
    rules: [{ id: "go", name: "Mine", enabled: true, when: [] }] });
  const result = R.importShare(target, `  ${text}\n`);
  const next = result.layout;
  assert.deepEqual(plain(result.rules), ["base", "go-2"].map(id => id), "the rule it reads comes along, with fresh ids");
  assert.equal(next.rules[0].name, "Mine", "nothing is overwritten");
  const go = next.rules.find(rule => rule.id === "go-2");
  assert.deepEqual(plain(go.when), [{ type: "ruleActive", rule: "base" },
    { type: "nearPlace", join: "and", place: "home", radius: 5 }], "the identical place is reused");
  assert.equal(next.places.length, 1);
  assert.deepEqual(plain(next.toggles.map(toggle => toggle.name)), ["Other AFK", "AFK"], "a toggle named differently is added");
  assert.deepEqual(plain(go.then), [{ do: "notify", text: "Bon voyage ✈", cooldown: 5 }], "no profile named Night here");
  assert.equal(result.dropped, 1);
  assert.equal(go.folder, null, "a single rule comes without its folder");
  // A folder comes with its rules, and Switch profile finds the profile by name.
  const withNight = { ...target, profiles: [{ id: "n2", name: "Night", tiles: [] }] };
  const folder = R.importShare(R.normalizeLayout(withNight), R.shareRules(source, [], "trips"));
  const folderRule = folder.layout.rules.find(rule => rule.name === "Go");
  assert.equal(folderRule.folder, folder.folder);
  assert.deepEqual(plain(folder.layout.folders), [{ id: "trips", name: "Trips ✈", enabled: false, collapsed: false }]);
  assert.equal(folderRule.then[0].profile, "n2");
  assert.equal(folder.layout.rules.find(rule => rule.name === "Base").folder, null);
  // Broken or hostile input is rejected with a message, never half-imported.
  for (const [bad, message] of [["hello", /Not a MinePanel share string/], ["minepanel-rules:1:@@", /Not a MinePanel/],
    [`minepanel-rules:1:${Buffer.from(JSON.stringify({ version: 2, rules: [] })).toString("base64url")}`, /newer/],
    [`minepanel-rules:1:${Buffer.from(JSON.stringify({ version: 1, rules: [{}], places: [], toggles: [], profiles: [],
      folder: null })).toString("base64url")}`, /Rule/],
    [`minepanel-rules:1:${Buffer.from(JSON.stringify({ version: 1, rules: [{ id: "x", name: "X", enabled: true,
      when: [{ type: "toggle", toggle: "afk" }] }], places: [], toggles: [], profiles: [], folder: null }))
      .toString("base64url")}`, null]]) {
    if (message) assert.throws(() => R.importShare(target, bad), message);
    else assert.equal(R.importShare(target, bad).layout.rules.at(-1).when.length, 0, "an unknown toggle is left out");
  }
  const full = R.normalizeLayout({ ...target, rules: Array.from({ length: 128 }, (_, index) =>
    ({ id: `r${index}`, name: "R", enabled: true, when: [] })) });
  assert.throws(() => R.importShare(full, text), /Too many rules/);
});

test("rules v2: rule set files fill in defaults, link their own parts, warn about typos and can replace everything", () => {
  const R = rulesApi();
  const target = R.normalizeLayout({ version: 2, tiles: [], profiles: [{ id: "p1", name: "Nether trip", tiles: [] }],
    toggles: [{ id: "afk", name: "AFK", on: true }],
    rules: [{ id: "old", name: "Old", enabled: true, when: [] }] });
  const set = { format: "minepanel-rules", version: 1,
    folders: [{ id: "combat", name: "Combat" }, { id: "travel", name: "Travel", enabled: false }],
    places: [{ id: "base", name: "Base", world: "W", dimension: "minecraft:overworld", x: 0, y: 64, z: 0 }],
    toggles: [{ id: "quiet", name: "Quiet" }],
    rules: [
      { id: "danger", name: "Danger", folder: "combat",
        when: [{ type: "hostilesNearby", radius: 16, compare: ">=", value: 3 }, { join: "and", type: "toggle", toggle: "quiet", not: true }],
        then: [{ do: "show", panel: "history" }] },
      { name: "Fleeing", folder: "combat", when: [{ type: "ruleActive", rule: "danger" },
        { join: "and", type: "speed", axis: "total", comapre: ">=", compare: ">", value: 6 }],
      then: [{ do: "notify", text: "Run!", cooldown: 30, sound: true }] },
      { id: "home", name: "Home", folder: "travel", when: [{ type: "nearPlace", place: "base", radius: 32, flat: true }],
        then: [{ do: "profile", profile: "nether trip" }, { do: "profile", profile: "Phone" }],
        else: [{ do: "profile", profile: "default" }], timing: { lingerMs: 1000, delay: 5 } }] };
  const added = R.importRuleSet(target, set);
  const next = added.layout;
  assert.deepEqual(plain(next.rules.map(rule => rule.id)), ["old", "danger", "fleeing", "home"]);
  assert.deepEqual(plain(next.folders), [{ id: "combat", name: "Combat", enabled: true, collapsed: false },
    { id: "travel", name: "Travel", enabled: false, collapsed: false }]);
  assert.deepEqual(plain(next.toggles), [{ id: "afk", name: "AFK", on: true }, { id: "quiet", name: "Quiet", on: false }]);
  const [, danger, fleeing, home] = next.rules;
  assert.equal(danger.enabled, true);
  assert.equal(fleeing.when[0].rule, "danger");
  assert.deepEqual(plain(home.then), [{ do: "profile", profile: "p1" }], "profiles are found by name, any case");
  assert.deepEqual(plain(home.else), [{ do: "profile", profile: "default" }]);
  assert.equal(added.dropped, 1);
  assert.deepEqual(plain(added.folders), ["combat", "travel"]);
  assert.deepEqual(plain(added.warnings), [
    "Rule \"Home\": Then action 2 left out: no profile \"Phone\" on this dashboard",
    "Rule \"Fleeing\": condition 2: ignored \"comapre\"",
    "Rule \"Fleeing\": Then action 1: ignored \"sound\"",
    "Rule \"Home\": timing: ignored \"delay\""]);
  // Importing again only adds, with fresh ids that still link up.
  const again = R.importRuleSet(next, set).layout;
  assert.deepEqual(plain(again.rules.slice(4).map(rule => rule.id)), ["danger-2", "fleeing-2", "home-2"]);
  assert.equal(again.rules[5].when[0].rule, "danger-2");
  assert.equal(again.rules[4].folder, "combat-2");
  // Replace starts from no rules, folders, places or toggles and keeps the file's ids; the rest of the layout stays.
  const replaced = R.importRuleSet(again, set, { replace: true }).layout;
  assert.deepEqual(plain(replaced.rules.map(rule => rule.id)), ["danger", "fleeing", "home"]);
  assert.deepEqual(plain(replaced.toggles.map(toggle => toggle.id)), ["quiet"]);
  assert.deepEqual(plain(replaced.profiles), plain(target.profiles));
  // Export and re-import with replace gives the same rules back.
  const exported = JSON.parse(JSON.stringify(R.exportRuleSet(replaced)));
  assert.equal(exported.rules[2].then[0].profile, "Nether trip", "exports name the profile");
  assert.deepEqual(plain(R.importRuleSet(replaced, exported, { replace: true }).layout), plain(replaced));
  assert.deepEqual(plain(R.importShare(replaced, JSON.stringify(exported), { replace: true }).layout), plain(replaced),
    "the same rule set pasted as text");
  for (const [bad, message] of [[{ ...set, version: 2 }, /newer/], [{ ...set, format: "other" }, /format/],
    [{ ...set, rules: [] }, /no rules/], [{ ...set, rules: [{ name: "X", folder: "nope", when: [] }] }, /Rule "X": folder "nope"/],
    [{ ...set, rules: [{ name: "X", when: [{ type: "health", compare: "<" }] }] }, /Rule "X": condition 1: compare: invalid value/],
    [{ ...set, folders: "combat" }, /"folders" must be a list/]]) {
    assert.throws(() => R.importRuleSet(target, bad), message);
  }
  assert.throws(() => R.importShare(target, "{ not json"), /Not valid JSON/);
});

test("pickup settings are shared by every profile, so switching profile keeps showing the same log", () => {
  const api = harness().run("({ normalizeLayout, getProfile, withProfile, withSettings })");
  const layout = api.normalizeLayout({ version: 2, tiles: [], settings: { pickups: { lifetime: 0, ignored: ["minecraft:dirt"] } },
    profiles: [{ id: "mine", name: "Mining", tiles: [], settings: { pickups: { lifetime: 10 }, xp: { window: 10 } } }],
    rules: [] });
  const mining = api.getProfile(layout, "mine");
  assert.equal(mining.settings.pickups.lifetime, 0, "the Default profile's pickup settings apply");
  assert.deepEqual(plain(mining.settings.pickups.ignored), ["minecraft:dirt"]);
  assert.equal(mining.settings.xp.window, 10, "other settings stay per profile");
  const changed = api.withProfile(layout, "mine", api.withSettings(mining, "pickups", { maxRows: 20 }));
  assert.equal(changed.settings.pickups.maxRows, 20, "a change made in another profile is shared");
  assert.equal(api.getProfile(changed, "default").settings.pickups.maxRows, 20);
  const xp = api.withProfile(layout, "mine", api.withSettings(mining, "xp", { window: 300 }));
  assert.equal(api.getProfile(xp, "mine").settings.xp.window, 300);
  assert.equal(xp.settings.xp.window, 60);
});

test("rules v2: rule sets arrange profiles: Default, existing ones by name and new ones, with warnings", () => {
  const R = rulesApi();
  const target = R.normalizeLayout({ version: 2, tiles: [{ id: "player", enabled: true, x: 0, y: 0, w: 4, h: 4 }],
    settings: { xp: { window: 300 } },
    profiles: [{ id: "keep", name: "Keep", tiles: [] }, { id: "mine", name: "Mining", tiles: [], settings: { xp: { window: 10 } } }],
    rules: [] });
  const set = { format: "minepanel-rules", version: 1,
    profiles: [
      { name: "default", panels: { map: { x: 0, y: 0, w: 8, h: 10 }, player: { x: 8, y: 0, w: 4, h: 4, mode: "rules" },
        xp: { x: 8, y: 9, w: 4, h: 4 }, inventory: "off" } },
      { name: "mining", settings: { pickups: { maxRows: 12, colour: "red" }, xp: { window: 3600 } } },
      { id: "fly", name: "Flying", panels: { map: { x: 0, y: 0, w: 12, h: 12, size: "big" } }, layout: true }],
    rules: [{ name: "Fly", when: [{ type: "movement", values: ["elytra"] }], then: [{ do: "profile", profile: "fly" }] }] };
  const result = R.importRuleSet(target, set);
  const next = result.layout;
  const tile = (tiles, id) => plain(tiles.find(entry => entry.id === id));
  assert.equal(result.profiles, 3);
  assert.deepEqual(tile(next.tiles, "map"), { id: "map", enabled: true, x: 0, y: 0, w: 8, h: 10 });
  assert.deepEqual(tile(next.tiles, "player"), { id: "player", enabled: true, x: 8, y: 0, w: 4, h: 4, rulesOnly: true });
  assert.deepEqual(tile(next.tiles, "xp"), { id: "xp", enabled: true, x: 8, y: 4, w: 4, h: 4 }, "it floats up");
  assert.equal(tile(next.tiles, "inventory").enabled, false);
  assert.equal(tile(next.tiles, "statistics").enabled, false, "panels left out are off");
  assert.equal(next.settings.xp.window, 300, "Default keeps its settings when the file gives none");
  const mining = next.profiles.find(profile => profile.id === "mine");
  assert.equal(mining.settings.pickups.maxRows, 12);
  assert.equal(mining.settings.xp.window, 3600);
  assert.equal(mining.tiles.length, R.defaultLayout().tiles.length, "Mining keeps its panels");
  const flying = next.profiles.find(profile => profile.name === "Flying");
  assert.equal(flying.id, "fly");
  assert.deepEqual(plain(next.profiles.map(profile => profile.id)), ["keep", "mine", "fly"], "others stay unless replacing");
  assert.equal(next.rules[0].then[0].profile, "fly", "Switch profile can name a profile the rule set defines");
  assert.deepEqual(plain(result.warnings), [
    "Profile \"default\", panel \"xp\": placed at x 8, y 4, 4 × 4 instead of x 8, y 9, 4 × 4 (panels move up to the highest free row, can't overlap, keep their minimum size and stay within 12 columns)",
    "Profile \"mining\": ignored settings \"pickups.colour\"",
    "Profile \"Flying\": ignored \"layout\"",
    "Profile \"Flying\", panel \"map\": ignored \"size\""]);
  // Replace removes profiles the rule set doesn't define, but only if it defines some.
  const replaced = R.importRuleSet(next, set, { replace: true }).layout;
  assert.deepEqual(plain(replaced.profiles.map(profile => profile.name)), ["mining", "Flying"]);
  const rulesOnly = R.importRuleSet(next, { version: 1, rules: set.rules }, { replace: true }).layout;
  assert.deepEqual(plain(rulesOnly.profiles), plain(next.profiles));
  // Export and import with replace gives the whole arrangement back.
  const again = R.importRuleSet(next, JSON.parse(JSON.stringify(R.exportRuleSet(next))), { replace: true });
  assert.deepEqual(plain(again.layout), plain(next));
  assert.deepEqual(plain(again.warnings), []);
  for (const [profiles, message] of [[[{ name: "X", panels: { radar: "off" } }], /Profile "X": unknown panel "radar"/],
    [[{ name: "X", panels: { map: { x: 0, y: 0 } } }], /Profile "X", panel "map": needs x, y, w and h/],
    [[{ name: "X", panels: { map: { x: 0, y: 0, w: 4, h: 4, mode: "auto" } } }], /mode must be/],
    [[{ name: "X", panels: {} }, { name: "x", panels: {} }], /defined twice/],
    [[{ panels: {} }], /Profile 1: needs a name/],
    [[{ name: "X", settings: { xp: { window: 7 } } }], /Profile "X": Invalid xp settings/],
    [Array.from({ length: 17 }, (_, index) => ({ name: `P${index}`, panels: {} })), /At most 16 profiles/]]) {
    assert.throws(() => R.importRuleSet(target, { version: 1, profiles, rules: set.rules }), message);
  }
});

test("rules v2: the examples in docs/RULE_SETS.md import as described", () => {
  const R = rulesApi();
  const doc = fs.readFileSync(path.join(__dirname, "../../../docs/RULE_SETS.md"), "utf8");
  const examples = [...doc.matchAll(/```json\r?\n([\s\S]*?)```/g)].map(match => JSON.parse(match[1].replace(/^ {3}/gm, "")));
  assert.equal(examples.length, 2);
  const empty = R.normalizeLayout({ version: 2, tiles: [] });
  const quick = R.importRuleSet(empty, examples[0]);
  assert.deepEqual(plain(quick.warnings), []);
  assert.equal(quick.layout.rules[0].when[0].for, 3);
  const full = R.importRuleSet(empty, examples[1]);
  assert.deepEqual(plain(full.warnings), [], "the example has no warnings");
  assert.equal(full.layout.rules.length, 4);
  assert.equal(full.layout.rules[3].then[0].profile, "nether", "Switch profile finds the profile the file defines");
  assert.deepEqual(plain(full.layout.tiles.filter(tile => tile.enabled).map(tile => tile.id).sort()),
    ["history", "inventory", "pickups", "player", "xp"]);
  assert.equal(full.layout.tiles.find(tile => tile.id === "history").rulesOnly, true);
  assert.equal(full.layout.settings.xp.window, 300);
  assert.equal(full.layout.profiles[0].tiles.find(tile => tile.id === "map").w, 12);
});

test("rules v2: every rule-sets/ file imports cleanly and is listed on the wiki", () => {
  const R = rulesApi();
  const root = path.join(__dirname, "../../..");
  const files = fs.readdirSync(path.join(root, "rule-sets")).filter(name => name.endsWith(".json")).sort();
  const page = fs.readFileSync(path.join(root, "docs/wiki/Ready-Made-Rule-Sets.md"), "utf8");
  const listed = [...page.matchAll(/\*\*File:\*\* `([^`]+)` · \[Download\]\(([^)]+)\)/g)];
  const empty = R.normalizeLayout({ version: 2, tiles: [] });
  for (const name of files) {
    const set = JSON.parse(fs.readFileSync(path.join(root, "rule-sets", name), "utf8"));
    assert.deepEqual(plain(R.importRuleSet(empty, set).warnings), [], `${name} imports without warnings`);
  }
  assert.deepEqual(listed.map(match => match[1]).sort(), files, "each rule-sets/ file has exactly one wiki section");
  for (const [, name, url] of listed) {
    assert.equal(url, `https://raw.githubusercontent.com/Craftyplayz/MinePanel/main/rule-sets/${name}`);
  }
});

test("detail fields and item contents are validated", () => {
  const h = harness();
  assert.equal(h.apply(undefined, initial(snapshot({ inventory: { ...inventory(),
    slots: [shulker(), ...inventory().slots.slice(1)], equipment: { ...inventory().equipment, mainhand: shulker() } } })))
    .inventory.slots[0].contents.length, 27);
  for (const bad of [{ world: null }, { world: { ...details().world, weather: "snow" } },
    { motion: { ...details().motion, yaw: 360 } }, { xp: { ...details().xp, gained: { 60: 1 } } },
    { portal: { crossing: crossing({ toDimension: "minecraft:overworld", fromDimension: "minecraft:overworld" }),
      obsidian: [], lit: null } },
    { pickups: [{ id: 1, at: 1, source: "", item: item(), count: 1 }] },
    { villagers: [villager({ uuid: "nope" })] }, { enderChest: { seenAt: 1, slots: [] } },
    { performance: performance([-1]) }, { performance: performance(Array(601).fill(60)) },
    { performance: { ...performance(), windows: { ...performance().windows, 10: { seconds: 10, average: 50, low: 51 } } } },
    { performance: { ...performance(), windows: { 10: null, 30: null, 60: null } } },
    { inventory: { ...inventory(), slots: [shulker({ contents: [shulker()] }), ...inventory().slots.slice(1)] } },
    { inventory: { ...inventory(), slots: [shulker({ contentsUnknown: true }), ...inventory().slots.slice(1)] } },
    { inventory: { ...inventory(), slots: [item({ contentsUnknown: true }), ...inventory().slots.slice(1)] } },
    { inventory: { ...inventory(), slots: [item({ contentsUnknown: undefined }), ...inventory().slots.slice(1)] } },
    { inventory: { ...inventory(), slots: [shulker({ contents: [item({ contentsUnknown: 1 })] }),
      ...inventory().slots.slice(1)] } }]) {
    assert.throws(() => h.apply(undefined, initial(snapshot(bad))), JSON.stringify(bad).slice(0, 100));
  }
  assert.throws(() => h.apply(undefined, initial(unavailable({ world: details().world }))));
});

test("link portal appears after a Nether trip, guides the player and checks obsidian", async () => {
  const h = harness();
  await h.flush();
  const socket = h.sockets[0];
  socket.message(initial(inNether()));
  assert.equal(h.get("#portal-link").hidden, true, "no button without a portal trip");
  socket.message(update({ revision: 5, baseRevision: 4, portal: { crossing: crossing(), obsidian: [], lit: null } }));
  assert.equal(h.get("#portal-link").hidden, false);
  assert.equal(h.get("#portal-box").hidden, true);
  h.get("#portal-link").emit("click");
  assert.equal(h.get("#portal-box").hidden, false);
  assert.equal(h.get("#portal-link").hidden, true);
  const box = h.get("#portal-box");
  assert.match(box.textContent, /X 100 · Z -201/);
  assert.match(box.textContent, /10 blocks north/, "player at z -191 must go north 10 blocks");
  assert.match(box.textContent, /X 803 · Z -1605 \(÷ 8\)/);
  const arrow = box.children[0].navigator.arrow;
  assert.equal(arrow.style.transform, "rotate(0deg)", "facing north (yaw 180) with the target north: straight ahead");
  socket.message(update({ revision: 6, baseRevision: 5, motion: { ...details().motion, yaw: 270 } }));
  assert.equal(arrow.style.transform, "rotate(-90deg)", "facing east, the target is to the left: a quarter turn back, not three quarters forward");
  socket.message(update({ revision: 7, baseRevision: 6,
    portal: { crossing: crossing(), obsidian: [{ id: 9, at: 2000, x: 97, y: 70, z: -207 }], lit: null } }));
  assert.match(box.children[2].textContent, /✗ .*6\.7 blocks away\. Build it 3 E and 6 S/);
  socket.message(update({ revision: 8, baseRevision: 7,
    portal: { crossing: crossing(), obsidian: [{ id: 10, at: 2100, x: 102, y: 70, z: -200 }], lit: null } }));
  assert.match(box.children[2].textContent, /✓ Your last obsidian .*2\.2 blocks/);
  socket.message(update({ revision: 9, baseRevision: 8,
    portal: { crossing: crossing(), obsidian: [], lit: { x: 101, y: 66, z: -201 } } }));
  assert.match(box.children[2].textContent, /✓ A lit portal is within 4 blocks/);
  socket.message(update({ revision: 10, baseRevision: 9, portal: { crossing: crossing({ id: 4 }), obsidian: [], lit: null } }));
  assert.equal(h.get("#portal-box").hidden, true, "a new trip closes the old box and offers a new link");
  assert.equal(h.get("#portal-link").hidden, false);
  socket.message(update({ revision: 11, baseRevision: 10, dimension: "minecraft:overworld" }));
  assert.equal(h.get("#portal-link").hidden, true, "the link is only offered in the arrival dimension");
});

test("movement shows mode icon, 3D speed in blocks/s and km/h, facing and elytra time", async () => {
  const h = harness();
  await h.flush();
  const elytra = item({ itemId: "minecraft:elytra", name: "Elytra", count: 1, maxCount: 1, damage: 132,
    maxDamage: 432, remainingDurability: 300, icon: "e0-e1" });
  h.sockets[0].message(initial(snapshot({ motion: { mode: "elytra", speed: 34.2, horizontalSpeed: 33, verticalSpeed: -8.9,
    yaw: 225, pitch: 10, icon: elytra, glider: elytra } })));
  assert.equal(h.get("#movement-mode").textContent, "Elytra");
  assert.equal(h.get("#movement-speed").textContent, "34.2 blocks/s · 123.1 km/h");
  assert.equal(h.get("#movement-facing").textContent, "Facing north-east · 45°");
  assert.equal(h.get("#movement-needle").style.transform, "rotate(45deg)");
  assert.equal(h.get("#movement-vertical").textContent, "↓ Falling 8.9 blocks/s");
  assert.equal(h.get("#movement-glider").textContent, "Elytra: 300/432 · about 5 min of flight left");
  assert.equal(slotParts(h.get("#movement-icon").children[0]).icon.src, "/icon/e0-e1.png");
});

test("the AFK panel times how long the player has been idle and lists non-zero statistics", async () => {
  const stored = { version: 1, tiles: [{ id: "afk", enabled: true, x: 0, y: 0, w: 6, h: 6 }] };
  const h = harness(defaultFetch(stored));
  await h.flush();
  h.sockets[0].message(initial(snapshot({ statistics: statistics([counter({ id: "minecraft:custom/minecraft:deaths",
    label: "Deaths", value: 0, session: 0, display: "0", sessionDisplay: "0" }), counter()]) })));
  assert.equal(h.get("#afk-timer").textContent, "—", "unknown without the mod's idle time");
  assert.equal(h.get("#afk-status").textContent, "Unavailable");
  h.sockets[0].message(update({ revision: 5, baseRevision: 4,
    motion: { ...details().motion, idleSince: Date.now() - 3_725_000 } }));
  assert.equal(h.get("#afk-timer").textContent, "1:02:05");
  assert.equal(h.get("#afk-status").textContent, "AFK");
  const lines = h.get("#afk-crawl").children;
  assert.ok(lines.length > 0, "a statistic is shown");
  assert.ok(lines.every(line => line.title === "Jumps: 40"), "only statistics above zero are shown");
  h.sockets[0].message(update({ revision: 6, baseRevision: 5,
    motion: { ...details().motion, idleSince: Date.now() - 2_000 } }));
  assert.equal(h.get("#afk-timer").textContent, "0:02");
  assert.equal(h.get("#afk-status").textContent, "Active");

  assert.equal(h.get("#afk-crawl").style.fontSize, "13px");
  assert.deepEqual(h.get("#afk-speed").children.map(option => option.textContent), ["Slow", "Normal", "Fast", "Very fast"]);
  setValue(h.get("#afk-font-size"), "20");
  setValue(h.get("#afk-speed"), "40");
  assert.equal(h.get("#afk-crawl").style.fontSize, "20px");
  assert.deepEqual(plain(h.run("layout.settings.afk")), { fontSize: 20, speed: 40, hidden: [] });
  h.get("#afk-crawl").children[0].children.at(-1).emit("click");
  assert.deepEqual(plain(h.run("layout.settings.afk.hidden")), ["minecraft:custom/minecraft:jump"], "× hides a statistic");
  assert.equal(h.get("#afk-crawl").children[0].textContent, "Every statistic is hidden.");
  const [, chip] = h.get("#afk-hidden").children;
  assert.equal(chip.textContent, "Jumps ×");
  chip.emit("click");
  assert.deepEqual(plain(h.run("layout.settings.afk.hidden")), [], "the chip shows it again");
  assert.throws(() => h.run(`normalizeSettings({ afk: { fontSize: 14 } })`), /Invalid afk settings/);
  assert.throws(() => h.run(`normalizeSettings({ afk: { speed: 25 } })`), /Invalid afk settings/);
});

test("experience shows XP/h for the chosen window and the time to the next level and next hundred", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  h.sockets[0].message(initial(snapshot()));
  assert.equal(h.get("#xp-level").textContent, "Level 5");
  assert.equal(h.get("#xp-rate").textContent, "720 XP/h");
  assert.equal(h.get("#xp-gained").textContent, "+12 XP in the last 1 min");
  assert.equal(h.get("#xp-next").textContent, "9 XP · 45 s");
  assert.equal(h.get("#xp-hundred-label").textContent, "Level 100");
  assert.equal(h.get("#xp-hundred").textContent, "30,907 XP · 42 h 56 min");
  assert.equal(h.get("#xp-window").textContent, "1 min");
  h.get("#xp-window").emit("click");
  assert.equal(h.get("#xp-window-menu").hidden, false);
  const choices = h.get("#xp-window-menu").children;
  assert.deepEqual(choices.map(choice => choice.textContent), ["10 s", "30 s", "1 min", "5 min", "10 min", "1 h"]);
  choices[5].emit("click");
  assert.equal(h.get("#xp-window-menu").hidden, true);
  assert.equal(h.get("#xp-rate").textContent, "90 XP/h");
  assert.equal(h.get("#xp-window").textContent, "1 h");
  await h.runTimers(400);
  assert.equal(JSON.parse(requests.filter(request => request.method === "PUT").at(-1).body).settings.xp.window, 3600);
});

test("performance shows the average and 1% low with a graph over the chosen window, and saves the window", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  h.sockets[0].message(initial(snapshot()));
  assert.equal(h.get("#performance-status").textContent, "60 FPS", "the badge shows the newest second");
  assert.equal(h.get("#performance-average").textContent, "57 fps");
  assert.equal(h.get("#performance-low").textContent, "24 fps");
  assert.equal(h.get("#performance-peak").textContent, "75 fps", "a rounded ceiling above the highest second");
  assert.equal(h.get("#performance-window").textContent, "1 min");
  const line = h.get("#performance-line").attributes.d;
  assert.match(line, /^M[\d.]+,[\d.]+(C[\d.,]+)+$/, "a smooth curve");
  assert.ok(line.endsWith(",1000,20"), `the newest point, 60 of 75 fps, is at the right edge: ${line.slice(-40)}`);
  assert.ok(h.get("#performance-area").attributes.d.endsWith("L1000,100L813.6,100Z"),
    "12 of 60 seconds fill the right fifth of the graph");
  assert.equal(h.get("#performance-low-line").hidden, false);
  assert.equal(h.get("#performance-low-line").attributes.y1, "68");

  const writes = h.get("#performance-line").attributes.d;
  h.sockets[0].message(update({ revision: 5, baseRevision: 4, motion: { ...details().motion, yaw: 90 } }));
  assert.equal(h.get("#performance-line").attributes.d, writes, "updates without new frame data keep the graph");

  h.get("#performance-window").emit("click");
  const choices = h.get("#performance-window-menu").children;
  assert.deepEqual(choices.map(choice => choice.textContent), ["10 s", "30 s", "1 min", "10 min"]);
  choices[0].emit("click");
  assert.equal(h.get("#performance-window-menu").hidden, true);
  assert.equal(h.get("#performance-window").textContent, "10 s");
  assert.ok(h.get("#performance-area").attributes.d.endsWith("L1000,100L-111.1,100Z"),
    "10 s fills the graph, with one clipped second past the left edge to slide in from");
  await h.runTimers(400);
  assert.equal(JSON.parse(requests.filter(request => request.method === "PUT").at(-1).body).settings.performance.window, 10);

  h.sockets[0].message(update({ revision: 6, baseRevision: 5, performance: { fps: [], windows:
    { 10: null, 30: null, 60: null, 600: null } } }));
  assert.equal(h.get("#performance-status").textContent, "Measuring");
  assert.equal(h.get("#performance-average").textContent, "—");
  assert.equal(h.get("#performance-line").attributes.d, "");
  h.sockets[0].message(update({ revision: 7, baseRevision: 6, ...unavailable() }));
  assert.equal(h.get("#performance-status").textContent, "Unavailable");
});

test("the performance graph averages long windows and its curve never overshoots the data", () => {
  const h = harness();
  const points = h.run(`performancePoints(Array.from({ length: 600 }, (_, i) => i % 2 ? 50 : 70), 600)`);
  assert.equal(points.length, 120, "10 minutes become one point per 5 seconds");
  assert.equal(points.at(-1).x, 1);
  assert.ok(points.every(point => point.y > 50 && point.y < 70), "noise is averaged out");
  assert.equal(JSON.stringify(h.run("performancePoints([30, 60], 10)")), '[{"x":0.8888888888888888,"y":30},{"x":1,"y":60}]');
  // Groups are cut at fixed sample numbers, so one more sample only changes the newest point.
  const before = h.run(`performancePoints(Array.from({ length: 600 }, (_, i) => i * 7 % 13), 600, 1000)`);
  const after = h.run(`performancePoints(Array.from({ length: 600 }, (_, i) => (i + 1) * 7 % 13), 600, 1001)`);
  assert.deepEqual(after.slice(-2, -1).map(point => point.y), before.slice(-1).map(point => point.y),
    "the finished group keeps its average as the graph scrolls");
  assert.equal(after.at(-1).y, 600 * 7 % 13, "the newest group starts afresh with just the newest sample");
  assert.equal(h.run("newSamples([1, 2, 3], [2, 3, 4])"), 1);
  assert.equal(h.run("newSamples([1, 2], [1, 2, 3, 4])"), 2);
  assert.equal(h.run("newSamples([1, 2, 3], [1, 2, 3])"), 0);
  assert.equal(h.run("newSamples([1, 2, 3], [9])"), 1, "nothing in common reads as all new");
  // A spike between flat runs: a plain cubic would dip below the flat part; the monotone curve stays within it.
  const path = h.run(`smoothPath([{ x: 0, y: 90 }, { x: 10, y: 90 }, { x: 20, y: 10 }, { x: 30, y: 90 }, { x: 40, y: 90 }])`);
  const ys = path.slice(1).split(/[MC]/).join(",").split(",").filter((_, index) => index % 2).map(Number);
  assert.ok(ys.every(y => y >= 10 && y <= 90), `control points stay inside the data range: ${path}`);
  assert.equal(h.run("smoothPath([])"), "");
  assert.equal(h.run("graphPeak([{ x: 1, y: 144 }])"), 200);
  assert.equal(h.run("graphPeak([{ x: 1, y: 0 }])"), 15);
});

test("experience goals take a custom level and show the XP and time still needed", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  h.sockets[0].message(initial(snapshot()));
  assert.equal(h.get("#xp-goals").hidden, true, "no goals by default");
  h.get("#xp-settings").emit("click");
  assert.equal(h.get("#xp-form").hidden, false);
  for (const value of ["0", "2.5", "10001"]) {
    h.get("#xp-goal").value = value;
    h.get("#xp-form").emit("submit");
    assert.match(h.get("#xp-goal-error").textContent, /whole level/);
  }
  for (const value of ["10", "3", "10"]) {
    h.get("#xp-goal").value = value;
    h.get("#xp-form").emit("submit");
  }
  assert.equal(h.get("#xp-goal-error").textContent, "");
  assert.equal(h.get("#xp-goal").value, "");
  assert.deepEqual(plain(h.run("layout.settings.xp.goals")), [3, 10], "sorted without duplicates");
  const rows = () => h.get("#xp-goals").children.map(row => row.textContent);
  assert.equal(h.get("#xp-goals").hidden, false);
  assert.deepEqual(rows(), ["Goal · level 3Reached", "Goal · level 1097 XP · 8 min"]);
  assert.equal(h.get("#xp-goal-list").textContent, "Goals: Level 3 ×Level 10 ×");
  h.get("#xp-goal-list").children[1].emit("click");
  assert.deepEqual(rows(), ["Goal · level 1097 XP · 8 min"]);
  await h.runTimers(400);
  assert.deepEqual(JSON.parse(requests.filter(request => request.method === "PUT").at(-1).body).settings.xp.goals, [10]);
});

test("recent pickups list newest first with source, expire, and can hide an item", async () => {
  const h = harness();
  await h.flush();
  const pickup = (id, name, source, count, at = now()) => ({ id, at, source, count,
    item: item({ name, itemId: `minecraft:${name.toLowerCase()}`, count: 1 }) });
  h.sockets[0].message(initial(snapshot({ pickups: [pickup(1, "Dirt", "Picked up", 3, now() - 60_000),
    pickup(2, "Cobblestone", "Picked up", 23), pickup(3, "Diamond", "from Chest", 2), pickup(4, "Torch", "Placed", -3)] })));
  const rows = () => h.get("#pickups-list").children;
  assert.deepEqual(rows().map(row => row.children[1].textContent),
    ["−3 TorchPlaced · now", "+2 Diamondfrom Chest · now", "+23 CobblestonePicked up · now"],
    "older than the 30 s default lifetime is hidden");
  assert.deepEqual(rows().map(row => row.classList.contains("loss")), [true, false, false], "removed items are marked");
  rows()[1].children[2].emit("click");
  assert.deepEqual(rows().map(row => row.children[1].children[0].textContent), ["−3 Torch", "+23 Cobblestone"]);
  assert.deepEqual(plain(h.run("layout.settings.pickups.ignored")), ["minecraft:diamond"]);
});

test("shulker boxes open a window over the dashboard that can be pinned and saved", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  const slots = [shulker(), ...inventory().slots.slice(1)];
  h.sockets[0].message(initial(snapshot({ inventory: { ...inventory(), slots,
    equipment: { ...inventory().equipment, mainhand: slots[0] } } })));
  const placement = h.get("#tile-inventory").style.getPropertyValue("--grid-row");
  hotbar(h)[0].emit("click", { clientX: 50, clientY: 60 });
  const windows = () => h.get("#windows").children;
  assert.equal(windows().length, 1);
  const [head, , grid] = windows()[0].children;
  assert.equal(head.children[0].textContent, "Shulker Box");
  assert.equal(grid.children.length, 27);
  assert.equal(slotParts(grid.children[0]).fallback.textContent, "DI");
  assert.equal(h.get("#tile-inventory").style.getPropertyValue("--grid-row"), placement, "tiles do not move");
  h.events.pointerdown({ target: {} });
  assert.equal(windows().length, 0, "clicking elsewhere closes an unpinned window");
  hotbar(h)[0].emit("click", { clientX: 50, clientY: 60 });
  windows()[0].children[0].children[1].emit("click");
  h.events.pointerdown({ target: {} });
  assert.equal(windows().length, 1, "a pinned window stays");
  await h.runTimers(400);
  assert.deepEqual(JSON.parse(requests.filter(request => request.method === "PUT").at(-1).body).pinned,
    [{ source: "inventory", slot: 0, x: 62, y: 72 }]);
  h.sockets[0].message(update({ inventory: { slots: [{ index: 0, item: empty() }], equipment: { mainhand: empty() } } }));
  assert.match(windows()[0].children[1].textContent, /Not in your inventory/);
  assert.equal(windows()[0].children[2].children.length, 27, "the last contents stay visible");
});

test("a window pinned in the saved layout can be closed and unpinned", async () => {
  const requests = [];
  const stored = { version: 2, tiles: [{ id: "inventory", enabled: true, x: 0, y: 0, w: 12, h: 6 }],
    pinned: [{ source: "accessory", slot: 0, x: 240, y: 100 }, { source: "accessory", slot: 1, x: 260, y: 120 }] };
  const h = harness(defaultFetch(stored, requests));
  await h.flush();
  const backpack = item({ itemId: "sophisticatedbackpacks:backpack", name: "Backpack", count: 1, maxCount: 1,
    contents: [item({ name: "Blaze Rod" })] });
  h.sockets[0].message(initial(snapshot({ inventory: { ...inventory(), accessories: [backpack, backpack] } })));
  const windows = () => h.get("#windows").children;
  assert.equal(windows().length, 2);
  windows()[0].children[0].children[2].emit("click");
  assert.equal(windows().length, 1, "× closes a window that came from the saved layout");
  windows()[0].children[0].children[1].emit("click");
  await h.runTimers(400);
  assert.deepEqual(JSON.parse(requests.filter(request => request.method === "PUT").at(-1).body).pinned, [],
    "closing one and unpinning the other leaves nothing pinned");
  h.events.pointerdown({ target: {} });
  assert.equal(windows().length, 0, "the unpinned window closes like any other");
});

test("a backpack whose contents are not known yet opens a window that says so", async () => {
  const h = harness();
  await h.flush();
  const backpack = item({ itemId: "sophisticatedbackpacks:backpack", name: "Backpack", count: 1, maxCount: 1,
    contentsUnknown: true, contents: [] });
  const slots = [backpack, ...inventory().slots.slice(1)];
  h.sockets[0].message(initial(snapshot({ inventory: { ...inventory(), slots,
    equipment: { ...inventory().equipment, mainhand: backpack } } })));
  hotbar(h)[0].emit("click", { clientX: 50, clientY: 60 });
  const windows = () => h.get("#windows").children;
  assert.equal(windows().length, 1);
  assert.equal(windows()[0].children[0].children[0].textContent, "Backpack");
  assert.match(windows()[0].children[1].textContent, /not known yet/);
  assert.equal(windows()[0].children[2].children.filter(slot => !slot.hidden).length, 0, "no empty grid is shown");
  const seen = { ...backpack, contentsUnknown: false, contents: [item({ name: "Diamond", itemId: "minecraft:diamond" })] };
  h.sockets[0].message(update({ inventory: { slots: [{ index: 0, item: seen }], equipment: { mainhand: seen } } }));
  assert.equal(windows()[0].children[1].textContent, "");
  assert.equal(slotParts(windows()[0].children[2].children[0]).fallback.textContent, "DI");
});

test("accessory slots show under the inventory and a worn backpack opens a live window", async () => {
  const h = harness();
  await h.flush();
  const row = h.get("#inventory-accessories");
  h.sockets[0].message(initial(snapshot()));
  assert.equal(row.hidden, true, "no row while nothing is worn");
  const ring = item({ itemId: "artifacts:gold_ring", name: "Gold Ring", count: 1, maxCount: 1 });
  const backpack = (contents) => item({ itemId: "sophisticatedbackpacks:backpack", name: "Backpack", count: 1,
    maxCount: 1, contents });
  h.sockets[0].message(update({ inventory: { accessories: [ring, backpack([item({ name: "Diamond" })])] } }));
  assert.equal(row.hidden, false);
  const shown = row.children.filter(slot => !slot.hidden);
  assert.equal(shown.length, 2);
  shown[0].emit("click", { clientX: 50, clientY: 60 });
  const windows = () => h.get("#windows").children;
  assert.equal(windows().length, 0, "a ring has no window");
  shown[1].emit("click", { clientX: 50, clientY: 60 });
  assert.equal(windows().length, 1);
  assert.equal(slotParts(windows()[0].children[2].children[0]).fallback.textContent, "DI");
  h.sockets[0].message(update({ baseRevision: 7, revision: 8, capturedAt: 102,
    inventory: { accessories: [ring, backpack([item({ name: "Emerald" })])] } }));
  assert.equal(slotParts(windows()[0].children[2].children[0]).fallback.textContent, "EM", "the window follows changes");
  for (const bad of [[empty()], Array.from({ length: 33 }, () => ring), "ring"]) {
    assert.throws(() => h.apply(snapshot(), update({ inventory: { accessories: bad } })), "accessories are validated");
  }
});

test("the Personal backpack panel shows the worn backpack's slots, only on Minecraft 1.21.1", async () => {
  const chip = h => h.get("#tile-toggles").children.find(element => element.textContent === "Personal backpack");
  const modern = harness();
  await modern.flush();
  modern.sockets[0].message({ ...initial(snapshot()), modVersion: "0.12+26.1.2" });
  assert.equal(chip(modern).hidden, true, "no Personal backpack panel on 26.1.2");
  assert.equal(modern.get("#tile-backpack").hidden, true);

  const h = harness();
  await h.flush();
  const backpack = item({ itemId: "sophisticatedbackpacks:backpack", name: "Iron Backpack", count: 1, maxCount: 1,
    contents: [item({ name: "Diamond" }), empty(), item({ name: "Emerald" }), ...Array.from({ length: 51 }, empty)] });
  h.sockets[0].message({ ...initial(snapshot({ inventory: { ...inventory(), accessories: [backpack] } })),
    modVersion: "0.12+1.21.1" });
  assert.equal(chip(h).hidden, false, "available on 1.21.1");
  assert.equal(h.get("#backpack-status").textContent, "Iron Backpack");
  assert.equal(h.get("#backpack-message").hidden, true);
  const slots = h.get("#backpack-grid").children.filter(slot => !slot.hidden);
  assert.equal(slots.length, 54, "every slot of the backpack, empty ones in place");
  assert.equal(slotParts(slots[0]).fallback.textContent, "DI");
  assert.equal(slotParts(slots[2]).fallback.textContent, "EM");
  h.sockets[0].message(update({ inventory: { accessories: [] } }));
  assert.equal(h.get("#backpack-status").textContent, "None worn");
  assert.match(h.get("#backpack-message").textContent, /Wear a backpack/);
  assert.equal(h.get("#backpack-grid").children.filter(slot => !slot.hidden).length, 0);
});

const IRON_PACK = "123e4567-e89b-12d3-a456-426614174000";
const GOLD_PACK = "123e4567-e89b-12d3-a456-426614174001";

function backpacks(overrides = {}) {
  const now = Date.now();
  return { source: "world", last: IRON_PACK, list: [
    { uuid: IRON_PACK, name: "Iron Backpack", kind: "backpack", position: null, player: "Steve", openedAt: now - 120_000,
      icon: "e0-iron",
      items: ["minecraft:diamond"], filled: 1, slots: 27 },
    { uuid: GOLD_PACK, name: "", kind: "backpack", position: null, player: null, openedAt: null, icon: null,
      items: ["minecraft:ender_pearl", "minecraft:emerald"], filled: 2, slots: 54 }
  ], shown: [{ uuid: IRON_PACK, name: "Iron Backpack", kind: "backpack", position: null, contentsUnknown: false,
    contents: [item({ itemId: "minecraft:diamond", name: "Diamond" }), ...Array.from({ length: 26 }, empty)] }],
  ...overrides };
}

test("backpacks are validated like the Java model", () => {
  const h = harness();
  const valid = backpacks();
  assert.deepEqual(plain(h.apply(undefined, initial(snapshot({ backpacks: valid }))).backpacks), valid);
  assert.equal(h.apply(undefined, initial()).backpacks, null, "null without the backpack mod");
  const entry = valid.list[0];
  const shown = valid.shown[0];
  const place = { dimension: "minecraft:the_nether", x: -30_000_000, y: -2048, z: 30_000_000 };
  const storage = { ...valid, list: [{ ...entry, kind: "storage", position: place }],
    shown: [{ ...shown, kind: "storage", position: { ...place, y: 2048 } }] };
  assert.deepEqual(plain(h.apply(undefined, initial(snapshot({ backpacks: storage }))).backpacks), storage);
  const { kind: _kind, ...noKind } = entry;
  const { position: _position, ...noPosition } = shown;
  for (const bad of [{ ...valid, source: "server" }, { ...valid, last: "LAST" },
    { ...valid, list: [{ ...entry, uuid: "123E4567-E89B-12D3-A456-426614174000" }] },
    { ...valid, list: Array.from({ length: 257 }, () => entry) },
    { ...valid, shown: Array.from({ length: 9 }, () => shown) },
    { ...valid, list: [{ ...entry, name: "x".repeat(257) }] },
    { ...valid, list: [{ ...entry, player: "" }] }, { ...valid, list: [{ ...entry, filled: 129 }] },
    { ...valid, list: [{ ...entry, items: ["Diamond"] }] },
    { ...valid, list: [{ ...entry, items: Array.from({ length: 65 }, () => "minecraft:stone") }] },
    { ...valid, shown: [{ ...shown, contents: Array.from({ length: 129 }, empty) }] },
    { ...valid, shown: [{ ...shown, contentsUnknown: true }] },
    { ...valid, shown: [{ ...shown, contents: [item({ contents: [] })] }] },
    { ...valid, list: [noKind] }, { ...valid, shown: [noPosition] }, { ...valid, list: [{ ...entry, kind: "chest" }] },
    { ...valid, shown: [{ ...shown, kind: "Storage" }] },
    ...[{ ...place, x: 30_000_001 }, { ...place, y: 2049 }, { ...place, z: -30_000_001 }, { ...place, x: 1.5 },
      { ...place, y: "64" }, { ...place, dimension: "Overworld" }, { x: 0, y: 0, z: 0 }, "0 64 0", []]
      .flatMap(position => [{ ...valid, list: [{ ...entry, kind: "storage", position }] },
        { ...valid, shown: [{ ...shown, kind: "storage", position }] }]),
    "none", undefined]) {
    assert.throws(() => h.apply(undefined, initial(snapshot({ backpacks: bad }))), JSON.stringify(bad)?.slice(0, 200));
  }
});

test("the Backpacks panel lists, searches and shows the selected backpack, only on Minecraft 1.21.1", async () => {
  const chip = h => h.get("#tile-toggles").children.find(element => element.textContent === "Backpacks");
  const modern = harness();
  await modern.flush();
  modern.sockets[0].message({ ...initial(snapshot()), modVersion: "0.12+26.1.2" });
  assert.equal(chip(modern).hidden, true, "no Backpacks panel on 26.1.2");
  assert.equal(modern.get("#tile-backpacks").hidden, true);

  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  const pearl = { id: "minecraft:ender_pearl", name: "Ender Pearl", icon: null };
  h.sockets[0].message({ ...initial(snapshot({ registries: registries({ items: [pearl] }) })),
    modVersion: "0.12+1.21.1" });
  assert.equal(chip(h).hidden, false, "available on 1.21.1");
  assert.equal(h.get("#backpacks-message").textContent, "Needs Sophisticated Backpacks.");
  assert.equal(h.get("#backpacks-status").textContent, "Unavailable");

  h.sockets[0].message(update({ backpacks: backpacks() }));
  const rows = () => h.get("#backpacks-list").children;
  const names = () => rows().map(row => row.children[0].textContent);
  const visible = () => h.get("#backpacks-grid").children.filter(slot => !slot.hidden);
  assert.deepEqual(rows().map(row => row.children.map(part => part.textContent)),
    [["Iron Backpack", "1/27", "Steve · opened 2m ago"], ["Backpack", "2/54", ""]]);
  assert.deepEqual(rows().map(row => row.attributes["aria-pressed"]), ["true", "false"], "the last opened is selected");
  assert.equal(h.get("#backpacks-last").attributes["aria-pressed"], "true");
  assert.equal(h.get("#backpacks-status").textContent, "Iron Backpack");
  assert.equal(h.get("#backpacks-message").hidden, true);
  assert.equal(visible().length, 27);
  assert.equal(slotParts(visible()[0]).fallback.textContent, "DI");
  assert.equal(h.get("#backpacks-note").hidden, true, "singleplayer lists every backpack");

  const search = text => {
    h.get("#backpacks-search").value = text;
    h.get("#backpacks-search").emit("input");
  };
  search("steve");
  assert.deepEqual(names(), ["Iron Backpack"], "by player");
  search("Iron");
  assert.deepEqual(names(), ["Iron Backpack"], "by name");
  search("ender pearl");
  assert.deepEqual(names(), ["Backpack"], "by item name from the registries");
  search("minecraft:emerald");
  assert.deepEqual(names(), ["Backpack"], "by item id");
  search("");
  assert.equal(rows().length, 2);

  rows()[1].emit("click");
  assert.equal(h.run("displaySettings().backpacks.selected"), GOLD_PACK);
  assert.equal(h.get("#backpacks-last").attributes["aria-pressed"], "false");
  assert.deepEqual(rows().map(row => row.attributes["aria-pressed"]), ["false", "true"]);
  assert.equal(h.get("#backpacks-status").textContent, "Backpack");
  assert.equal(h.get("#backpacks-message").textContent, "Loading…", "until the game sends its contents");
  assert.equal(visible().length, 0);

  const gold = contents => ({ uuid: GOLD_PACK, name: "", kind: "backpack", position: null, contentsUnknown: false,
    contents: [...contents, ...Array.from({ length: 54 - contents.length }, empty)] });
  h.sockets[0].message(update({ baseRevision: 7, revision: 8, capturedAt: 102,
    backpacks: backpacks({ shown: [...backpacks().shown, gold([item({ itemId: "minecraft:emerald", name: "Emerald" })])] }) }));
  assert.equal(h.get("#backpacks-message").hidden, true);
  assert.equal(visible().length, 54);
  assert.equal(slotParts(visible()[0]).fallback.textContent, "EM");
  h.sockets[0].message(update({ baseRevision: 8, revision: 9, capturedAt: 103,
    backpacks: backpacks({ shown: [gold([empty(), item({ itemId: "minecraft:ender_pearl", name: "Ender Pearl" })])] }) }));
  assert.equal(slotParts(visible()[1]).fallback.textContent, "EP", "follows every snapshot");
  h.sockets[0].message(update({ baseRevision: 9, revision: 10, capturedAt: 104,
    backpacks: backpacks({ source: "remembered", shown: [{ ...gold([]), contents: [], contentsUnknown: true }] }) }));
  assert.equal(h.get("#backpacks-message").textContent, "Contents not known yet. Open the backpack once in game.");
  assert.equal(h.get("#backpacks-note").hidden, false, "servers list only opened backpacks");
  assert.equal(visible().length, 0);

  h.get("#backpacks-last").emit("click");
  assert.equal(h.run("displaySettings().backpacks.selected"), "last");
  assert.equal(h.get("#backpacks-status").textContent, "Iron Backpack");
  assert.equal(h.get("#backpacks-message").textContent, "Loading…", "the last opened isn't in this sample");
  await h.runTimers(400);
  assert.equal(savedLayout(requests).settings.backpacks.selected, "last");

  h.sockets[0].message(update({ baseRevision: 10, revision: 11, capturedAt: 105,
    backpacks: { source: "world", last: null, list: [], shown: [] } }));
  assert.equal(h.get("#backpacks-message").textContent, "No backpacks found yet.");
  assert.equal(h.get("#backpacks-status").textContent, "None");
  assert.equal(rows().length, 0);
});

test("the backpack list folds away behind ☰ once a backpack is shown, and big counts are shortened", async () => {
  const h = harness();
  await h.flush();
  const bigStack = item({ itemId: "minecraft:cobblestone", name: "Cobblestone", count: 2_300_000, maxCount: 64 });
  const counts = [bigStack, item({ count: 3923 }), item({ count: 42_373 }), item({ count: 999 }), item({ count: 1000 })];
  const valid = backpacks({ last: null, shown: [] });
  h.sockets[0].message({ ...initial(snapshot({ backpacks: valid })), modVersion: "0.12+1.21.1" });
  const picker = h.get("#backpacks-picker");
  assert.equal(picker.hidden, false, "the list shows while nothing is picked");
  h.get("#backpacks-list").children[0].emit("click");
  assert.equal(picker.hidden, true, "picking a backpack folds the list away");
  assert.equal(h.get("#backpacks-pick").attributes["aria-expanded"], "false");
  h.get("#backpacks-pick").emit("click");
  assert.equal(picker.hidden, false, "☰ brings the search and list back");
  h.get("#backpacks-pick").emit("click");
  assert.equal(picker.hidden, true, "and folds them away again");
  h.get("#backpacks-pick").emit("click");
  h.get("#backpacks-last").emit("click");
  assert.equal(picker.hidden, true, "Last opened folds the list away too");

  h.sockets[0].message(update({ backpacks: { ...valid, last: IRON_PACK, shown: [{ ...backpacks().shown[0],
    contents: counts }] } }));
  const shown = h.get("#backpacks-grid").children.filter(slot => !slot.hidden).map(slot => slotParts(slot).count.textContent);
  assert.deepEqual(shown, ["2.3M", "3.9K", "42K", "999", "1K"], "shortened, rounded down");
  h.get("#backpacks-grid").children[0].emit("pointerenter", { clientX: 1, clientY: 1 });
  assert.match(h.get("#tooltip").textContent, /× 2,300,000/, "the tooltip gives the exact count");
});

test("the Backpacks panel's selection is a validated setting", () => {
  const h = harness();
  const normalize = value => h.run(`normalizeSettings(${JSON.stringify(value)})`);
  assert.equal(normalize({}).backpacks.selected, "last");
  assert.equal(normalize({ backpacks: { selected: GOLD_PACK } }).backpacks.selected, GOLD_PACK);
  for (const id of ["backpacks", "backpacks2", "backpacks3", "backpacks4"]) {
    assert.equal(normalize({})[id].selected, "last", id);
    assert.equal(normalize({ [id]: { selected: GOLD_PACK } })[id].selected, GOLD_PACK, id);
    for (const bad of ["LAST", "123e4567", GOLD_PACK.toUpperCase(), 7, null]) {
      assert.throws(() => normalize({ [id]: { selected: bad } }), `${id} ${bad}`);
    }
  }
  const backpacks3 = h.run(`normalizeLayout({ version: 2, tiles: [], rules: [{ id: "r", name: "R", enabled: true,
    when: [], then: [{ do: "set", panel: "backpacks3", setting: "selected", value: "${GOLD_PACK}" }] }] })`);
  assert.equal(backpacks3.rules[0].then[0].value, GOLD_PACK, "a rule can pick Backpacks 3's backpack");
});

test("Backpacks 2 to 4 are offered on 1.21.1 only, and each panel shows its own backpack, search and fold", async () => {
  const extra = ["Backpacks", "Backpacks 2", "Backpacks 3", "Backpacks 4"];
  const chips = h => h.get("#tile-toggles").children.filter(element => extra.includes(element.textContent));
  const modern = harness();
  await modern.flush();
  modern.sockets[0].message({ ...initial(snapshot()), modVersion: "0.12+26.1.2" });
  assert.deepEqual(chips(modern).map(chip => chip.hidden), [true, true, true, true], "none on 26.1.2");

  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  h.sockets[0].message({ ...initial(snapshot({ backpacks: backpacks() })), modVersion: "0.12+1.21.1" });
  assert.deepEqual(chips(h).map(chip => [chip.textContent, chip.hidden]),
    extra.map(label => [label, false]), "four Backpacks panels on 1.21.1");
  assert.deepEqual(plain(h.run("defaultLayout().tiles.filter(tile => tile.id.startsWith('backpacks'))")), [
    { id: "backpacks", enabled: false, x: 6, y: 43, w: 6, h: 8 }, { id: "backpacks2", enabled: false, x: 0, y: 51, w: 6, h: 8 },
    { id: "backpacks3", enabled: false, x: 6, y: 51, w: 6, h: 8 }, { id: "backpacks4", enabled: false, x: 0, y: 59, w: 6, h: 8 }]);

  h.get("#backpacks2-list").children[1].emit("click");
  assert.equal(h.run("displaySettings().backpacks2.selected"), GOLD_PACK);
  assert.equal(h.run("displaySettings().backpacks.selected"), "last", "the first panel keeps its own pick");
  const gold = { uuid: GOLD_PACK, name: "", kind: "backpack", position: null, contentsUnknown: false,
    contents: [item({ itemId: "minecraft:emerald", name: "Emerald" }), ...Array.from({ length: 53 }, empty)] };
  h.sockets[0].message(update({ backpacks: backpacks({ shown: [...backpacks().shown, gold] }) }));
  const visible = id => h.get(`#${id}-grid`).children.filter(slot => !slot.hidden);
  assert.equal(h.get("#backpacks-status").textContent, "Iron Backpack");
  assert.equal(h.get("#backpacks2-status").textContent, "Backpack");
  assert.equal(visible("backpacks").length, 27, "two backpacks at once");
  assert.equal(visible("backpacks2").length, 54);
  assert.equal(slotParts(visible("backpacks2")[0]).fallback.textContent, "EM");

  assert.equal(h.get("#backpacks2-picker").hidden, true, "picking folds only that panel's list");
  assert.equal(h.get("#backpacks-picker").hidden, true, "the first panel shows the last opened, folded");
  h.get("#backpacks-pick").emit("click");
  assert.equal(h.get("#backpacks-picker").hidden, false);
  assert.equal(h.get("#backpacks2-picker").hidden, true, "folds are per panel");
  h.get("#backpacks-search").value = "iron";
  h.get("#backpacks-search").emit("input");
  assert.equal(h.get("#backpacks-list").children.length, 1);
  assert.equal(h.get("#backpacks2-list").children.length, 2, "searches are per panel");
  await h.runTimers(400);
  const saved = savedLayout(requests).settings;
  assert.deepEqual([saved.backpacks.selected, saved.backpacks2.selected, saved.backpacks3.selected], ["last", GOLD_PACK, "last"]);
});

test("placed storages are listed with a Storage tag and coordinates, and found by both", async () => {
  const h = harness();
  await h.flush();
  const STORAGE = "323e4567-e89b-12d3-a456-426614174000";
  const chest = { uuid: STORAGE, name: "Copper Chest", kind: "storage",
    position: { dimension: "minecraft:overworld", x: 120, y: 64, z: -340 }, player: null, openedAt: null, icon: null,
    items: ["minecraft:cobblestone"], filled: 3, slots: 45 };
  h.sockets[0].message({ ...initial(snapshot({ backpacks: backpacks({ list: [...backpacks().list, chest] }) })),
    modVersion: "0.12+1.21.1" });
  const rows = () => h.get("#backpacks-list").children;
  assert.deepEqual(rows()[2].children.map(part => part.textContent), ["Copper Chest", "3/45", "Storage · 120, 64, -340"]);
  const search = text => {
    h.get("#backpacks-search").value = text;
    h.get("#backpacks-search").emit("input");
    return rows().map(row => row.children[0].textContent);
  };
  assert.deepEqual(search("storage"), ["Copper Chest"], "by the word storage");
  assert.deepEqual(search("64, -340"), ["Copper Chest"], "by coordinates");
  assert.deepEqual(search("-340"), ["Copper Chest"]);
});

test("backpacks can be renamed on the dashboard only, and clearing the name brings the game's back", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  h.sockets[0].message({ ...initial(snapshot({ backpacks: backpacks() })), modVersion: "0.12+1.21.1" });
  const rename = h.get("#backpacks-rename");
  const input = h.get("#backpacks-name");
  assert.equal(rename.hidden, false, "the shown backpack can be renamed");
  assert.equal(input.hidden, true);
  rename.emit("click");
  assert.equal(input.hidden, false);
  assert.equal(h.get("#backpacks-status").hidden, true);
  assert.equal(input.value, "Iron Backpack", "starts from the game's name");
  input.value = "Ore bag";
  input.emit("keydown", { key: "Escape" });
  assert.equal(input.hidden, true, "Escape cancels");
  assert.equal(h.get("#backpacks-status").textContent, "Iron Backpack");

  rename.emit("click");
  input.value = "  Ore bag ";
  input.emit("keydown", { key: "Enter" });
  input.emit("blur");
  assert.equal(h.get("#backpacks-status").textContent, "Ore bag");
  assert.equal(h.get("#backpacks-status").hidden, false);
  assert.equal(h.get("#backpacks-list").children[0].children[0].textContent, "Ore bag", "the row shows it");
  assert.equal(h.get("#backpacks2-status").textContent, "Ore bag", "every panel shows it");
  await h.runTimers(400);
  assert.deepEqual(savedLayout(requests).backpackNames, { [IRON_PACK]: "Ore bag" });
  for (const [text, found] of [["ore bag", 1], ["iron backpack", 1], ["nothing", 0]]) {
    h.get("#backpacks2-search").value = text;
    h.get("#backpacks2-search").emit("input");
    assert.equal(h.get("#backpacks2-list").children.length, found, text);
  }

  rename.emit("click");
  input.value = "";
  input.emit("blur");
  assert.equal(h.get("#backpacks-status").textContent, "Iron Backpack", "an empty name removes the nickname");
  await h.runTimers(400);
  assert.deepEqual(savedLayout(requests).backpackNames, {});
});

test("backpack nicknames are validated", () => {
  const h = harness();
  const normalize = value => h.run(`normalizeLayout(${JSON.stringify({ version: 2, tiles: [], ...value })})`);
  assert.deepEqual(plain(normalize({}).backpackNames), {});
  assert.deepEqual(plain(normalize({ backpackNames: { [IRON_PACK]: "x".repeat(64) } }).backpackNames),
    { [IRON_PACK]: "x".repeat(64) });
  const many = Object.fromEntries(Array.from({ length: 257 }, (_, index) =>
    [`123e4567-e89b-12d3-a456-${String(index).padStart(12, "0")}`, "Bag"]));
  for (const bad of [{ [IRON_PACK.toUpperCase()]: "Bag" }, { last: "Bag" }, { [IRON_PACK]: "" },
    { [IRON_PACK]: "x".repeat(65) }, { [IRON_PACK]: 7 }, [], "names", many]) {
    assert.throws(() => normalize({ backpackNames: bad }), JSON.stringify(bad).slice(0, 80));
  }
});

test("villager trades are searchable, navigable with height arrows and can be forgotten", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  const farmer = villager({ uuid: "223e4567-e89b-12d3-a456-426614174000", profession: "minecraft:farmer",
    professionName: "Farmer", x: 500, z: 500, trades: [{ costA: item({ name: "Wheat", count: 20 }), costB: null,
      result: item({ name: "Emerald", count: 1 }), uses: 12, maxUses: 12 }] });
  h.sockets[0].message(initial(snapshot({ villagers: [farmer, villager()] })));
  const list = h.get("#villager-list");
  assert.equal(list.children.length, 2);
  assert.match(list.children[0].textContent, /Librarian · Journeyman.*26 m S/, "nearest first");
  assert.match(list.children[0].textContent, /Mending I/);
  assert.match(list.children[1].textContent, /Out of stock/);
  h.get("#villager-search").value = "mending";
  h.get("#villager-search").emit("input");
  assert.equal(list.children.length, 1);
  list.children[0].children[0].children[2].emit("click");
  const nav = h.get("#villager-nav");
  assert.equal(nav.hidden, false);
  assert.match(nav.textContent, /▲ 16 blocks up/, "more than 5 blocks above shows an up arrow");
  list.children[0].children[0].children[3].emit("click");
  await h.flush();
  assert.equal(requests.at(-1).url, "/api/villagers/123e4567-e89b-12d3-a456-426614174000");
  assert.equal(requests.at(-1).method, "DELETE");
  assert.equal(nav.hidden, true);
});

test("a new advancement pops up for the configured time, but old ones do not", async () => {
  const h = harness();
  await h.flush();
  h.sockets[0].message(initial(snapshot({ history: history({ events: [
    { id: 1, timestamp: 100, category: "advancement", label: "Advancement made: Old", details: "" }] }) })));
  assert.equal(h.get("#advancement-popup").hidden, true);
  h.sockets[0].message(update({ history: { sessionId: 1, active: true, firstId: 1, upsert: [
    { id: 2, timestamp: 200, category: "advancement", label: "Goal reached: Hot Stuff", details: "Fill a bucket with lava" }] } }));
  assert.equal(h.get("#advancement-popup").hidden, false);
  assert.match(h.get("#advancement-popup").textContent, /Hot Stuff/);
  assert.equal([...h.timers.values()].some(timer => timer.delay === 10_000), true);
});

test("advancements list shows tab progress, closest first, and hides secrets as ???", async () => {
  const h = harness();
  await h.flush();
  const entry = (id, overrides) => ({ id: `minecraft:adventure/${id}`, tab: "minecraft:adventure/root", title: id,
    description: `Do ${id}`, frame: "task", icon: "e0-aa", foil: false, hidden: false, done: false, doneAt: null,
    criteriaDone: 0, criteriaTotal: 1, remaining: [], ...overrides });
  h.sockets[0].message(initial(snapshot({ advancements: { tabs: [{ id: "minecraft:adventure/root", title: "Adventure",
    icon: "e0-aa", foil: false, done: 1, total: 4 }], entries: [
    entry("done", { done: true, criteriaDone: 1 }), entry("adventuring_time", { criteriaDone: 40, criteriaTotal: 53,
      remaining: ["Badlands", "Cherry grove"] }), entry("monster_hunter", { criteriaDone: 10, criteriaTotal: 35 }),
    entry("secret", { hidden: true })] } })));
  assert.equal(h.get("#advancements-status").textContent, "1 / 4");
  assert.match(h.get("#advancement-tabs").textContent, /Adventure1\/4/);
  const rows = h.get("#advancement-list").children;
  assert.deepEqual(rows.map(row => row.children[0].children[1].textContent), ["adventuring_time", "monster_hunter", "???"]);
  assert.equal(rows[0].children[2].textContent, "BadlandsCherry grove");
  assert.equal(rows[2].children[1].textContent, "Hidden advancement: keep playing to reveal it.");
});

test("advancements show an All total above the tabs, and pinned ones go to the top of the list", async () => {
  const h = harness();
  await h.flush();
  const entry = (tab, id, overrides) => ({ id: `minecraft:${tab}/${id}`, tab: `minecraft:${tab}/root`, title: id,
    description: "", frame: "task", icon: "e0-aa", foil: false, hidden: false, done: false, doneAt: null,
    criteriaDone: 0, criteriaTotal: 1, remaining: [], ...overrides });
  h.sockets[0].message(initial(snapshot({ advancements: { tabs: [
    { id: "minecraft:adventure/root", title: "Adventure", icon: "e0-aa", foil: false, done: 1, total: 2 },
    { id: "minecraft:nether/root", title: "Nether", icon: "e0-aa", foil: false, done: 0, total: 2 }], entries: [
    entry("adventure", "done", { done: true, criteriaDone: 1 }), entry("adventure", "close", { criteriaDone: 3, criteriaTotal: 4 }),
    entry("nether", "far", { criteriaDone: 1, criteriaTotal: 10 }), entry("nether", "start")] } })));
  const tabs = h.get("#advancement-tabs").children;
  assert.equal(tabs.length, 3);
  assert.match(tabs[0].textContent, /^All1\/4$/);
  const titles = () => h.get("#advancement-list").children.map(row => row.children[0].children[1].textContent);
  assert.deepEqual(titles(), ["close", "far", "start"]);
  h.get("#advancement-list").children[2].children[0].children[3].emit("click");
  await h.flush();
  assert.deepEqual(titles(), ["start", "close", "far"]);
  assert.equal(h.get("#advancement-list").children[0].dataset.pinned, "true");
});

test("a rules-only tile keeps its space and appears when a converted v1 rule matches", async () => {
  const requests = [];
  const tiles = plain(harness().run("defaultLayout().tiles"))
    .map(tile => tile.id === "movement" ? { ...tile, rulesOnly: true } : tile);
  const stored = { version: 1, tiles, rules: [{ id: "rule-1", name: "Nether", enabled: true,
    groups: [[{ type: "dimension", values: ["minecraft:the_nether"] }]], tiles: { movement: "show" } }] };
  const h = harness(defaultFetch(stored, requests));
  await h.flush();
  h.sockets[0].message(initial(snapshot()));
  const movement = h.get("#tile-movement");
  const position = movement.style.getPropertyValue("--grid-row");
  assert.equal(movement.hidden, true, "rules-only tiles are hidden until a rule shows them");
  h.get("#edit-toggle").emit("click");
  assert.equal(movement.hidden, false, "still shown while customizing");
  assert.equal(h.get("#head-movement").children.at(-1).textContent, "Rules only");
  h.get("#edit-done").emit("click");
  h.sockets[0].message(update({ dimension: "minecraft:the_nether" }));
  assert.equal(movement.hidden, false, "the rule shows the tile in the Nether");
  assert.equal(movement.style.getPropertyValue("--grid-row"), position, "and it keeps its place");
  assert.equal(h.get("#tile-statistics").style.getPropertyValue("--grid-row"), "5 / span 9", "nothing else moves");
  h.get("#rules-open").emit("click");
  assert.equal(byKey(h.get("#rules-sidebar"), "nav.rule-1").textContent, "Nether");
  assert.equal(findAll(h.get("#rules-sidebar"), element => element.className === "rule-dot active").length, 1);
  assert.deepEqual(findAll(h.get("#rules-detail"), element => element.className === "value-chip")
    .map(chip => chip.title), ["minecraft:the_nether"]);
  assert.equal(byKey(h.get("#rules-detail"), "then.0.panel").value, "movement");
  await h.runTimers(400);
  const saved = JSON.parse(requests.filter(request => request.method === "PUT").at(-1).body);
  assert.equal(saved.version, 2);
  assert.deepEqual(saved.rules[0].then, [{ do: "show", panel: "movement" }]);
  assert.equal(saved.tiles.find(tile => tile.id === "movement").rulesOnly, true);
});

test("a stored layout that can't be converted is kept and not overwritten until a layout is imported", async () => {
  const requests = [];
  const stored = { version: 1, tiles: [], rules: Array.from({ length: 40 }, (_, index) => ({ id: `r${index}`,
    name: "R", enabled: true, groups: [0, 1, 2].map(() => Array(4).fill({ type: "elytra" })) })) };
  const h = harness(defaultFetch(stored, requests));
  await h.flush();
  assert.match(h.get("#layout-status").textContent,
    /^The saved layout couldn't be loaded \(Converting the rules needs 160 rules, more than the limit of 128\)/);
  h.get("#layout-reset").emit("click");
  h.get("#edit-toggle").emit("click");
  h.get("#edit-done").emit("click");
  await h.runTimers(400);
  const saves = () => requests.filter(request => request.method === "PUT").length;
  assert.equal(saves(), 0);
  assert.equal(h.get("#layout-status").className, "save-status error", "the warning stays");
  h.get("#layout-file").files = [{ text: async () => JSON.stringify({ version: 2, tiles: [] }) }];
  h.get("#layout-file").emit("change");
  await h.flush();
  await h.runTimers(400);
  assert.equal(saves(), 1, "importing a layout replaces it");
});

const buttonNamed = (element, text) => findAll(element, child => child.tagName === "button"
  && child.textContent === text)[0];

test("rules editor: a new rule's When and Then are edited and saved", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  h.sockets[0].message(initial(snapshot()));
  h.get("#rules-open").emit("click");
  const sidebar = h.get("#rules-sidebar");
  const detail = h.get("#rules-detail");
  buttonNamed(sidebar, "+ New rule").emit("click");
  setValue(byKey(detail, "rule.name"), "Low health");
  buttonNamed(detail, "+ AND condition").emit("click");
  setValue(byKey(detail, "when.0.type"), "health");
  setValue(byKey(detail, "when.0.compare"), "<");
  setValue(byKey(detail, "when.0.value"), "6");
  buttonNamed(detail, "+ OR condition").emit("click");
  setValue(byKey(detail, "when.1.values.add"), "nether, the_end");
  buttonNamed(detail, "+ Action").emit("click");
  setValue(byKey(detail, "then.0.panel"), "player");
  setValue(byKey(detail, "then.0.do"), "focus");
  await h.runTimers(400);
  const rule = savedLayout(requests).rules[0];
  assert.equal(rule.name, "Low health");
  assert.deepEqual(rule.when, [{ type: "health", compare: "<", value: 6 },
    { type: "dimension", join: "or", values: ["nether", "the_end"] }]);
  assert.deepEqual(rule.then, [{ do: "focus", panel: "player" }]);
  assert.equal(byKey(sidebar, `nav.${rule.id}`).textContent, "Low health");
  assert.equal(findAll(detail, element => element.className.startsWith("rule-block")).length, 2, "OR starts a new block");
});

test("rules editor: every condition type starts valid, and pickers suggest the game's registries", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  h.sockets[0].message(initial(snapshot()));
  h.get("#rules-open").emit("click");
  const detail = h.get("#rules-detail");
  buttonNamed(h.get("#rules-sidebar"), "+ New rule").emit("click");
  buttonNamed(detail, "+ AND condition").emit("click");
  const types = plain(h.run("Object.keys(CONDITION_TYPES)")).filter(type => !["toggle", "ruleActive"].includes(type));
  for (const type of types) {
    setValue(byKey(detail, "when.0.type"), type);
    assert.equal(h.get("#rules-error").hidden, true, `${type}: ${h.get("#rules-error").textContent}`);
    assert.equal(plain(h.run("layout")).rules[0].when[0].type, type);
  }
  setValue(byKey(detail, "when.0.type"), "mobNearby");
  const input = byKey(detail, "when.0.entity");
  input.value = "creep";
  input.emit("input");
  const options = findAll(detail, element => element.className === "id-picker-option");
  assert.deepEqual(options.map(option => option.children[1].textContent), ["Creeper"]);
  options[0].emit("click");
  assert.equal(plain(h.run("layout")).rules[0].when[0].entity, "minecraft:creeper");
  setValue(byKey(detail, "when.0.type"), "lookingAt");
  setValue(byKey(detail, "when.0.id"), "minecraft:water");
  assert.deepEqual(plain(h.run("layout")).rules[0].when[0],
    { type: "lookingAt", target: "block", id: "minecraft:water", distance: 5, within: 10 }, "the row keeps its modifier");
  assert.equal(findAll(detail, element => element.className === "value-chip").length, 0);
});

test("rules editor: templates, folders, copy and paste, share and import", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  h.sockets[0].message(initial(snapshot()));
  h.get("#rules-open").emit("click");
  const sidebar = h.get("#rules-sidebar");
  const detail = h.get("#rules-detail");
  const live = () => plain(h.run("layout"));
  // Templates add ordinary rules.
  byKey(sidebar, "nav.templates").emit("click");
  byKey(detail, "template.combat").emit("click");
  byKey(sidebar, "nav.templates").emit("click");
  byKey(detail, "template.xp-gain").emit("click");
  assert.deepEqual(live().rules.map(rule => rule.id), ["combat", "xp-gain"]);
  assert.equal(byKey(detail, "rule.name").value, "XP while gaining", "the added rule is selected");
  // A folder: filing the second rule in it, collapsing and turning it off are saved with the layout.
  buttonNamed(sidebar, "+ Folder").emit("click");
  setValue(byKey(detail, "folder.name"), "Fights");
  assert.equal(live().folders[0].name, "Fights");
  byKey(sidebar, "nav.combat").emit("click");
  setValue(byKey(detail, "rule.folder"), "folder-1");
  assert.equal(live().rules.find(rule => rule.id === "combat").folder, "folder-1");
  assert.ok(findAll(sidebar, element => element.className.includes("in-folder")).length === 1);
  byKey(sidebar, "nav.folder.folder-1.0.caret").emit("click");
  assert.equal(live().folders[0].collapsed, true);
  assert.equal(byKey(sidebar, "nav.combat"), undefined, "a collapsed folder hides its rules");
  setValue(byKey(sidebar, "nav.folder.folder-1.0.enabled"), false);
  assert.equal(live().folders[0].enabled, false);
  setValue(byKey(sidebar, "nav.folder.folder-1.0.enabled"), true);
  byKey(sidebar, "nav.folder.folder-1.0.caret").emit("click");
  // Dragging: a rule onto the bottom half of the folder goes into it, and onto the end zone back out.
  const row = key => findAll(sidebar, element => element.children.includes(byKey(sidebar, key)))[0];
  const drag = (from, to, clientY) => {
    const dataTransfer = { setData() {} };
    from.emit("dragstart", { dataTransfer });
    to.emit("dragover", { dataTransfer, clientY });
    to.emit("drop", { dataTransfer, clientY });
    from.emit("dragend", { dataTransfer });
  };
  drag(row("nav.xp-gain"), row("nav.folder.folder-1.0"), 30);
  assert.deepEqual(live().rules.map(rule => [rule.id, rule.folder]), [["xp-gain", "folder-1"], ["combat", "folder-1"]]);
  const end = () => findAll(sidebar, element => element.className === "rules-nav-end")[0];
  drag(row("nav.xp-gain"), end());
  assert.deepEqual(live().rules.map(rule => [rule.id, rule.folder]), [["combat", "folder-1"], ["xp-gain", null]]);
  drag(row("nav.xp-gain"), row("nav.folder.folder-1.0"), 10);
  assert.deepEqual(live().rules.map(rule => [rule.id, rule.folder]), [["xp-gain", null], ["combat", "folder-1"]],
    "the top half of a folder is above it");
  drag(row("nav.folder.folder-1.1"), row("nav.xp-gain"), 10);
  assert.deepEqual(live().rules.map(rule => rule.id), ["combat", "xp-gain"], "a folder is dragged with its rules");
  byKey(sidebar, "nav.folder.folder-1.0.caret").emit("click");
  setValue(byKey(sidebar, "nav.folder.folder-1.0.enabled"), false);
  // Copy two conditions from one rule and paste them into another.
  byKey(sidebar, "nav.xp-gain").emit("click");
  buttonNamed(detail, "+ OR condition").emit("click");
  setValue(byKey(detail, "when.0.select"), true);
  setValue(byKey(detail, "when.1.select"), true);
  assert.equal(byKey(detail, "when.copy").textContent, "Copy 2");
  byKey(detail, "when.copy").emit("click");
  buttonNamed(sidebar, "+ New rule").emit("click");
  byKey(detail, "when.paste").emit("click");
  const pasted = live().rules.at(-1);
  assert.deepEqual(pasted.when, live().rules.find(rule => rule.id === "xp-gain").when);
  // Share the folder and import it again: a second folder with a copy of its rule; nothing is replaced.
  byKey(sidebar, "nav.folder.folder-1.0").emit("click");
  byKey(detail, "folder.share").emit("click");
  const text = byKey(detail, "share.text").value;
  assert.match(text, /^minepanel-rules:1:/);
  byKey(sidebar, "nav.import").emit("click");
  byKey(detail, "import.text").value = text;
  buttonNamed(detail, "Import").emit("click");
  const imported = live();
  assert.equal(imported.folders.length, 2);
  assert.equal(imported.rules.length, 4);
  assert.equal(imported.rules.at(-1).folder, imported.folders[1].id);
  assert.equal(imported.rules.at(-1).name, "Combat");
  assert.match(findAll(detail, element => element.tagName === "p").map(element => element.textContent).join(" "),
    /Added 1 rule in a new folder/);
  byKey(detail, "import.text").value = "nonsense";
  buttonNamed(detail, "Import").emit("click");
  assert.ok(findAll(detail, element => element.className === "rules-error").some(element =>
    element.textContent === "Not a MinePanel share string or rule set"));
  assert.equal(live().rules.length, 4);
  await h.runTimers(400);
  assert.equal(savedLayout(requests).rules.length, 4, "everything is saved");
});

test("rules editor: a rule set file is imported, replacing everything when asked, with its warnings listed", async () => {
  const requests = [];
  const stored = { version: 2, tiles: [], rules: [{ id: "old", name: "Old", enabled: true, when: [] }] };
  const h = harness(defaultFetch(stored, requests));
  await h.flush();
  h.sockets[0].message(initial(snapshot()));
  h.get("#rules-open").emit("click");
  const sidebar = h.get("#rules-sidebar");
  const detail = h.get("#rules-detail");
  byKey(sidebar, "nav.import").emit("click");
  const set = { format: "minepanel-rules", version: 1, rules: [{ name: "Night", when: [{ type: "time", values: ["night"] }],
    then: [{ do: "focus", panel: "map", fill: "auto" }] }] };
  const choose = async () => {
    const file = byKey(detail, "import.file");
    file.files = [{ text: async () => JSON.stringify(set) }];
    file.emit("change");
    await h.flush();
  };
  await choose();
  assert.deepEqual(plain(h.run("layout")).rules.map(rule => rule.name), ["Old", "Night"]);
  assert.deepEqual(findAll(detail, element => element.tagName === "li").map(element => element.textContent),
    ["Rule \"Night\": Then action 1: ignored \"fill\""]);
  setValue(byKey(detail, "import.replace"), true);
  set.profiles = [{ name: "Default", panels: { map: { x: 0, y: 0, w: 12, h: 8 } } }, { name: "Night", panels: {} }];
  await choose();
  assert.deepEqual(plain(h.run("layout")).rules.map(rule => rule.id), ["night"]);
  const arranged = plain(h.run("layout"));
  assert.deepEqual(arranged.tiles.filter(tile => tile.enabled).map(tile => tile.id), ["map"], "the dashboard is rearranged");
  assert.deepEqual(arranged.profiles.map(profile => profile.name), ["Night"]);
  assert.match(findAll(detail, element => element.tagName === "p").map(element => element.textContent).join(" "),
    /Arranged 2 profiles\./);
  assert.match(findAll(detail, element => element.tagName === "p").map(element => element.textContent).join(" "),
    /Replaced everything with 1 rule\./);
  assert.equal(byKey(detail, "import.replace").checked, false, "replace has to be ticked again each time");
  await h.runTimers(400);
  assert.deepEqual(savedLayout(requests).rules.map(rule => rule.name), ["Night"]);
});

test("rules editor: an invalid value is reported and not saved until it is fixed", async () => {
  const requests = [];
  const stored = { version: 2, tiles: [], rules: [{ id: "r", name: "R", enabled: true,
    when: [{ type: "dimension", values: ["minecraft:overworld"] }, { type: "yLevel", compare: ">", value: 100 }] }] };
  const h = harness(defaultFetch(stored, requests));
  await h.flush();
  h.sockets[0].message(initial(snapshot()));
  h.get("#rules-open").emit("click");
  const detail = h.get("#rules-detail");
  const rows = findAll(detail, element => element.className.startsWith("rule-block")).flatMap(block => block.children);
  assert.deepEqual(rows.map(row => row.className), ["rule-row ok", "rule-row bad"], "live state on each condition");
  const redraws = detail.replacements;
  const saves = () => requests.filter(request => request.method === "PUT").length;
  const before = saves();
  setValue(byKey(detail, "when.1.value"), "");
  await h.runTimers(400);
  assert.equal(saves(), before);
  assert.equal(h.get("#rules-error").hidden, false);
  assert.match(h.get("#rules-error").textContent, /^Not saved yet: Rule "R": condition 2: /);
  setValue(byKey(detail, "when.1.value"), "50");
  await h.runTimers(400);
  assert.equal(h.get("#rules-error").hidden, true);
  assert.equal(savedLayout(requests).rules[0].when[1].value, 50);
  assert.equal(detail.replacements, redraws, "typing a value never redraws (and so never steals focus)");
});

test("rules editor: places and toggles are managed, and removing one drops the conditions that use it", async () => {
  const requests = [];
  const stored = { version: 2, tiles: [], toggles: [{ id: "afk", name: "AFK", on: false }],
    rules: [{ id: "r", name: "R", enabled: true, when: [{ type: "toggle", toggle: "afk" }] }] };
  const h = harness(defaultFetch(stored, requests));
  await h.flush();
  h.sockets[0].message(initial(snapshot()));
  h.get("#rules-open").emit("click");
  const sidebar = h.get("#rules-sidebar");
  const detail = h.get("#rules-detail");
  byKey(sidebar, "nav.toggles").emit("click");
  setValue(byKey(detail, "toggle.0.on"), true);
  await h.runTimers(400);
  assert.equal(savedLayout(requests).toggles[0].on, true);
  findAll(detail, element => element.title?.startsWith("Remove"))[0].emit("click");
  byKey(sidebar, "nav.places").emit("click");
  buttonNamed(detail, "+ Current position").emit("click");
  await h.runTimers(400);
  const saved = savedLayout(requests);
  assert.deepEqual(saved.toggles, []);
  assert.deepEqual(saved.rules[0].when, []);
  assert.equal(saved.places.length, 1);
  assert.equal(saved.places[0].dimension, "minecraft:overworld");
});

function buildPlacement(overrides = {}) {
  return { id: "5f0c1a2b-0000-4000-8000-000000000001", name: "Starter House", total: 1200, placed: 300, wrong: 4,
    extra: 7, uncheckedChunks: 2, scanComplete: false, checkedAt: 99, ...overrides };
}

function material(name, left, have) {
  return { itemId: `minecraft:${name.toLowerCase().replace(/ /g, "_")}`, name, icon: null, left, have };
}

test("build progress is validated like the Java model", () => {
  const h = harness();
  const valid = [
    { available: false, reason: "missing", placement: null, materials: [] },
    { available: false, reason: "version", placement: null, materials: [] },
    { available: true, reason: "none", placement: null, materials: [] },
    { available: true, reason: "counting", placement: null, materials: [] },
    { available: true, reason: null, placement: buildPlacement(), materials: [material("Stone", 5, 0)] },
    { available: true, reason: null, placement: buildPlacement({ total: 0, placed: 0, wrong: 0 }), materials: [] }
  ];
  for (const build of valid) {
    assert.deepEqual(plain(h.apply(undefined, initial(snapshot({ build }))).build), build);
  }
  const many = Array.from({ length: 129 }, (_, index) => material(`Item ${index}`, 1, 0));
  for (const build of [null, {},
    { available: false, reason: "none", placement: null, materials: [] },
    { available: true, reason: "missing", placement: null, materials: [] },
    { available: true, reason: null, placement: null, materials: [] },
    { available: false, reason: "error", placement: buildPlacement(), materials: [] },
    { available: true, reason: "none", placement: null, materials: [material("Stone", 1, 0)] },
    { available: true, reason: null, placement: buildPlacement({ placed: 1200 }), materials: [] },
    { available: true, reason: null, placement: buildPlacement({ name: "" }), materials: [] },
    { available: true, reason: null, placement: buildPlacement({ uncheckedChunks: -1 }), materials: [] },
    { available: true, reason: null, placement: buildPlacement(), materials: [material("Stone", 0, 0)] },
    { available: true, reason: null, placement: buildPlacement(), materials: [{ ...material("Stone", 1, 0), itemId: "stone" }] },
    { available: true, reason: null, placement: buildPlacement(), materials: many }]) {
    assert.throws(() => h.apply(undefined, initial(snapshot({ build }))), JSON.stringify(build)?.slice(0, 100));
  }
  assert.throws(() => h.apply(undefined, initial(unavailable({ build: valid[0] }))));
});

test("build progress shows placed / total, a bar, notes and the materials still needed", async () => {
  const h = harness();
  await h.flush();
  const build = { available: true, reason: null, placement: buildPlacement(),
    materials: [material("Oak Planks", 600, 64), material("Glass Pane", 40, 8), material("Stone", 30, 128)] };
  h.sockets[0].message(initial(snapshot({ build })));
  assert.equal(h.get("#build-status").textContent, "Scanning");
  assert.equal(h.get("#build-name").textContent, "Starter House");
  assert.equal(h.get("#build-count").textContent, "300 / 1,200 blocks · 25%");
  assert.equal(h.get("#build-fill").style.width, "25%");
  assert.equal(h.get("#build-notes").textContent, "4 wrong · 2 chunks not checked yet (out of range) · 7 to clear");
  assert.equal(h.get("#build-materials").hidden, false);
  const rows = () => h.get("#build-material-list").children;
  assert.deepEqual(rows().map(row => row.children.slice(1).map(cell => cell.textContent)),
    [["Oak Planks", "600", "64", "536"], ["Glass Pane", "40", "8", "32"], ["Stone", "30", "128", "✓"]]);
  assert.deepEqual(rows().map(row => row.classList.contains("covered")), [false, false, true]);
  const first = rows()[0];
  h.sockets[0].message(update({ build: { ...build, placement: buildPlacement({ placed: 1200, wrong: 0, extra: 0,
    uncheckedChunks: 0, scanComplete: true }), materials: [] } }));
  assert.equal(h.get("#build-status").textContent, "Complete");
  assert.equal(h.get("#build-count").textContent, "1,200 / 1,200 blocks · 100%");
  assert.equal(h.get("#build-notes").textContent, "");
  assert.equal(h.get("#build-materials").hidden, true);
  assert.equal(h.get("#build-message").textContent, "Nothing left to place.");
  assert.notEqual(rows()[0], first);
});

test("build progress explains why there is nothing to show", async () => {
  const h = harness();
  await h.flush();
  const message = () => [h.get("#build-status").textContent, h.get("#build-message").textContent];
  h.sockets[0].message(initial(snapshot()));
  assert.deepEqual(message(), ["Unavailable", "Install Litematica to see the progress of a schematic placement."]);
  assert.equal(h.get("#build-progress").hidden, true);
  h.sockets[0].message(update({ build: { available: true, reason: "none", placement: null, materials: [] } }));
  assert.deepEqual(message(), ["Idle", "No placement selected in Litematica."]);
  h.sockets[0].message(update({ revision: 8, baseRevision: 7,
    build: { available: true, reason: "counting", placement: null, materials: [] } }));
  assert.deepEqual(message(), ["Counting", "Counting the schematic's blocks…"]);
  h.sockets[0].message(update({ revision: 9, baseRevision: 8,
    build: { available: false, reason: "error", placement: null, materials: [] } }));
  assert.deepEqual(message(), ["Unavailable", "Build progress stopped after an error; see the game log."]);
  h.sockets[0].message(update({ ...unavailable(), revision: 10, baseRevision: 9 }));
  assert.deepEqual(message(), ["Unavailable", "Join a world to see build progress."]);
});

// ------------------------------------------------------------------------------------------- Layout solver

const solverHarness = harness();
const box = (id, x, y, w, h) => ({ id, enabled: true, x, y, w, h });
function solved(tiles, { visible = tiles.map(tile => tile.id), rects = {}, fills = {} } = {}) {
  solverHarness.run("0");
  return plain(solverHarness.run(`solveLayout(${JSON.stringify(tiles)}, { visible: new Set(${JSON.stringify(visible)}),
    rects: ${JSON.stringify(rects)}, fills: ${JSON.stringify(fills)} })`));
}
const without = (tiles, id) => tiles.map(tile => tile.id).filter(other => other !== id);

test("solver: a hidden panel's space goes to the one neighbour whose edge matches, above or below first", () => {
  const tiles = [box("player", 0, 0, 4, 4), box("xp", 0, 4, 4, 4), box("map", 4, 0, 8, 8)];
  assert.deepEqual(solved(tiles, { visible: without(tiles, "xp") }),
    { player: { x: 0, y: 0, w: 4, h: 8 }, map: { x: 4, y: 0, w: 8, h: 8 } });
  assert.deepEqual(solved(tiles, { visible: without(tiles, "player") }).xp, { x: 0, y: 0, w: 4, h: 8 },
    "the panel below grows up");
  const sideBySide = [box("player", 0, 0, 4, 4), box("xp", 4, 0, 4, 4), box("map", 8, 0, 4, 8)];
  assert.deepEqual(solved(sideBySide, { visible: without(sideBySide, "xp") }).player, { x: 0, y: 0, w: 8, h: 4 },
    "then left or right");
});

test("solver: several neighbours on one side grow together when their edges cover the gap", () => {
  const tiles = [box("player", 0, 0, 2, 4), box("xp", 2, 0, 2, 4), box("map", 0, 4, 4, 4), box("history", 4, 0, 8, 8)];
  const result = solved(tiles, { visible: without(tiles, "map") });
  assert.deepEqual(result.player, { x: 0, y: 0, w: 2, h: 8 });
  assert.deepEqual(result.xp, { x: 2, y: 0, w: 2, h: 8 });
  assert.deepEqual(result.history, { x: 4, y: 0, w: 8, h: 8 });
});

test("solver: with no matching neighbour the panels below slide up, unless the Hide keeps the space empty", () => {
  const tiles = [box("player", 0, 0, 4, 4), box("xp", 0, 4, 6, 4), box("map", 6, 0, 6, 2)];
  assert.deepEqual(solved(tiles, { visible: without(tiles, "player") }).xp, { x: 0, y: 0, w: 6, h: 4 });
  assert.deepEqual(solved(tiles, { visible: without(tiles, "player"), fills: { player: "empty" } }).xp,
    { x: 0, y: 4, w: 6, h: 4 });
});

test("solver: a Hide fill panel grows over the space when that makes a rectangle, else moves into it", () => {
  const row = [box("player", 0, 0, 4, 4), box("xp", 0, 4, 4, 4), box("map", 4, 4, 8, 4), box("history", 4, 0, 8, 4)];
  assert.deepEqual(solved(row, { visible: without(row, "xp"), fills: { xp: "map" } }).map,
    { x: 0, y: 4, w: 12, h: 4 }, "player above would grow by default; the override picks map");
  const tiles = [box("player", 0, 0, 4, 4), box("xp", 0, 4, 4, 4), box("map", 4, 0, 8, 8), box("history", 0, 8, 12, 4)];
  const result = solved(tiles, { visible: without(tiles, "player"), fills: { player: "history" } });
  assert.deepEqual(result.history, { x: 0, y: 0, w: 4, h: 4 }, "history moves into the gap");
  assert.deepEqual(result.xp, { x: 0, y: 4, w: 4, h: 8 }, "and the panels above its old spot grow into it");
  assert.deepEqual(result.map, { x: 4, y: 0, w: 8, h: 12 });
});

test("solver: a placed panel's neighbours shrink away from it, and its old spot is filled", () => {
  const tiles = [box("player", 0, 0, 6, 4), box("xp", 6, 0, 6, 4)];
  assert.deepEqual(solved(tiles, { rects: { xp: { x: 0, y: 0, w: 3, h: 4 } } }),
    { player: { x: 3, y: 0, w: 9, h: 4 }, xp: { x: 0, y: 0, w: 3, h: 4 } });
});

test("solver: swapped panels trade rectangles; a panel with no part big enough is pushed down", () => {
  const tiles = [box("player", 0, 0, 6, 4), box("xp", 6, 0, 6, 4)];
  assert.deepEqual(solved(tiles, { rects: { player: { swap: "xp" }, xp: { swap: "player" } } }),
    { player: { x: 6, y: 0, w: 6, h: 4 }, xp: { x: 0, y: 0, w: 6, h: 4 } });
  const pushed = [box("player", 0, 0, 4, 2), box("xp", 6, 0, 2, 2)];
  assert.deepEqual(solved(pushed, { rects: { xp: { x: 0, y: 0, w: 3, h: 3 } } }),
    { player: { x: 0, y: 3, w: 4, h: 2 }, xp: { x: 0, y: 0, w: 3, h: 3 } });
});

test("solver: rules-only panels get their own space back and the default layout is unchanged", () => {
  const h = harness();
  const tiles = plain(h.run("defaultLayout().tiles"));
  const visible = tiles.filter(tile => tile.enabled).map(tile => tile.id);
  const result = solved(tiles, { visible });
  for (const tile of tiles.filter(entry => entry.enabled)) {
    assert.deepEqual(result[tile.id], { x: tile.x, y: tile.y, w: tile.w, h: tile.h }, tile.id);
  }
});

test("solver: a panel's visibility can't change again within the dwell, and flapping back changes nothing", () => {
  const h = harness();
  h.run(`globalThis.dwell = createPanelDwell(1000);
    globalThis.at = (visible, now) => [...dwell.apply({ visible: new Set(visible), rects: {}, fills: {}, focus: null },
      now).visible]`);
  const shown = (visible, now) => plain(h.run(`at(${JSON.stringify(visible)}, ${now})`));
  assert.deepEqual(shown(["xp"], 0), ["xp"]);
  assert.deepEqual(shown([], 100), [], "the first change is immediate");
  assert.deepEqual(shown(["xp"], 500), [], "held during the dwell");
  assert.deepEqual(shown(["xp"], 1100), ["xp"], "applied once the dwell is over");
  assert.deepEqual(shown([], 1200), ["xp"]);
  assert.deepEqual(shown(["xp"], 1300), ["xp"], "back to what is shown: nothing happens");
  assert.deepEqual(shown(["xp"], 2200), ["xp"]);
});

// ------------------------------------------------------------------------------- Rules on the dashboard
const defaultTiles = () => plain(solverHarness.run("defaultLayout().tiles"));

const gridRect = element => {
  const [x, w] = element.style.getPropertyValue("--grid-column").split(" / span ").map(Number);
  const [y, h] = element.style.getPropertyValue("--grid-row").split(" / span ").map(Number);
  return { x: x - 1, y: y - 1, w, h };
};
const inWorld = { id: "r", name: "In game", enabled: true, when: [{ type: "inGame" }] };

test("rules on the dashboard: Place moves a panel, the others make room, and Focus lifts one above the grid", async () => {
  const h = harness(defaultFetch({ version: 2, tiles: defaultTiles(), rules: [{ ...inWorld,
    then: [{ do: "place", panel: "xp", x: 0, y: 0, w: 4, h: 4 }, { do: "focus", panel: "pickups" }] }] }));
  await h.flush();
  assert.deepEqual(gridRect(h.get("#tile-xp")), { x: 0, y: 17, w: 4, h: 4 });
  h.sockets[0].message(initial(snapshot()));
  assert.deepEqual(gridRect(h.get("#tile-xp")), { x: 0, y: 0, w: 4, h: 4 });
  const shown = ["player", "inventory", "statistics", "history", "movement", "xp", "performance", "pickups",
    "advancements", "villagers"].map(id => ({ id, ...gridRect(h.get(`#tile-${id}`)) }));
  for (const a of shown) {
    for (const b of shown) {
      if (a.id < b.id) {
        assert.ok(!(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h), `${a.id} / ${b.id}`);
      }
    }
  }
  assert.deepEqual(gridRect(h.get("#tile-movement")), { x: 0, y: 17, w: 4, h: 8 }, "movement grows into xp's spot");
  assert.equal(h.get("#tile-pickups").classList.contains("focused"), true);
  assert.equal(h.get("#grid").classList.contains("has-focus"), true);
  h.get("#edit-toggle").emit("click");
  assert.deepEqual(gridRect(h.get("#tile-xp")), { x: 0, y: 17, w: 4, h: 4 }, "customizing shows the base layout");
  assert.equal(h.get("#grid").classList.contains("has-focus"), false);
});

test("rules on the dashboard: toggles are toolbar buttons that flip and save, and Notify shows a message", async () => {
  const requests = [];
  const h = harness(defaultFetch({ version: 2, tiles: defaultTiles(), toggles: [{ id: "afk", name: "AFK", on: false }],
    rules: [{ ...inWorld, when: [{ type: "toggle", toggle: "afk" }], then: [{ do: "notify", text: "Away" }] }] },
  requests));
  await h.flush();
  h.sockets[0].message(initial(snapshot()));
  const bar = h.get("#rule-toggles");
  assert.equal(bar.hidden, true, "toggles are only in the Customize toolbar's dropdown");
  h.get("#edit-toggle").emit("click");
  h.get("#toggles-menu-button").emit("click");
  assert.equal(bar.hidden, false);
  assert.equal(h.get("#toggles-menu-button").textContent, "Toggles ▾");
  assert.equal(bar.children[0].textContent, "AFK");
  assert.equal(h.get("#rule-toasts").children.length, 0);
  bar.children[0].emit("click");
  assert.equal(bar.children[0].attributes["aria-pressed"], "true");
  assert.equal(h.get("#toggles-menu-button").textContent, "Toggles (1 on) ▾");
  assert.deepEqual(h.get("#rule-toasts").children.map(toast => toast.textContent), ["Away"]);
  await h.runTimers(400);
  assert.equal(savedLayout(requests).toggles[0].on, true);
  const reset = bar.children[bar.children.length - 1];
  assert.equal(reset.textContent, "All off");
  assert.equal(reset.disabled, false, "All off is available while a toggle is on");
  reset.emit("click");
  assert.equal(bar.children[0].attributes["aria-pressed"], "false");
  assert.equal(bar.children[bar.children.length - 1].disabled, true, "and greyed out once every toggle is off");
  await h.runTimers(400);
  assert.equal(savedLayout(requests).toggles[0].on, false, "turning them all off is saved");
  h.get("#edit-done").emit("click");
  assert.equal(bar.hidden, true, "Done closes the dropdown");
});

test("rules editor: it leaves customizing while open, previews a rule, and docks to inspect panels", async () => {
  const h = harness(defaultFetch({ version: 2, tiles: defaultTiles(), rules: [{ id: "r", name: "Hide XP", enabled: true,
    when: [{ type: "died", within: 5 }], then: [{ do: "hide", panel: "xp" }] }] }));
  await h.flush();
  h.sockets[0].message(initial(snapshot()));
  h.get("#edit-toggle").emit("click");
  h.get("#rules-open").emit("click");
  assert.equal(h.get("#grid").className.includes("editing"), false, "the dashboard shows what rules do");
  assert.equal(h.get("#tile-xp").hidden, false);
  setValue(byKey(h.get("#rules-detail"), "rule.preview"), "on");
  assert.equal(h.get("#tile-xp").hidden, true, "Force on applies the rule");
  h.get("#rules-dock").emit("click");
  assert.equal(h.get("#rules-dialog").classList.contains("docked"), true);
  h.get("#grid").emit("click", { target: { closest: () => ({ dataset: { tile: "xp" } }) }, stopPropagation() {} });
  const inspector = h.get("#rules-detail").textContent;
  assert.match(inspector, /^Inspector: Experience/);
  assert.match(inspector, /Hide XPThenHide ExperienceWins/);
  h.get("#rules-dialog-close").emit("click");
  assert.equal(h.get("#grid").className.includes("editing"), true, "customizing resumes");
  h.get("#edit-done").emit("click");
  assert.equal(h.get("#tile-xp").hidden, false, "the preview ended with the editor");
});

test("rules editor: Set on grid docks the editor and shows the panel's ghost to place", async () => {
  const requests = [];
  const h = harness(defaultFetch({ version: 2, tiles: defaultTiles(), rules: [{ ...inWorld,
    then: [{ do: "place", panel: "xp", x: 2, y: 3, w: 4, h: 4 }] }] }, requests));
  await h.flush();
  h.sockets[0].message(initial(snapshot()));
  h.get("#rules-open").emit("click");
  byKey(h.get("#rules-detail"), "then.0.grid").emit("click");
  assert.equal(h.get("#rules-dialog").classList.contains("docked"), true);
  const ghost = h.get("#grid").children.at(-1);
  assert.equal(ghost.className, "place-ghost");
  assert.equal(ghost.style.getPropertyValue("--grid-column"), "3 / span 4");
  assert.match(ghost.children[0].textContent, /^Experience · column 3, row 4, 4 × 4$/);
  buttonNamed(ghost, "Set").emit("click");
  await h.runTimers(400);
  assert.deepEqual(savedLayout(requests).rules[0].then[0], { do: "place", panel: "xp", x: 2, y: 3, w: 4, h: 4 });
});

test("the player's appearance is validated like the Java model", () => {
  const h = harness();
  assert.deepEqual(plain(h.apply(undefined, initial()).appearance), appearance());
  assert.equal(h.apply(undefined, initial(snapshot({ appearance: appearance({ skin: null }) }))).appearance.skin, null,
    "a skin that can't be read is allowed; the model is drawn without it");
  const layer = appearance().armor[0];
  const held = appearance().rightHand;
  for (const bad of [
    appearance({ skin: "Skin.png" }), appearance({ slim: "no" }),
    appearance({ armor: Array.from({ length: 17 }, () => layer) }),
    appearance({ armor: [{ ...layer, slot: "offhand" }] }), appearance({ armor: [{ ...layer, model: "horse_body" }] }),
    appearance({ armor: [{ ...layer, color: "#ABCDEF" }] }), appearance({ armor: [{ ...layer, texture: null }] }),
    appearance({ rightHand: { ...held, rotation: [0, 0] } }), appearance({ rightHand: { ...held, scale: [1, 1, 1e6] } }),
    appearance({ leftHand: { ...held, flat: 1 } }), undefined
  ]) {
    assert.throws(() => h.apply(undefined, initial(snapshot({ appearance: bad }))), JSON.stringify(bad));
  }
});

test("3D render: boxes use the game's texture layout and item sprites are extruded at their own pixel size", () => {
  const h = harness();
  // The head's front face (towards -z in model space) shows the face, (8, 8)–(16, 16) of a 64 × 64 skin.
  const head = h.run(`(() => { const out = []; addCube(out, [0, 0], [-4, -8, -4], [8, 8, 8], 0, false, [64, 64]); return out; })()`);
  assert.equal(head.length, 6 * 6 * 8, "six faces of two triangles");
  const front = head.slice(3 * 6 * 8, 4 * 6 * 8);
  const vertices = Array.from({ length: 6 }, (_, index) => front.slice(index * 8, index * 8 + 8));
  assert.ok(vertices.every(vertex => vertex[2] === -4 && vertex[5] === -1), "the front face is at z = -4, facing -z");
  assert.deepEqual([...new Set(vertices.map(vertex => vertex.slice(6).join()))].sort(),
    ["0.125,0.125", "0.125,0.25", "0.25,0.125", "0.25,0.25"]);
  const left = vertices.find(vertex => vertex[0] === -4 && vertex[1] === -8);
  assert.deepEqual(plain(left.slice(6)), [0.125, 0.125], "the face's top-left texel is at the box's -x top corner");

  // A 16-pixel sprite drawn at 64 × 64 (4 × 4 blocks): one opaque sprite pixel gives a slab and four side walls.
  const sprite = h.run(`(() => {
    const pixels = new Uint8ClampedArray(64 * 64 * 4);
    for (let y = 8; y < 12; y++) for (let x = 4; x < 8; x++) pixels.set([200, 100, 50, 255], (y * 64 + x) * 4);
    return { factor: pixelFactor(pixels, 64), mesh: extrudeSprite(pixels, 64, null) };
  })()`);
  assert.equal(sprite.factor, 4);
  assert.equal(sprite.mesh.length, (2 + 4) * 6 * 8, "front, back and four walls around the one pixel");
});

test("3D render: after a drag it waits, then eases back upright while spinning up again", () => {
  const h = harness();
  const result = h.run(`(() => {
    const settings = { spin: true, axis: "y", speed: 30 };
    const spin = createSpin();
    const facing = () => decompose(spinOrientation(spin, "y"), "y").angle;
    dragSpin(spin, "y", 40, 90);
    const tilted = quat.angle(spin.swing);
    const heading = facing();
    stepSpin(spin, SPIN_RETURN_DELAY - 0.1, settings);
    const waiting = { tilt: quat.angle(spin.swing), heading: facing() };
    for (let step = 0; step < 300; step++) stepSpin(spin, 1 / 30, settings);
    return { tilted, heading, waiting, settled: quat.angle(spin.swing), ramp: spin.ramp };
  })()`);
  assert.ok(result.tilted > 0.5, "dragging down tips the model over");
  assert.ok(Math.abs(result.waiting.tilt - result.tilted) < 1e-9 && Math.abs(result.waiting.heading - result.heading) < 1e-9,
    "it stays where it was left for a moment");
  assert.ok(result.settled < 1e-3, `it ends upright (${result.settled})`);
  assert.equal(result.ramp, 1, "and back at full speed");

  const still = h.run(`(() => {
    const spin = createSpin();
    dragSpin(spin, "y", 0, 60);
    const before = spinOrientation(spin, "y");
    const moving = stepSpin(spin, 5, { spin: false, axis: "y", speed: 30 });
    return { moving, unchanged: before.every((value, index) => Math.abs(value - spinOrientation(spin, "y")[index]) < 1e-12) };
  })()`);
  assert.deepEqual(plain(still), { moving: false, unchanged: true }, "with spinning off it stays where it was dragged");

  const rebased = h.run(`(() => {
    const spin = createSpin();
    dragSpin(spin, "y", 30, 45);
    const before = spinOrientation(spin, "y");
    rebaseSpin(spin, before, "x");
    const after = spinOrientation(spin, "x");
    return before.every((value, index) => Math.abs(value - after[index]) < 1e-9);
  })()`);
  assert.equal(rebased, true, "changing the axis doesn't make the model jump");
});

test("3D render tile: settings are saved, and it explains when there is nothing to draw", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  assert.equal(h.get("#model-status").textContent, "Unavailable");
  assert.equal(h.get("#model-message").textContent, "Join a world to see your player.");
  h.sockets[0].message(initial(snapshot()));
  assert.equal(h.get("#model-message").hidden, false);
  assert.match(h.get("#model-message").textContent, /can't draw 3D/, "no WebGL in the test browser");

  assert.deepEqual(h.get("#model-axis").children.map(option => option.textContent), ["Turntable", "Head over heels", "Cartwheel"]);
  assert.equal(h.get("#model-spin").checked, true);
  assert.equal(h.get("#model-speed").value, "30");
  setValue(h.get("#model-spin"), false);
  setValue(h.get("#model-axis"), "z");
  setValue(h.get("#model-speed"), "60");
  await h.runTimers(400);
  assert.deepEqual(savedLayout(requests).settings.model, { spin: false, axis: "z", speed: 60 });
  assert.throws(() => h.run(`normalizeSettings({ model: { speed: 45 } })`), /Invalid model settings/);
  assert.throws(() => h.run(`normalizeSettings({ model: { axis: "w" } })`), /Invalid model settings/);
});

function ae2(overrides = {}) {
  const now = Date.now();
  const pick = item({ itemId: "minecraft:diamond_pickaxe", name: "Diamond Pickaxe", count: 1, maxCount: 1 });
  const chip = item({ itemId: "ae2:logic_processor", name: "Logic Processor", count: 1 });
  return { jobs: [
    { id: "job-1", item: chip, amount: "64", state: "running", startedAt: now - 90_000, endedAt: null,
      progress: null, detail: null },
    { id: "job-2", item: pick, amount: "1", state: "finished", startedAt: now - 300_000, endedAt: now - 120_000,
      progress: null, detail: null },
    { id: "job-3", item: pick, amount: "2", state: "cancelled", startedAt: null, endedAt: now - 60_000,
      progress: null, detail: null }],
  cpus: { seenAt: now - 5_000, open: true, selected: 2, list: [
    { serial: 1, name: "", storage: 65536, coProcessors: 4, job: null, amount: null, progress: 0, elapsedMillis: 0 },
    { serial: 2, name: "Main CPU", storage: 1048576, coProcessors: 16, job: chip, amount: "64", progress: 0.25,
      elapsedMillis: 90_000 }],
  detail: { elapsedMillis: 90_000, remaining: 48, total: 64, suspended: false, entries: [
    { item: chip, stored: "", active: "8", pending: "40" }] } }, ...overrides };
}

test("AE2 crafting is validated like the Java model", () => {
  const h = harness();
  const valid = ae2();
  assert.deepEqual(plain(h.apply(undefined, initial(snapshot({ ae2: valid }))).ae2), valid);
  assert.equal(h.apply(undefined, initial()).ae2, null, "null without AE2");
  assert.equal(h.apply(undefined, initial(snapshot({ ae2: { jobs: [], cpus: null } }))).ae2.cpus, null,
    "no CPUs until Crafting Status is opened");
  const [job] = valid.jobs;
  const cpu = valid.cpus.list[1];
  for (const bad of [{ ...valid, jobs: Array.from({ length: 65 }, () => job) },
    { ...valid, jobs: [{ ...job, progress: 1.5 }] }, { ...valid, jobs: [{ ...job, progress: "50%" }] },
    { ...valid, jobs: [{ ...job, state: "paused" }] }, { ...valid, jobs: [{ ...job, endedAt: 5 }] },
    { ...valid, jobs: [{ ...job, state: "finished" }] }, { ...valid, jobs: [{ ...job, amount: "9".repeat(33) }] },
    { ...valid, jobs: [{ ...job, item: empty() }] },
    { ...valid, cpus: { ...valid.cpus, list: [{ ...cpu, progress: 1.5 }] } },
    { ...valid, cpus: { ...valid.cpus, list: [{ ...cpu, amount: null }] } },
    { ...valid, cpus: { ...valid.cpus, detail: { ...valid.cpus.detail, remaining: 65 } } },
    { ...valid, jobs: [{ ...valid.jobs[1], detail: valid.cpus.detail }] },
    { ...valid, jobs: [{ ...job, detail: { ...valid.cpus.detail, remaining: 65 } }] },
    { ...valid, jobs: Array.from({ length: 9 }, () => ({ ...job,
      detail: { ...valid.cpus.detail, entries: Array(64).fill(valid.cpus.detail.entries[0]) } })) },
    { ...valid, cpus: { ...valid.cpus, list: Array.from({ length: 65 }, () => cpu) } }, "none", undefined]) {
    assert.throws(() => h.apply(undefined, initial(snapshot({ ae2: bad }))), JSON.stringify(bad)?.slice(0, 200));
  }
});

test("the AE2 crafting panel shows jobs, CPUs and the selected CPU's items", async () => {
  const h = harness();
  await h.flush();
  h.sockets[0].message({ ...initial(snapshot()), modVersion: "0.12+1.21.1" });
  assert.equal(h.get("#crafting-message").textContent, "Needs Applied Energistics 2.");
  assert.equal(h.get("#crafting-status").textContent, "Unavailable");

  h.sockets[0].message(update({ ae2: { jobs: [], cpus: null } }));
  assert.equal(h.get("#crafting-status").textContent, "No CPUs seen");
  assert.equal(h.get("#crafting-message").textContent, "Running crafting jobs appear here.");
  assert.match(h.get("#crafting-cpus-note").textContent, /Open Crafting Status/);

  h.sockets[0].message(update({ baseRevision: 7, revision: 8, ae2: ae2() }));
  assert.equal(h.get("#crafting-status").textContent, "Live");
  const rows = id => h.get(id).children.map(row => row.children[1].children.map(part => part.textContent));
  const jobs = rows("#crafting-jobs");
  assert.deepEqual(jobs.map(([name]) => name), ["Logic Processor × 64", "Diamond Pickaxe × 2", "Diamond Pickaxe × 1"],
    "running first, then the most recently ended");
  assert.equal(jobs[0][1], "Crafting · 25% · 1m 30s", "progress from the CPU crafting the same item and amount");
  assert.equal(jobs[1][1], "Cancelled · 1m ago");
  assert.equal(jobs[2][1], "Done · 2m ago · took 3m 0s");
  const cpus = rows("#crafting-cpus");
  assert.deepEqual(cpus[0].slice(0, 2), ["CPU 1", "Idle · 65,536 bytes · 4 co-processors"]);
  assert.deepEqual(cpus[1].slice(0, 2), ["Main CPU (selected)", "Logic Processor × 64 · 25% · 1m 30s"]);
  const block = () => h.get("#crafting-current").children;
  const [selected] = block();
  assert.equal(selected.children[0].textContent, "Selected CPU — 00:01:30", "on a server, the selected CPU's job");
  assert.equal(selected.children[1].children[0].textContent, "25%");
  const [cell] = selected.children[2].children;
  assert.equal(cell.dataset.state, "crafting", "tinted like AE2's Crafting Status");
  assert.deepEqual(cell.children[0].children.map(line => line.textContent), ["Crafting: 8", "Scheduled: 40"]);

  h.sockets[0].message(update({ baseRevision: 8, revision: 9, ae2: ae2({ cpus: { ...ae2().cpus, open: false, detail: null } }) }));
  assert.equal(h.get("#crafting-status").textContent, "Seen 5s ago", "as last seen once the screen closes");
  assert.equal(block().length, 0);

  const world = ae2({ cpus: null });
  world.jobs[0] = { ...world.jobs[0], id: "automation", progress: 0.5 };
  h.sockets[0].message(update({ baseRevision: 9, revision: 10, ae2: world }));
  assert.equal(rows("#crafting-jobs")[0][1], "Crafting · 50% · 1m 30s", "progress read from the singleplayer world");

  // In singleplayer every running job has its own items: one block each on top, the rest listed below.
  const items = { elapsedMillis: 64_000, remaining: 30, total: 100, suspended: true, entries: ae2().cpus.detail.entries };
  world.jobs = [{ ...world.jobs[0], detail: items }, { ...world.jobs[0], id: "second", amount: "8", detail: items },
    world.jobs[1]];
  h.sockets[0].message(update({ baseRevision: 10, revision: 11, ae2: world }));
  assert.deepEqual(block().map(job => job.children[0].textContent),
    ["Logic Processor × 64 — 00:01:04", "Logic Processor × 8 — 00:01:04"]);
  assert.equal(block()[0].children[1].children[0].textContent, "70% · paused");
  assert.deepEqual(rows("#crafting-jobs").map(([name]) => name), ["Diamond Pickaxe × 1"], "only jobs without a block");
});

// ------------------------------------------------------------------------------------------------ Ender Storage

const PERSONAL = "purple.purple.black.8667ba71-b85a-4004-af54-457a9734eed7";

function enderStorage(overrides = {}) {
  const now = Date.now();
  return { source: "world", last: "white.red.light_blue", list: [
    { key: "white.red.light_blue", owner: null, seenAt: now - 120_000, items: ["minecraft:diamond"], filled: 1, slots: 27 },
    { key: PERSONAL, owner: "Steve", seenAt: null, items: ["minecraft:ender_pearl"], filled: 1, slots: 27 }
  ], shown: [{ key: "white.red.light_blue", owner: null, seenAt: now - 120_000, contentsUnknown: false,
    contents: [item({ itemId: "minecraft:diamond", name: "Diamond" }), ...Array.from({ length: 26 }, empty)],
    log: [{ at: now - 60_000, delta: -3, item: item({ itemId: "minecraft:diamond", name: "Diamond", count: 1 }) },
      { at: now - 90_000, delta: 12, item: item({ itemId: "minecraft:cobblestone", name: "Cobblestone", count: 1 }) }] }],
  ...overrides };
}

test("Ender Storage chests are validated like the Java model", () => {
  const h = harness();
  const valid = enderStorage();
  assert.deepEqual(plain(h.apply(undefined, initial(snapshot({ enderStorage: valid }))).enderStorage), valid);
  assert.equal(h.apply(undefined, initial()).enderStorage, null, "null without Ender Storage");
  const entry = valid.list[0];
  const shown = valid.shown[0];
  const change = shown.log[0];
  for (const bad of [{ ...valid, source: "server" }, { ...valid, last: "White.red.blue" },
    { ...valid, last: "white.red" }, { ...valid, list: [{ ...entry, key: "white.red.blue.STEVE" }] },
    { ...valid, list: [{ ...entry, owner: "" }] }, { ...valid, list: [{ ...entry, seenAt: "now" }] },
    { ...valid, list: [{ ...entry, filled: 129 }] }, { ...valid, list: [{ ...entry, items: ["Diamond"] }] },
    { ...valid, list: Array.from({ length: 257 }, () => entry) },
    { ...valid, shown: Array.from({ length: 9 }, () => shown) },
    { ...valid, shown: [{ ...shown, contentsUnknown: true }] },
    { ...valid, shown: [{ ...shown, log: Array.from({ length: 501 }, () => change) }] },
    { ...valid, shown: [{ ...shown, log: [{ ...change, delta: 0 }] }] },
    { ...valid, shown: [{ ...shown, log: [{ ...change, delta: 1.5 }] }] },
    { ...valid, shown: [{ ...shown, log: [{ ...change, item: null }] }] },
    "none", undefined]) {
    assert.throws(() => h.apply(undefined, initial(snapshot({ enderStorage: bad }))), JSON.stringify(bad)?.slice(0, 200));
  }
  // A logged Ender Storage chest item carries its frequency's contents, as Java sends it.
  const chestItem = item({ itemId: "enderstorage:ender_chest", name: "Ender Chest", count: 1,
    contents: [item({ itemId: "minecraft:diamond", name: "Diamond", count: 3 })] });
  const withChest = { ...valid, shown: [{ ...shown, log: [{ ...change, item: chestItem }] }] };
  assert.equal(h.apply(undefined, initial(snapshot({ enderStorage: withChest }))).enderStorage.shown[0].log[0]
    .item.contents.length, 1);
});

test("the Ender Storage panel lists chests with their colours, searches, and shows the chest and its changes", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  const pearl = { id: "minecraft:ender_pearl", name: "Ender Pearl", icon: null };
  h.sockets[0].message({ ...initial(snapshot({ registries: registries({ items: [pearl] }) })),
    modVersion: "0.12+1.21.1" });
  assert.equal(h.get("#enderStorage-message").textContent, "Needs Ender Storage.");
  assert.equal(h.get("#enderStorage-status").textContent, "Unavailable");

  h.sockets[0].message(update({ enderStorage: enderStorage() }));
  const rows = () => h.get("#enderStorage-list").children;
  const names = () => rows().map(row => row.children[0].textContent);
  const swatches = element => element.children.map(swatch => swatch.title);
  assert.deepEqual(rows().map(row => row.children.map(part => part.textContent)), [
    ["White / Red / Light Blue", "1/27", "public · seen 2m ago"],
    ["Purple / Purple / Black · Steve", "1/27", "personal · Steve"]]);
  assert.deepEqual(swatches(rows()[0].children[0].children[0]), ["White", "Red", "Light Blue"], "rows show the colour code");
  assert.deepEqual(swatches(h.get("#enderStorage-colours")), ["White", "Red", "Light Blue"], "and so does the header");
  assert.equal(h.get("#enderStorage-status").textContent, "White / Red / Light Blue");
  assert.equal(h.get("#enderStorage-picker").hidden, true, "the last opened chest is shown, the search folded away");
  const visible = () => h.get("#enderStorage-grid").children.filter(slot => !slot.hidden);
  assert.equal(visible().length, 27);
  assert.equal(slotParts(visible()[0]).fallback.textContent, "DI");

  const log = () => h.get("#enderStorage-log").children.map(row => row.children.slice(1).map(part => part.textContent));
  assert.equal(h.get("#enderStorage-changes").hidden, false);
  assert.deepEqual(log(), [["−3", "Diamond", "1m ago"], ["+12", "Cobblestone", "1m ago"]], "newest first");
  assert.equal(h.get("#enderStorage-log").children[0].className, "ender-log-row loss");

  h.get("#enderStorage-pick").emit("click");
  assert.equal(h.get("#enderStorage-picker").hidden, false, "☰ brings the search back");
  const search = text => {
    h.get("#enderStorage-search").value = text;
    h.get("#enderStorage-search").emit("input");
  };
  search("light blue");
  assert.deepEqual(names(), ["White / Red / Light Blue"], "by colour");
  search("light_blue");
  assert.deepEqual(names(), ["White / Red / Light Blue"], "by colour id");
  search("steve");
  assert.deepEqual(names(), ["Purple / Purple / Black · Steve"], "by owner");
  search("ender pearl");
  assert.deepEqual(names(), ["Purple / Purple / Black · Steve"], "by item name");
  search("");

  rows()[1].emit("click");
  assert.equal(h.get("#enderStorage-picker").hidden, true, "picking a chest hides the search");
  assert.equal(h.run("displaySettings().enderStorage.selected"), PERSONAL);
  assert.equal(h.get("#enderStorage-message").textContent, "Loading…");
  assert.equal(h.get("#enderStorage-changes").hidden, true, "no log until it arrives");
  h.sockets[0].message(update({ baseRevision: 7, revision: 8, capturedAt: 102, enderStorage: enderStorage({ source: "remembered",
    shown: [{ key: PERSONAL, owner: "Steve", seenAt: null, contentsUnknown: true, contents: [], log: [] }] }) }));
  assert.equal(h.get("#enderStorage-message").textContent, "Contents not known yet. Open the chest once in game.");
  assert.equal(h.get("#enderStorage-note").hidden, false, "servers list only opened chests");
  await h.runTimers(400);
  assert.equal(savedLayout(requests).settings.enderStorage.selected, PERSONAL);
});

test("Ender Storage 1 to 4 each show their own chest, and chests can be renamed on the dashboard", async () => {
  const requests = [];
  const h = harness(defaultFetch(null, requests));
  await h.flush();
  h.sockets[0].message({ ...initial(snapshot({ enderStorage: enderStorage() })), modVersion: "0.12+1.21.1" });
  const chips = h.get("#tile-toggles").children.filter(element => element.textContent.startsWith("Ender Storage"));
  assert.deepEqual(chips.map(chip => [chip.textContent, chip.hidden]),
    ["Ender Storage", "Ender Storage 2", "Ender Storage 3", "Ender Storage 4"].map(label => [label, false]));
  h.get("#enderStorage2-pick").emit("click");
  h.get("#enderStorage2-list").children[1].emit("click");
  assert.equal(h.run("displaySettings().enderStorage.selected"), "last", "the first panel keeps its own pick");
  assert.equal(h.get("#enderStorage2-status").textContent, "Purple / Purple / Black · Steve");
  assert.equal(h.get("#enderStorage-status").textContent, "White / Red / Light Blue");

  h.get("#enderStorage-rename").emit("click");
  h.get("#enderStorage-name").value = "Ores";
  h.get("#enderStorage-name").emit("keydown", { key: "Enter" });
  assert.equal(h.get("#enderStorage-status").textContent, "Ores");
  assert.equal(h.get("#enderStorage2-list").children[0].children[0].textContent, "Ores");
  await h.runTimers(400);
  const saved = savedLayout(requests);
  assert.deepEqual(saved.backpackNames, { "white.red.light_blue": "Ores" });
  assert.equal(saved.settings.enderStorage2.selected, PERSONAL);
});

test("the Ender Storage panels' selection is a validated setting", () => {
  const h = harness();
  const normalize = value => h.run(`normalizeSettings(${JSON.stringify(value)})`);
  for (const id of ["enderStorage", "enderStorage2", "enderStorage3", "enderStorage4"]) {
    assert.equal(normalize({})[id].selected, "last", id);
    assert.equal(normalize({ [id]: { selected: PERSONAL } })[id].selected, PERSONAL, id);
    for (const bad of ["LAST", "white.red", "White.red.blue", `${PERSONAL}x`, IRON_PACK, 7, null]) {
      assert.throws(() => normalize({ [id]: { selected: bad } }), `${id} ${bad}`);
    }
  }
});

test("with Ender Storage, the inventory's ender chest slot opens the chest opened last", async () => {
  const h = harness();
  await h.flush();
  h.sockets[0].message({ ...initial(snapshot({ enderStorage: enderStorage() })), modVersion: "0.12+1.21.1" });
  extras(h)[1].emit("click", { clientX: 50, clientY: 60 });
  const windows = () => h.get("#windows").children;
  assert.equal(windows().length, 1);
  const [head, note, grid] = windows()[0].children;
  assert.equal(head.children[0].textContent, "White / Red / Light Blue");
  assert.equal(note.textContent, "Live", "singleplayer reads it live");
  assert.equal(slotParts(grid.children[0]).fallback.textContent, "DI");
  h.sockets[0].message(update({ enderStorage: enderStorage({ last: null }) }));
  assert.match(windows()[0].children[1].textContent, /Open an Ender Storage chest/);
});
