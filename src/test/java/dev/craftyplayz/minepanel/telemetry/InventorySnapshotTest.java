package dev.craftyplayz.minepanel.telemetry;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

public final class InventorySnapshotTest {
    public static void main(String[] args) {
        testItems();
        testCollectionAndValidation();
        testChangesAndBaselines();
        testBackpacks();
        testAe2();
        testEnderStorage();
        System.out.println("MinePanel immutable inventory telemetry tests passed.");
    }

    private static void testBackpacks() {
        String uuid = "123e4567-e89b-12d3-a456-426614174000";
        var entry = new BackpacksSnapshot.Entry(uuid, "Mining \"bag\"", "Steve", 1000L, null, List.of("minecraft:stone"), 1, 27,
                "backpack", null);
        var shown = new BackpacksSnapshot.Shown(uuid, "Mining", false, List.of(item(3), ItemSnapshot.emptyItem()),
                "backpack", null);
        var at = new BackpacksSnapshot.Position("minecraft:the_nether", -5, 64, 12);
        var storage = new BackpacksSnapshot.Entry(uuid, "Chest", null, null, null, List.of(), 0, 27, "storage", at);
        var shownStorage = new BackpacksSnapshot.Shown(uuid, "Chest", true, List.of(), "storage", at);
        var snapshot = new BackpacksSnapshot("world", uuid, List.of(entry, storage), List.of(shown, shownStorage));
        String position = "{\"dimension\":\"minecraft:the_nether\",\"x\":-5,\"y\":64,\"z\":12}";
        check(snapshot.toJson().equals("{\"source\":\"world\",\"last\":\"" + uuid + "\",\"list\":[{\"uuid\":\"" + uuid
                + "\",\"name\":\"Mining \\\"bag\\\"\",\"player\":\"Steve\",\"openedAt\":1000,\"icon\":null,"
                + "\"items\":[\"minecraft:stone\"],\"filled\":1,\"slots\":27,\"kind\":\"backpack\",\"position\":null},"
                + "{\"uuid\":\"" + uuid + "\",\"name\":\"Chest\",\"player\":null,\"openedAt\":null,\"icon\":null,"
                + "\"items\":[],\"filled\":0,\"slots\":27,\"kind\":\"storage\",\"position\":" + position + "}],"
                + "\"shown\":[{\"uuid\":\"" + uuid
                + "\",\"name\":\"Mining\",\"contentsUnknown\":false,\"contents\":[" + item(3).toJson() + ","
                + ItemSnapshot.emptyItem().toJson() + "],\"kind\":\"backpack\",\"position\":null},{\"uuid\":\"" + uuid
                + "\",\"name\":\"Chest\",\"contentsUnknown\":true,\"contents\":[],\"kind\":\"storage\",\"position\":"
                + position + "}]}"), "backpacks JSON: " + snapshot.toJson());
        invalid(() -> new BackpacksSnapshot("server", null, List.of(), List.of()));
        invalid(() -> new BackpacksSnapshot("world", "nope", List.of(), List.of()));
        invalid(() -> new BackpacksSnapshot("world", null, List.of(), java.util.Collections.nCopies(9, shown)));
        invalid(() -> new BackpacksSnapshot.Entry("bad", "", null, null, null, List.of(), 0, 0, "backpack", null));
        invalid(() -> new BackpacksSnapshot.Entry(uuid, "", null, null, null, List.of("Bad Id"), 0, 0, "backpack", null));
        invalid(() -> new BackpacksSnapshot.Entry(uuid, "", null, null, null, List.of(), 0, 129, "backpack", null));
        invalid(() -> new BackpacksSnapshot.Entry(uuid, "", null, null, null, List.of(), 0, 0, "chest", null));
        invalid(() -> new BackpacksSnapshot.Entry(uuid, "", null, null, null, List.of(), 0, 0, "storage", null));
        invalid(() -> new BackpacksSnapshot.Entry(uuid, "", null, null, null, List.of(), 0, 0, "backpack", at));
        invalid(() -> new BackpacksSnapshot.Shown(uuid, "", true, List.of(item(1)), "backpack", null));
        invalid(() -> new BackpacksSnapshot.Shown(uuid, "", false, java.util.Collections.nCopies(129, item(1)),
                "backpack", null));
        invalid(() -> new BackpacksSnapshot.Shown(uuid, "", true, List.of(), "storage", null));
        invalid(() -> new BackpacksSnapshot.Shown(uuid, "", true, List.of(), null, null));
        invalid(() -> new BackpacksSnapshot.Position("Overworld", 0, 0, 0));
    }

