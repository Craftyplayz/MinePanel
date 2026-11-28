package dev.craftyplayz.minepanel.ae2;

//? if neoforge {
/*import appeng.api.networking.crafting.CraftingJobStatus;
import appeng.api.networking.crafting.ICraftingCPU;
import appeng.api.networking.crafting.ICraftingLink;
import appeng.api.stacks.AEKey;
import appeng.api.stacks.AmountFormat;
import appeng.api.stacks.KeyCounter;
import appeng.client.gui.me.crafting.CraftingCPUScreen;
import appeng.core.network.clientbound.CraftingJobStatusPacket;
import appeng.hooks.ticking.TickHandler;
import appeng.me.Grid;
import appeng.me.cluster.implementations.CraftingCPUCluster;
import appeng.menu.me.crafting.CraftingCPUMenu;
import appeng.menu.me.crafting.CraftingStatus;
import appeng.menu.me.crafting.CraftingStatusEntry;
import appeng.menu.me.crafting.CraftingStatusMenu;
import dev.craftyplayz.minepanel.Ae2;
import dev.craftyplayz.minepanel.ae2.mixin.CraftingCPUScreenAccessor;
import dev.craftyplayz.minepanel.telemetry.Ae2Snapshot;
import dev.craftyplayz.minepanel.telemetry.ItemSnapshot;
import net.minecraft.client.Minecraft;
import net.minecraft.server.MinecraftServer;
import net.minecraft.world.item.ItemStack;

import java.lang.reflect.Method;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.function.Function;

// AE2 (checked against 19.2.17) keeps crafting jobs on the server. The client gets two things, both read here without
// sending anything: a notice when one of the player's own jobs starts, finishes or is cancelled (caught by
// PendingCraftingJobsMixin), and, only while the Crafting Status screen is open, the CPU list and the selected CPU's job.
// In singleplayer it also reads every grid's crafting CPUs on the server thread, so automation's jobs show too.
public final class AppliedEnergistics implements Ae2.Source {
    private static final long SCAN_INTERVAL_MILLIS = 1000;
    private static final long SCAN_TIMEOUT_MILLIS = 10_000;
    private static final int MAX_EVENTS = 256;
    private static final Queue<Event> EVENTS = new ConcurrentLinkedQueue<>();
    private static final Comparator<CraftingStatusEntry> BUSIEST = Comparator
            .comparingLong(CraftingStatusEntry::getActiveAmount)
            .thenComparingLong(CraftingStatusEntry::getPendingAmount).reversed();

    private record Event(UUID id, AEKey what, long requested, CraftingJobStatusPacket.Status status, long at) {
    }

    // live is the last world scan of a running job, else null.
    private record Job(AEKey what, long requested, String state, Long startedAt, Long endedAt, Running live) {
    }

    // A job running on a crafting CPU, read on the server thread. items is null when the CPU's can't be read.
    private record Running(UUID id, AEKey what, long amount, long elapsedMillis, double progress, long total,
                           long remaining, boolean suspended, List<Item> items) {
    }

    // One item in a CPU, as AE2's Crafting Status shows it: in its storage, being crafted, scheduled.
    private record Item(AEKey what, long stored, long active, long pending) {
    }

    // Insertion order is the order of the last change; the dashboard sorts.
    private final Map<UUID, Job> jobs = new LinkedHashMap<>();
    private List<CraftingStatusMenu.CraftingCpuListEntry> cpus;
    private int selected = -1;
    private CraftingStatus status;
    private long seenAt;
    private boolean scanning;
    private long scannedAt;
    private int generation;
    private RuntimeException scanFailure;

    // Called by PendingCraftingJobsMixin when AE2 handles a job notice (client thread, but queued to be safe).
    public static void jobStatus(UUID id, AEKey what, long requested, CraftingJobStatusPacket.Status status) {
        if (EVENTS.size() < MAX_EVENTS) EVENTS.add(new Event(id, what, requested, status, System.currentTimeMillis()));
    }

    @Override
    public Ae2Snapshot collect(Minecraft minecraft, Function<ItemStack, ItemSnapshot> item, long now) {
        if (scanFailure != null) throw scanFailure;
        for (Event event; (event = EVENTS.poll()) != null; ) record(event);
        requestScan(minecraft, now);
        boolean open = capture(minecraft, now);
        List<Ae2Snapshot.Job> list = new ArrayList<>();
        int[] budget = {Ae2Snapshot.MAX_JOB_ENTRIES};
        jobs.forEach((id, job) -> list.add(0, new Ae2Snapshot.Job(id.toString(), item.apply(display(job.what())),
                format(job.what(), job.requested()), job.state(), job.startedAt(), job.endedAt(),
                job.live() == null ? null : job.live().progress(), detail(job.live(), item, budget))));
        return new Ae2Snapshot(list, cpus == null ? null : new Ae2Snapshot.Cpus(seenAt, open, selected,
                cpus.stream().limit(Ae2Snapshot.MAX_CPUS).map(cpu -> cpu(cpu, item)).toList(), detail(item)));
    }

    @Override
    public void reset() {
        EVENTS.clear();
        jobs.clear();
        cpus = null;
        selected = -1;
        status = null;
        scanning = false;
        generation++;
    }

    private void record(Event event) {
        if (event.status() == CraftingJobStatusPacket.Status.STARTED) {
            jobs.putIfAbsent(event.id(), new Job(event.what(), event.requested(), "running", event.at(), null, null));
        } else {
            end(event.id(), event.what(), event.requested(),
                    event.status() == CraftingJobStatusPacket.Status.FINISHED ? "finished" : "cancelled", event.at());
        }
        trim();
    }

    private void end(UUID id, AEKey what, long requested, String state, long at) {
        Job started = jobs.remove(id);
        jobs.put(id, new Job(what, requested, state, started == null ? null : started.startedAt(), at, null));
    }

    // ---------------------------------------------------------------------------------- Singleplayer world scan

    private void requestScan(Minecraft minecraft, long now) {
        MinecraftServer server = minecraft.getSingleplayerServer();
        if (scanning && now - scannedAt > SCAN_TIMEOUT_MILLIS) scanning = false;
        if (server == null || scanning || now - scannedAt < SCAN_INTERVAL_MILLIS) return;
        scanning = true;
        scannedAt = now;
        int request = generation;
        server.execute(() -> {
            // execute() runs the task in place when the server no longer takes tasks; never read it off its thread.
            if (!server.isSameThread()) return;
            List<Running> running;
            try {
                running = scan();
            } catch (LinkageError | RuntimeException failed) {
                minecraft.execute(() -> scanFailure = new IllegalStateException("AE2 world scan failed", failed));
                return;
            }
            minecraft.execute(() -> applyScan(request, now, running));
        });
    }

    // Server thread. Only reads: AE2's job status, current link and items (Advanced AE's CPUs are in getCpus() too).
    private static List<Running> scan() {
        List<Running> running = new ArrayList<>();
        for (Grid grid : TickHandler.instance().getGridList()) {
            for (ICraftingCPU cpu : grid.getCraftingService().getCpus()) {
                if (running.size() == Ae2Snapshot.MAX_JOBS) return running;
                CraftingJobStatus job = cpu.isBusy() ? cpu.getJobStatus() : null;
                if (job == null || job.crafting() == null) continue;
                AEKey what = job.crafting().what();
                double progress = job.totalItems() <= 0 ? 0 : (double) job.progress() / job.totalItems();
                long total = Math.max(0, job.totalItems());
                Object logic = logic(cpu);
                running.add(new Running(jobId(cpu, what), what, job.crafting().amount(),
                        Math.max(0, job.elapsedTimeNanos() / 1_000_000),
                        Math.clamp(Math.round(progress * 1000) / 1000.0, 0, 1), total,
                        Math.clamp(total - job.progress(), 0, total), suspended(logic), items(logic)));
            }
        }
        return running;
    }

    // The job's crafting link id, the same id AE2's notices carry, so a player's job is listed once.
    private static UUID jobId(ICraftingCPU cpu, AEKey what) {
        Object link = null;
        if (cpu instanceof CraftingCPUCluster cluster) {
            link = cluster.craftingLogic.getLastLink();
        } else {
            try {
                link = cpu.getClass().getMethod("getLastLink").invoke(cpu);
            } catch (ReflectiveOperationException | RuntimeException noLink) {
                // An addon CPU without one: fall back to the CPU's identity below.
            }
        }
        if (link instanceof ICraftingLink found && found.getCraftingID() != null) return found.getCraftingID();
        return UUID.nameUUIDFromBytes((System.identityHashCode(cpu) + "/" + what).getBytes(StandardCharsets.UTF_8));
    }

    // AE2's CraftingCpuLogic, or an addon's logic with the same public methods (Advanced AE's AdvCraftingCPULogic).
    private static Object logic(ICraftingCPU cpu) {
        if (cpu instanceof CraftingCPUCluster cluster) return cluster.craftingLogic;
        try {
            return cpu.getClass().getField("craftingLogic").get(cpu);
        } catch (ReflectiveOperationException | RuntimeException noLogic) {
            return null;
        }
    }

    private static boolean suspended(Object logic) {
        try {
            return logic != null && logic.getClass().getMethod("isJobSuspended").invoke(logic) instanceof Boolean on && on;
        } catch (ReflectiveOperationException | RuntimeException unknown) {
            return false;
        }
    }

    // The CPU's items as AE2's Crafting Status builds them (CraftingStatus.create): getAllItems, then per key the
    // stored, waiting-for (crafting) and pending-output (scheduled) amounts. All read-only; busiest first.
    private static List<Item> items(Object logic) {
        if (logic == null) return null;
        try {
            Class<?> type = logic.getClass();
            Method stored = type.getMethod("getStored", AEKey.class);
            Method active = type.getMethod("getWaitingFor", AEKey.class);
            Method pending = type.getMethod("getPendingOutputs", AEKey.class);
            KeyCounter all = new KeyCounter();
            type.getMethod("getAllItems", KeyCounter.class).invoke(logic, all);
            List<Item> items = new ArrayList<>();
            for (var entry : all) {
                AEKey what = entry.getKey();
                Item item = new Item(what, (long) stored.invoke(logic, what), (long) active.invoke(logic, what),
                        (long) pending.invoke(logic, what));
                if (item.stored() > 0 || item.active() > 0 || item.pending() > 0) items.add(item);
            }
            items.sort(Comparator.comparingLong(Item::active).thenComparingLong(Item::pending).reversed());
            return List.copyOf(items.subList(0, Math.min(items.size(), Ae2Snapshot.MAX_ENTRIES)));
        } catch (ReflectiveOperationException | RuntimeException unreadable) {
            return null;
        }
    }

    // A running job's own Crafting Status, from the world scan, while the snapshot's entry budget lasts.
    private static Ae2Snapshot.Detail detail(Running live, Function<ItemStack, ItemSnapshot> item, int[] budget) {
        if (live == null || live.items() == null || live.items().size() > budget[0]) return null;
        budget[0] -= live.items().size();
        return new Ae2Snapshot.Detail(live.elapsedMillis(), live.remaining(), live.total(), live.suspended(),
                live.items().stream().map(entry -> new Ae2Snapshot.Entry(item.apply(display(entry.what())),
                        format(entry.what(), entry.stored()), format(entry.what(), entry.active()),
                        format(entry.what(), entry.pending()))).toList());
    }

    // Client thread. requestedAt is when the scan was asked for: jobs that started after it can't be in it.
    private void applyScan(int request, long requestedAt, List<Running> running) {
        if (request != generation) return;
        scanning = false;
        long now = System.currentTimeMillis();
        Set<UUID> live = new HashSet<>();
        for (Running job : running) {
            live.add(job.id());
            Job known = jobs.get(job.id());
            // A notice that it ended may beat the scan here.
            if (known != null && known.endedAt() != null) continue;
            Long startedAt = known != null && known.startedAt() != null ? known.startedAt() : now - job.elapsedMillis();
            jobs.put(job.id(), new Job(job.what(), job.amount(), "running", startedAt, null, job));
        }
        // shortcut: a job that left its CPU without a notice (automation's) shows as finished even if it was
        // cancelled; AE2 doesn't say which. Upgrade by watching CraftingCpuLogic.finishJob if that matters.
        for (var entry : List.copyOf(jobs.entrySet())) {
            Job job = entry.getValue();
            if (job.endedAt() == null && !live.contains(entry.getKey()) && job.startedAt() < requestedAt) {
                end(entry.getKey(), job.what(), job.requested(), "finished", now);
            }
        }
        trim();
    }

    private void trim() {
        // Drop the oldest ended job first; running ones only if there are that many.
        Iterator<Job> oldest = jobs.values().iterator();
        while (jobs.size() > Ae2Snapshot.MAX_JOBS && oldest.hasNext()) {
            if (oldest.next().endedAt() != null) oldest.remove();
        }
        oldest = jobs.values().iterator();
        while (jobs.size() > Ae2Snapshot.MAX_JOBS) {
            oldest.next();
            oldest.remove();
        }
    }

    // Copies what the open crafting screen shows; true while one is open.
    private boolean capture(Minecraft minecraft, long now) {
        if (minecraft.player == null || !(minecraft.player.containerMenu instanceof CraftingCPUMenu menu)) return false;
        if (menu instanceof CraftingStatusMenu statusMenu) {
            if (statusMenu.cpuList == null) return false;
            cpus = statusMenu.cpuList.cpus();
            selected = statusMenu.getSelectedCpuSerial();
        } else {
            // A crafting CPU opened directly: its job, without the list.
            if (cpus == null) cpus = List.of();
            selected = -1;
        }
        status = minecraft.screen instanceof CraftingCPUScreen<?> screen
                ? ((CraftingCPUScreenAccessor) screen).minepanel$status() : null;
        seenAt = now;
        return true;
    }

    private static Ae2Snapshot.Cpu cpu(CraftingStatusMenu.CraftingCpuListEntry cpu,
                                       Function<ItemStack, ItemSnapshot> item) {
        var job = cpu.currentJob();
        float progress = cpu.progress();
        return new Ae2Snapshot.Cpu(cpu.serial(), cpu.name() == null ? "" : clip(cpu.name().getString()),
                Math.max(0, cpu.storage()), Math.max(0, cpu.coProcessors()),
                job == null ? null : item.apply(display(job.what())), job == null ? null : format(job.what(), job.amount()),
                Float.isFinite(progress) ? Math.clamp(Math.round(progress * 1000) / 1000.0, 0, 1) : 0,
                Math.max(0, cpu.elapsedTimeNanos() / 1_000_000));
    }

    private Ae2Snapshot.Detail detail(Function<ItemStack, ItemSnapshot> item) {
        if (status == null || status.getStartItemCount() <= 0) return null;
        List<Ae2Snapshot.Entry> entries = status.getEntries().stream()
                .filter(entry -> entry.getWhat() != null && !entry.isDeleted())
                .sorted(BUSIEST).limit(Ae2Snapshot.MAX_ENTRIES)
                .map(entry -> new Ae2Snapshot.Entry(item.apply(display(entry.getWhat())),
                        format(entry.getWhat(), entry.getStoredAmount()), format(entry.getWhat(), entry.getActiveAmount()),
                        format(entry.getWhat(), entry.getPendingAmount())))
                .toList();
        long total = status.getStartItemCount();
        return new Ae2Snapshot.Detail(Math.max(0, status.getElapsedTime() / 1_000_000),
                Math.clamp(status.getRemainingItemCount(), 0, total), total, status.isSuspended(), entries);
    }

    // Fluids and other non-item keys show as AE2's display item for them.
    private static ItemStack display(AEKey what) {
        return what.wrapForDisplayOrFilter();
    }

    private static String format(AEKey what, long amount) {
        return amount <= 0 ? "" : clip(what.formatAmount(amount, AmountFormat.FULL));
    }

    private static String clip(String text) {
        return text.length() <= 32 ? text : text.substring(0, 32);
    }
}
*///?}