    private static void testItems() {
        ItemSnapshot empty = ItemSnapshot.emptyItem();
        check(empty.toJson().equals("{\"empty\":true,\"itemId\":null,\"name\":null,\"count\":0,\"maxCount\":0,"
                + "\"damage\":null,\"maxDamage\":null,\"remainingDurability\":null,\"enchantments\":[],"
                + "\"icon\":null,\"foil\":false,\"tooltip\":[],\"contentsUnknown\":false,\"contents\":null}"),
                "empty items have explicit null/zero metadata");
        var name = new ItemSnapshot.TooltipSegment("Sharp \"Sword\"", "#55ffff", "bi");
        var lore = new ItemSnapshot.TooltipSegment("Lore", null, "");
        ItemSnapshot styled = new ItemSnapshot(false, "minecraft:diamond_sword", "Sword", 1, 1, null, null,
                List.of(), "e0-1a2b", true, List.of(List.of(name), List.of(), List.of(lore)));
        check(styled.toJson().endsWith("\"icon\":\"e0-1a2b\",\"foil\":true,\"tooltip\":[[{\"text\":\"Sharp \\\"Sword\\\"\","
                        + "\"color\":\"#55ffff\",\"format\":\"bi\"}],[],[{\"text\":\"Lore\",\"color\":null,\"format\":\"\"}]],\"contentsUnknown\":false,\"contents\":null}"),
                "icon key, glint and styled tooltip lines serialized");
        invalid(() -> new ItemSnapshot(true, null, null, 0, 0, null, null, List.of(), "e0-1", false, List.of()));
        invalid(() -> new ItemSnapshot(false, "minecraft:stone", "Stone", 1, 64, null, null, List.of(),
                "../etc", false, List.of()));
        invalid(() -> new ItemSnapshot.TooltipSegment("x", "red", ""));
        invalid(() -> new ItemSnapshot.TooltipSegment("x", null, "z"));
        invalid(() -> new ItemSnapshot.TooltipSegment("", null, ""));
        invalid(() -> new ItemSnapshot(false, "minecraft:stone", "Stone", 1, 64, null, null, List.of(), null, false,
                java.util.Collections.nCopies(65, List.of())));
        List<ItemSnapshot.Enchantment> enchantments = new ArrayList<>();
        enchantments.add(new ItemSnapshot.Enchantment("minecraft:unbreaking", "Unbreaking \"III\"\n", 3));
        ItemSnapshot tool = new ItemSnapshot(false, "minecraft:diamond_pickaxe", "Tool \"\\\n\t\u0001😀",
                1, 1, 15, 100, enchantments);
        enchantments.clear();
        check(tool.enchantments().size() == 1 && tool.remainingDurability() == 85,
                "enchantments copied and remaining durability derived");
        check(tool.toJson().contains("\"remainingDurability\":85")
                        && tool.toJson().contains("Tool \\\"\\\\\\n\\t\\u0001😀")
                        && tool.toJson().contains("Unbreaking \\\"III\\\"\\n"),
                "item names and enchantments are JSON escaped");
        immutable(() -> tool.enchantments().clear());
        check(item(2).remainingDurability() == null, "ordinary stacks have no durability");
        check(new ItemSnapshot(false, "minecraft:bow", "Bow", 1, 1, 100, 100, List.of())
                .remainingDurability() == 0, "exhausted durability is zero");
        invalid(() -> new ItemSnapshot(true, "minecraft:air", null, 0, 0, null, null, List.of()));
        invalid(() -> new ItemSnapshot(false, "bad id", "name", 1, 64, null, null, List.of()));
        invalid(() -> new ItemSnapshot(false, "minecraft:stone", "x".repeat(257), 1, 64, null, null, List.of()));
        invalid(() -> new ItemSnapshot(false, "minecraft:stone", "\ud800", 1, 64, null, null, List.of()));
        invalid(() -> item(0));
        invalid(() -> item(-1));
        invalid(() -> item(ItemSnapshot.MAX_COUNT + 1));
        invalid(() -> new ItemSnapshot(false, "minecraft:stone", "Stone", 1, 0, null, null, List.of()));
        invalid(() -> new ItemSnapshot(false, "minecraft:bow", "Bow", 1, 1, 1, null, List.of()));
        invalid(() -> new ItemSnapshot(false, "minecraft:bow", "Bow", 1, 1, -1, 100, List.of()));
        invalid(() -> new ItemSnapshot(false, "minecraft:bow", "Bow", 1, 1, 101, 100, List.of()));
        invalid(() -> new ItemSnapshot(false, "minecraft:bow", "Bow", 1, 1, 0, 0, List.of()));
        invalid(() -> new ItemSnapshot.Enchantment("invalid", "Enchant", 1));
        invalid(() -> new ItemSnapshot.Enchantment("minecraft:unbreaking", "Enchant", 0));
        invalid(() -> new ItemSnapshot.Enchantment("minecraft:unbreaking", "Enchant", 256));
        invalid(() -> new ItemSnapshot(false, "minecraft:stone", "Stone", 1, 64, null, null,
                Collections.nCopies(65, new ItemSnapshot.Enchantment("minecraft:unbreaking", "Unbreaking", 1))));
        invalid(() -> new ItemSnapshot(false, "minecraft:stone", "Stone", 1, 64, null, null,
                Collections.singletonList(null)));
    }

    private static void testCollectionAndValidation() {
        List<ItemSnapshot> slots = emptySlots();
        slots.set(0, item(4));
        slots.set(9, item(2));
        slots.set(35, item(3));
        Map<String, ItemSnapshot> equipment = emptyEquipment();
        equipment.put("mainhand", slots.get(0));
        InventorySnapshot snapshot = new InventorySnapshot(slots, 0, equipment);
        slots.clear();
        equipment.clear();
        check(snapshot.slots().size() == 36 && snapshot.slots().get(35).count() == 3,
                "inventory contains hotbar and main slots and copies input containers");
        check(snapshot.equipment().get("mainhand").count() == 4, "mainhand matches selection");
        immutable(() -> snapshot.slots().clear());
        immutable(() -> snapshot.equipment().clear());
        AtomicInteger reads = new AtomicInteger();
        AtomicInteger equipmentReads = new AtomicInteger();
        InventorySnapshot collected = InventorySnapshot.collect(index -> {
            check(index == reads.getAndIncrement(), "collector reads inventory indices once in order");
            return snapshot.slots().get(index);
        }, 0, key -> {
            check(!key.equals("mainhand"), "collector derives held stack without a second live read");
            equipmentReads.incrementAndGet();
            return snapshot.equipment().get(key);
        });
        check(snapshot.equals(collected) && reads.get() == 36 && equipmentReads.get() == 5,
                "pure collection adapter captures an immutable value snapshot");
        check(snapshot.accessories().isEmpty() && snapshot.toJson().endsWith(",\"accessories\":[]}"),
                "an inventory without accessory slots sends an empty accessories list");
        InventorySnapshot wearing = snapshot.withAccessories(List.of(item(1)));
        check(wearing.toDeltaJson(snapshot).equals("{\"accessories\":[" + item(1).toJson() + "]}")
                        && wearing.toDeltaJson(wearing).equals("{}"),
                "accessories are sent whole when they change, and not at all otherwise");
        invalid(() -> snapshot.withAccessories(List.of(ItemSnapshot.emptyItem())));
        invalid(() -> snapshot.withAccessories(java.util.Collections.nCopies(InventorySnapshot.MAX_ACCESSORIES + 1, item(1))));
        invalid(() -> new InventorySnapshot(List.of(), 0, emptyEquipment()));
        invalid(() -> new InventorySnapshot(emptySlots(), -1, emptyEquipment()));
        invalid(() -> new InventorySnapshot(emptySlots(), 9, emptyEquipment()));
        Map<String, ItemSnapshot> extra = emptyEquipment();
        extra.put("extra", ItemSnapshot.emptyItem());
        invalid(() -> new InventorySnapshot(emptySlots(), 0, extra));
        Map<String, ItemSnapshot> missing = emptyEquipment();
        missing.remove("feet");
        invalid(() -> new InventorySnapshot(emptySlots(), 0, missing));
        Map<String, ItemSnapshot> wrongHeld = emptyEquipment();
        wrongHeld.put("mainhand", item(1));
        invalid(() -> new InventorySnapshot(emptySlots(), 0, wrongHeld));
        List<ItemSnapshot> nullSlot = emptySlots();
        nullSlot.set(4, null);
        invalid(() -> new InventorySnapshot(nullSlot, 0, emptyEquipment()));
        invalid(() -> InventorySnapshot.collect(index -> ItemSnapshot.emptyItem(), 0, key -> null));
        invalid(() -> new PlayerSnapshot(0, 0, true, 0L, "minecraft:overworld", 0.0, 0.0, 0.0,
                20.0, 20.0, 0.0, null));
        invalid(() -> new PlayerSnapshot(0, 0, false, null, null, null, null, null, null, null, null, snapshot));
    }

    private static void testChangesAndBaselines() {
        TelemetryStore store = new TelemetryStore();
        PlayerSnapshot unavailable = store.player();
        check(unavailable.inventory() == null && unavailable.toJson().contains("\"inventory\":null"),
                "unavailable inventory is null");
        InventorySnapshot inventory = InventorySnapshot.empty();
        publish(store, inventory);
        PlayerSnapshot first = store.player();
        check(first.toDeltaJson(unavailable).contains("\"baseRevision\":0")
                        && first.toDeltaJson(unavailable).contains("\"inventory\":{\"slots\":[{\"empty\":true"),
                "availability transition sends full inventory and baseline");
        check(!first.toJson().contains("baseRevision") && first.toDeltaJson(null).equals(first.toJson()),
                "initial snapshots have no baseline");
        check(!publish(store, InventorySnapshot.empty()) && store.player() == first,
                "equal captured values do not advance revisions or replace snapshots");

        List<ItemSnapshot> slots = emptySlots();
        slots.set(0, item(8));
        inventory = collect(slots, 0, emptyEquipment());
        publish(store, inventory);
        PlayerSnapshot stack = store.player();
        String delta = stack.toDeltaJson(first);
        check(delta.contains("\"baseRevision\":1") && delta.contains("\"index\":0")
                        && !delta.contains("\"index\":1") && delta.contains("\"equipment\":{\"mainhand\":")
                        && !delta.contains("selectedHotbarSlot"), "stack changes include only changed slot and held equipment");

        slots.set(0, item(3));
        slots.set(9, item(5));
        inventory = collect(slots, 0, emptyEquipment());
        publish(store, inventory);
        PlayerSnapshot split = store.player();
        check(split.toDeltaJson(stack).contains("\"index\":0")
                        && split.toDeltaJson(stack).contains("\"index\":9")
                        && !split.toDeltaJson(stack).contains("\"index\":8"), "split emits two changed indices only");
        slots.set(9, ItemSnapshot.emptyItem());
        slots.set(35, item(5));
        publish(store, collect(slots, 0, emptyEquipment()));
        PlayerSnapshot moved = store.player();
        check(moved.toDeltaJson(split).contains("\"index\":9,\"item\":{\"empty\":true")
                        && moved.toDeltaJson(split).contains("\"index\":35")
                        && !moved.toDeltaJson(split).contains("\"equipment\""), "move clears source and fills destination");
        publish(store, collect(slots, 1, emptyEquipment()));
        PlayerSnapshot selected = store.player();
        check(selected.toDeltaJson(moved).contains("\"selectedHotbarSlot\":1")
                        && selected.toDeltaJson(moved).contains("\"mainhand\":{\"empty\":true")
                        && !selected.toDeltaJson(moved).contains("\"slots\""), "selection updates held item without unchanged slots");
        slots.set(1, new ItemSnapshot(false, "minecraft:bow", "Bow", 1, 1, 10, 100,
                List.of(new ItemSnapshot.Enchantment("minecraft:unbreaking", "Unbreaking", 1))));
        publish(store, collect(slots, 1, emptyEquipment()));
        PlayerSnapshot enchanted = store.player();
        slots.set(1, new ItemSnapshot(false, "minecraft:bow", "Renamed bow", 1, 1, 11, 100,
                List.of(new ItemSnapshot.Enchantment("minecraft:unbreaking", "Unbreaking", 2))));
        publish(store, collect(slots, 1, emptyEquipment()));
        PlayerSnapshot worn = store.player();
        check(worn.toDeltaJson(enchanted).contains("\"index\":1")
                        && worn.toDeltaJson(enchanted).contains("\"remainingDurability\":89")
                        && worn.toDeltaJson(enchanted).contains("\"level\":2")
                        && worn.toDeltaJson(enchanted).contains("\"name\":\"Renamed bow\"")
                        && worn.toDeltaJson(enchanted).contains("\"equipment\":{\"mainhand\":"),
                "durability, enchantment and display-name changes publish slot and held metadata");

        Map<String, ItemSnapshot> equipment = emptyEquipment();
        equipment.put("head", item(1));
        equipment.put("offhand", item(2));
        publish(store, collect(slots, 1, equipment));
        PlayerSnapshot equipped = store.player();
        check(equipped.toDeltaJson(worn).contains("\"equipment\":{\"head\":")
                        && equipped.toDeltaJson(worn).contains("\"offhand\":")
                        && !equipped.toDeltaJson(worn).contains("\"mainhand\""), "equipment delta contains changed keys only");
        publish(store, collect(slots, 1, emptyEquipment()));
        PlayerSnapshot removed = store.player();
        check(removed.toDeltaJson(equipped).contains("\"head\":{\"empty\":true"),
                "equipment removal is explicit empty item");
        store.updatePlayer(2000, 1L, "minecraft:the_nether", 1.0, 65.0, 2.0, 19.0, 20.0, 0.0, removed.inventory());
        PlayerSnapshot playerChange = store.player();
        check(!playerChange.toDeltaJson(removed).contains("\"inventory\"")
                        && playerChange.toDeltaJson(removed).contains("\"position\":{\"y\":65.0}")
                        && playerChange.toDeltaJson(removed).contains("\"health\":19.0"),
                "existing player changes remain sparse and unchanged inventory is omitted");
        store.markUnavailable(3000);
        check(store.player().toDeltaJson(playerChange).contains("\"inventory\":null")
                        && store.player().toDeltaJson(playerChange).contains("\"baseRevision\":" + playerChange.revision()),
                "disconnect clears inventory with its baseline");
        PlayerSnapshot disconnected = store.player();
        store.updatePlayer(4000, 0L, "minecraft:overworld", 1.0, 64.0, 2.0, 20.0, 20.0, 0.0);
        check(store.player().inventory().equals(InventorySnapshot.empty())
                        && store.player().toDeltaJson(disconnected).contains("\"baseRevision\":" + disconnected.revision()),
                "legacy update overload supplies an empty available inventory on reconnect");
    }

    private static boolean publish(TelemetryStore store, InventorySnapshot inventory) {
        return store.updatePlayer(1000, 0L, "minecraft:overworld", 1.0, 64.0, 2.0, 20.0, 20.0, 0.0, inventory);
    }

    private static InventorySnapshot collect(List<ItemSnapshot> slots, int selected, Map<String, ItemSnapshot> equipment) {
        return InventorySnapshot.collect(slots::get, selected, equipment::get);
    }

    private static void testAe2() {
        var detail = new Ae2Snapshot.Detail(90_000, 48, 64, false,
                List.of(new Ae2Snapshot.Entry(item(1), "", "8", "40")));
        var job = new Ae2Snapshot.Job("j1", item(1), "64", "running", 1000L, null, 0.5, null);
        var done = new Ae2Snapshot.Job("j2", item(1), "1,024", "finished", null, 2000L, null, null);
        var busy = new Ae2Snapshot.Cpu(2, "Main", 65536, 4, item(1), "64", 0.25, 90_000);
        var idle = new Ae2Snapshot.Cpu(1, "", 1024, 0, null, null, 0, 0);
        var snapshot = new Ae2Snapshot(List.of(job, done), new Ae2Snapshot.Cpus(5000, true, 2, List.of(idle, busy), detail));
        String stone = item(1).toJson();
        check(snapshot.toJson().equals("{\"jobs\":[{\"id\":\"j1\",\"item\":" + stone + ",\"amount\":\"64\",\"state\":"
                + "\"running\",\"startedAt\":1000,\"endedAt\":null,\"progress\":0.5,\"detail\":null},{\"id\":\"j2\",\"item\":" + stone
                + ",\"amount\":\"1,024\",\"state\":\"finished\",\"startedAt\":null,\"endedAt\":2000,\"progress\":null,\"detail\":null}],"
                + "\"cpus\":{\"seenAt\":5000,"
                + "\"open\":true,\"selected\":2,\"list\":[{\"serial\":1,\"name\":\"\",\"storage\":1024,\"coProcessors\":0,"
                + "\"job\":null,\"amount\":null,\"progress\":0.0,\"elapsedMillis\":0},{\"serial\":2,\"name\":\"Main\","
                + "\"storage\":65536,\"coProcessors\":4,\"job\":" + stone + ",\"amount\":\"64\",\"progress\":0.25,"
                + "\"elapsedMillis\":90000}],\"detail\":{\"elapsedMillis\":90000,\"remaining\":48,\"total\":64,"
                + "\"suspended\":false,\"entries\":[{\"item\":" + stone + ",\"stored\":\"\",\"active\":\"8\","
                + "\"pending\":\"40\"}]}}}"), "AE2 crafting JSON");
        check(new Ae2Snapshot(List.of(), null).toJson().equals("{\"jobs\":[],\"cpus\":null}"), "no CPUs seen yet");
        invalid(() -> new Ae2Snapshot(java.util.Collections.nCopies(65, job), null));
        invalid(() -> new Ae2Snapshot.Job("j", item(1), "1", "running", null, 5L, null, null));
        invalid(() -> new Ae2Snapshot.Job("j", item(1), "1", "finished", null, null, null, null));
        invalid(() -> new Ae2Snapshot.Job("j", item(1), "1", "paused", null, 5L, null, null));
        invalid(() -> new Ae2Snapshot.Job("j", item(1), "1", "running", null, null, 1.5, null));
        invalid(() -> new Ae2Snapshot.Job("j", item(1), "1", "finished", null, 5L, null, detail));
        var withDetail = new Ae2Snapshot.Job("j3", item(1), "1", "running", null, null, 0.0, detail);
        check(withDetail.toJson().endsWith(",\"detail\":" + detail.toJson() + "}"), "a world job's own items");
        var many = new Ae2Snapshot.Detail(0, 0, 0, false, java.util.Collections.nCopies(64, detail.entries().get(0)));
        invalid(() -> new Ae2Snapshot(java.util.Collections.nCopies(9,
                new Ae2Snapshot.Job("j", item(1), "1", "running", null, null, null, many)), null));
        invalid(() -> new Ae2Snapshot.Cpu(1, "", 0, 0, item(1), null, 0, 0));
        invalid(() -> new Ae2Snapshot.Cpu(1, "", 0, 0, null, null, 1.5, 0));
        invalid(() -> new Ae2Snapshot.Detail(0, 65, 64, false, List.of()));
    }

    private static void testEnderStorage() {
        String personal = "purple.purple.black.8667ba71-b85a-4004-af54-457a9734eed7";
        var entry = new EnderStorageSnapshot.Entry("white.red.light_blue", null, 1000L, List.of("minecraft:stone"), 1, 27);
        var mine = new EnderStorageSnapshot.Entry(personal, "Steve", null, List.of(), 0, 9);
        var change = new EnderStorageSnapshot.Change(2000, -3, item(1));
        var shown = new EnderStorageSnapshot.Shown("white.red.light_blue", null, 1000L, false,
                List.of(item(3), ItemSnapshot.emptyItem()), List.of(change));
        var unseen = new EnderStorageSnapshot.Shown(personal, "Steve", null, true, List.of(), List.of());
        var snapshot = new EnderStorageSnapshot("remembered", "white.red.light_blue", List.of(entry, mine),
                List.of(shown, unseen));
        check(snapshot.toJson().equals("{\"source\":\"remembered\",\"last\":\"white.red.light_blue\",\"list\":["
                + "{\"key\":\"white.red.light_blue\",\"owner\":null,\"seenAt\":1000,\"items\":[\"minecraft:stone\"],"
                + "\"filled\":1,\"slots\":27},{\"key\":\"" + personal + "\",\"owner\":\"Steve\",\"seenAt\":null,"
                + "\"items\":[],\"filled\":0,\"slots\":9}],\"shown\":[{\"key\":\"white.red.light_blue\",\"owner\":null,"
                + "\"seenAt\":1000,\"contentsUnknown\":false,\"contents\":[" + item(3).toJson() + ","
                + ItemSnapshot.emptyItem().toJson() + "],\"log\":[{\"at\":2000,\"delta\":-3,\"item\":" + item(1).toJson()
                + "}]},{\"key\":\"" + personal + "\",\"owner\":\"Steve\",\"seenAt\":null,\"contentsUnknown\":true,"
                + "\"contents\":[],\"log\":[]}]}"), "Ender Storage JSON");
        invalid(() -> new EnderStorageSnapshot("server", null, List.of(), List.of()));
        invalid(() -> new EnderStorageSnapshot("world", "White.red.blue", List.of(), List.of()));
        invalid(() -> new EnderStorageSnapshot.Entry("white.red", null, null, List.of(), 0, 27));
        invalid(() -> new EnderStorageSnapshot.Entry("white.red.blue.STEVE", null, null, List.of(), 0, 27));
        invalid(() -> new EnderStorageSnapshot.Entry("white.red.blue", "", null, List.of(), 0, 27));
        invalid(() -> new EnderStorageSnapshot.Entry("white.red.blue", null, null, List.of(), 28, 27));
        invalid(() -> new EnderStorageSnapshot.Change(0, 0, item(1)));
        invalid(() -> new EnderStorageSnapshot.Change(0, 1, ItemSnapshot.emptyItem()));
        invalid(() -> new EnderStorageSnapshot.Shown("white.red.blue", null, null, true, List.of(item(1)), List.of()));
        invalid(() -> new EnderStorageSnapshot.Shown("white.red.blue", null, null, false, List.of(),
                Collections.nCopies(EnderStorageSnapshot.MAX_LOG + 1, change)));
    }

    public static ItemSnapshot item(int count) {
        return new ItemSnapshot(false, "minecraft:stone", "Stone", count, 64, null, null, List.of());
    }

    public static List<ItemSnapshot> emptySlots() {
        return new ArrayList<>(Collections.nCopies(36, ItemSnapshot.emptyItem()));
    }

    public static Map<String, ItemSnapshot> emptyEquipment() {
        Map<String, ItemSnapshot> result = new HashMap<>();
        InventorySnapshot.EQUIPMENT_KEYS.forEach(key -> result.put(key, ItemSnapshot.emptyItem()));
        return result;
    }

    private static void invalid(Runnable action) {
        try {
            action.run();
            throw new AssertionError("invalid immutable metadata accepted");
        } catch (IllegalArgumentException | NullPointerException expected) {
        }
    }

    private static void immutable(Runnable action) {
        try {
            action.run();
            throw new AssertionError("immutable container mutated");
        } catch (UnsupportedOperationException expected) {
        }
    }

    private static void check(boolean value, String message) {
        if (!value) throw new AssertionError(message);
    }
}
