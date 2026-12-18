// WearGuard Desk core workbench logic.
// Exports App with static App.page so the manual UI, site-actions.js, and site.js share
// a single source of truth and identical validation rules.
import {
  INITIAL_DISPATCHED_ORDERS,
  INITIAL_PARTS,
  THRESHOLDS,
  WINDOW_SLOTS,
  computeWearMetrics,
} from "./data.js";

export class App {
  static PARTS_SEED = INITIAL_PARTS;
  static WINDOW_SLOTS = WINDOW_SLOTS;
  static THRESHOLDS = THRESHOLDS;
  static TIME_24H = /\b([01]\d|2[0-3]):[0-5]\d\b/;
  static HAS_LETTER = /[A-Za-z]/;
  static fixedNow = null;
  static page = null;

  constructor() {
    this.stateVersion = 0;
    this.nextOrderSeq = 1002;
    this.nextAuditSeq = 1;
    this.lineFilter = "all";
    this.tierFilter = "all";
    this.selectedPartId = "WP-3301";
    this.parts = [];
    this.stagedIds = [];
    this.dispatchedOrders = [];
    this.auditLog = [];

    this.kpiTotal = document.getElementById("kpi-total");
    this.kpiRed = document.getElementById("kpi-red");
    this.kpiOrange = document.getElementById("kpi-orange");
    this.kpiYellow = document.getElementById("kpi-yellow");
    this.kpiStaged = document.getElementById("kpi-staged");
    this.kpiOrders = document.getElementById("kpi-orders");
    this.boardSubtitle = document.getElementById("board-subtitle");
    this.stateVersionBadge = document.getElementById("state-version-badge");
    this.lineFilterEl = document.getElementById("line-filter");
    this.tierFilterEl = document.getElementById("tier-filter");
    this.partsListEl = document.getElementById("parts-list");
    this.detailEmptyEl = document.getElementById("detail-empty");
    this.detailBodyEl = document.getElementById("detail-body");
    this.detailMetricsEl = document.getElementById("detail-metrics");
    this.detailSopEl = document.getElementById("detail-sop");
    this.stagingDowntimeEl = document.getElementById("staging-downtime");
    this.stagingEmptyEl = document.getElementById("staging-empty");
    this.stagingListEl = document.getElementById("staging-list");
    this.dispatchForm = document.getElementById("dispatch-form");
    this.windowSlotInput = document.getElementById("window-slot");
    this.technicianInput = document.getElementById("technician-name");
    this.dispatchErrorEl = document.getElementById("dispatch-error");
    this.dispatchSuccessEl = document.getElementById("dispatch-success");
    this.ordersListEl = document.getElementById("orders-list");
    this.resetForm = document.getElementById("reset-form");
    this.resetPartSelect = document.getElementById("reset-part-id");
    this.resetWoInput = document.getElementById("reset-wo-id");
    this.resetVerifierInput = document.getElementById("reset-verifier");
    this.resetErrorEl = document.getElementById("reset-error");
    this.resetSuccessEl = document.getElementById("reset-success");
    this.auditEmptyEl = document.getElementById("audit-empty");
    this.auditListEl = document.getElementById("audit-list");
    this.resetDemoBtn = document.getElementById("reset-demo-btn");
  }

  static now() {
    return App.fixedNow === null ? new Date() : new Date(App.fixedNow);
  }

  static todayInfo() {
    const now = App.now();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const iso = `${y}-${m}-${d}`;
    const label = new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(now);
    return { iso, label };
  }

  static partIds() {
    return INITIAL_PARTS.map((p) => p.partId);
  }

  partIds() {
    return App.partIds();
  }

  loadSeedData() {
    this.parts = INITIAL_PARTS.map((p) => ({
      ...p,
      sopSteps: [...p.sopSteps],
    }));
    this.stagedIds = [];
    this.dispatchedOrders = INITIAL_DISPATCHED_ORDERS.map((o) => ({
      ...o,
      partIds: [...o.partIds],
      completedPartIds: [...o.completedPartIds],
      linesAffected: [...o.linesAffected],
    }));
    this.auditLog = [];
    this.nextOrderSeq = 1002;
    this.nextAuditSeq = 1;
    this.stateVersion = 0;
  }

  serializePart(part) {
    const metrics = computeWearMetrics(part);
    return {
      partId: part.partId,
      sku: part.sku,
      partName: part.partName,
      lineId: part.lineId,
      station: part.station,
      lineLeader: part.lineLeader,
      currentCycles: part.currentCycles,
      ratedCycles: part.ratedCycles,
      currentHours: part.currentHours,
      ratedHours: part.ratedHours,
      remainingCycles: metrics.remainingCycles,
      remainingHours: metrics.remainingHours,
      remainingCyclesPct: metrics.remainingCyclesPct,
      remainingHoursPct: metrics.remainingHoursPct,
      remainingRatio: metrics.remainingRatio,
      remainingPct: metrics.remainingPct,
      governingMetric: metrics.governingMetric,
      alertTier: metrics.alertTier,
      sopMinutes: part.sopMinutes,
      status: part.status,
      activeWorkOrderId: part.activeWorkOrderId,
      stageNote: part.stageNote,
    };
  }

  stagingTraySnapshot() {
    const items = [];
    let totalSopMinutes = 0;
    for (const partId of this.stagedIds) {
      const part = this.parts.find((p) => p.partId === partId);
      if (part) {
        const serialized = this.serializePart(part);
        items.push({
          partId: serialized.partId,
          sku: serialized.sku,
          partName: serialized.partName,
          lineId: serialized.lineId,
          station: serialized.station,
          alertTier: serialized.alertTier,
          sopMinutes: serialized.sopMinutes,
          stageNote: serialized.stageNote,
        });
        totalSopMinutes += serialized.sopMinutes;
      }
    }
    return {
      partIds: [...this.stagedIds],
      count: items.length,
      totalSopMinutes,
      stateVersion: this.stateVersion,
      items,
    };
  }

  pageFacts() {
    const readText = (id) => document.getElementById(id)?.textContent.trim() || "";
    const partnerEl = document.getElementById("sparehub-link");
    const partnerHref = partnerEl
      ? (partnerEl.href || partnerEl.getAttribute("href") || "")
      : "";
    return {
      demoNotice: readText("demo-badge"),
      scopeNote: readText("desk-scope-note"),
      boundaryNote: readText("boundary-note"),
      partnerNote: readText("partner-note"),
      spareHubUrl: partnerHref,
    };
  }

  getBoardState() {
    const parts = this.parts.map((p) => this.serializePart(p));
    const summary = {
      totalParts: parts.length,
      redCount: parts.filter((p) => p.alertTier === "RED").length,
      orangeCount: parts.filter((p) => p.alertTier === "ORANGE").length,
      yellowCount: parts.filter((p) => p.alertTier === "YELLOW").length,
      normalCount: parts.filter((p) => p.alertTier === "NORMAL").length,
      stagedCount: this.stagedIds.length,
      dispatchedCount: parts.filter((p) => p.status === "dispatched").length,
      openWorkOrderCount: this.dispatchedOrders.filter((o) => o.status === "open").length,
    };
    return {
      ok: true,
      today: App.todayInfo(),
      thresholds: { ...THRESHOLDS },
      stateVersion: this.stateVersion,
      availableWindowSlots: [...WINDOW_SLOTS],
      summary,
      parts,
      stagingTray: this.stagingTraySnapshot(),
      dispatchedOrders: this.dispatchedOrders.map((o) => ({
        ...o,
        partIds: [...o.partIds],
        completedPartIds: [...o.completedPartIds],
        linesAffected: [...o.linesAffected],
      })),
      auditLog: this.auditLog.map((a) => ({ ...a })),
      pageFacts: this.pageFacts(),
    };
  }

  getPartDetail(partId) {
    const id = typeof partId === "string" ? partId.trim().toUpperCase() : "";
    const part = this.parts.find((p) => p.partId === id);
    if (!part) {
      return {
        ok: false,
        reason: `Part "${id || partId}" does not exist on WearGuard Desk. Known part IDs: ${this.partIds().join(", ")}.`,
        field: "partId",
      };
    }
    const activeOrder = part.activeWorkOrderId
      ? this.dispatchedOrders.find((o) => o.workOrderId === part.activeWorkOrderId) || null
      : null;
    const history = this.auditLog.filter((a) => a.partId === part.partId).map((a) => ({ ...a }));
    return {
      ok: true,
      part: this.serializePart(part),
      sopSteps: [...part.sopSteps],
      activeWorkOrder: activeOrder
        ? { ...activeOrder, partIds: [...activeOrder.partIds], completedPartIds: [...activeOrder.completedPartIds] }
        : null,
      auditHistory: history,
    };
  }

  clearDispatchMessages() {
    this.dispatchErrorEl.textContent = "";
    this.dispatchErrorEl.hidden = true;
    this.dispatchSuccessEl.textContent = "";
    this.dispatchSuccessEl.hidden = true;
  }

  clearResetMessages() {
    this.resetErrorEl.textContent = "";
    this.resetErrorEl.hidden = true;
    this.resetSuccessEl.textContent = "";
    this.resetSuccessEl.hidden = true;
  }

  stagePart(partId, note = "") {
    const id = typeof partId === "string" ? partId.trim().toUpperCase() : "";
    const part = this.parts.find((p) => p.partId === id);
    if (!part) {
      return {
        ok: false,
        reason: `Part "${id || partId}" is not on the WearGuard Desk board.`,
        field: "partId",
      };
    }
    const cleanNote = typeof note === "string" ? note.trim() : "";
    if (cleanNote.length > 160) {
      return {
        ok: false,
        reason: "Staging note must be 160 characters or fewer.",
        field: "note",
      };
    }
    if (part.status === "dispatched") {
      return {
        ok: false,
        reason: `Part ${part.partId} already has an open dispatched work order (${part.activeWorkOrderId}) and cannot be staged again.`,
        field: "partId",
      };
    }
    if (this.stagedIds.includes(part.partId)) {
      return {
        ok: false,
        reason: `Part ${part.partId} is already in the swap staging tray.`,
        field: "partId",
      };
    }

    part.status = "staged";
    part.stageNote = cleanNote;
    this.stagedIds.push(part.partId);
    this.stateVersion += 1;
    this.clearDispatchMessages();
    this.render();
    return {
      ok: true,
      partId: part.partId,
      stateVersion: this.stateVersion,
      stagingTray: this.stagingTraySnapshot(),
    };
  }

  removeStagedPart(partId) {
    const id = typeof partId === "string" ? partId.trim().toUpperCase() : "";
    const idx = this.stagedIds.indexOf(id);
    if (idx === -1) {
      return {
        ok: false,
        reason: `Part "${id || partId}" is not currently in the swap staging tray.`,
        field: "partId",
      };
    }
    const part = this.parts.find((p) => p.partId === id);
    this.stagedIds.splice(idx, 1);
    if (part && part.status === "staged") {
      part.status = "active";
      part.stageNote = "";
    }
    this.stateVersion += 1;
    this.clearDispatchMessages();
    this.render();
    return {
      ok: true,
      partId: id,
      stateVersion: this.stateVersion,
      stagingTray: this.stagingTraySnapshot(),
    };
  }

  /**
   * Read-only preflight check for dispatch_replacement_order.
   * Validates staging tray, version freshness, window slot, and technician without mutating state.
   */
  previewDispatchOrder(args = {}) {
    if (!this.stagedIds.length) {
      return {
        ok: false,
        reason: "The swap staging tray is empty. Stage at least one wearing part before dispatching a work order.",
        field: "stagingTray",
      };
    }

    const expected = args.expectedStateVersion;
    if (!Number.isInteger(expected) || expected < 0) {
      return {
        ok: false,
        reason: "Provide expectedStateVersion as a whole number from the latest board state.",
        field: "expectedStateVersion",
      };
    }
    if (expected !== this.stateVersion) {
      return {
        ok: false,
        reason: `The board state changed (expected stateVersion ${expected}, current is ${this.stateVersion}). Read the latest board state before dispatching.`,
        field: "expectedStateVersion",
      };
    }

    const windowSlot = typeof args.windowSlot === "string" ? args.windowSlot.trim() : "";
    if (!windowSlot || windowSlot.length > 80 || !App.TIME_24H.test(windowSlot)) {
      return {
        ok: false,
        reason: "Enter a maintenance window slot containing a 24-hour time (HH:MM), such as 'Tonight 20:00-21:00 Shift Gap' or '2026-12-18 20:00'.",
        field: "windowSlot",
      };
    }

    const technician = typeof args.technician === "string" ? args.technician.trim() : "";
    if (technician.length < 2 || technician.length > 80 || !App.HAS_LETTER.test(technician)) {
      return {
        ok: false,
        reason: "Enter an assigned technician name (2–80 characters, including letters).",
        field: "technician",
      };
    }

    const parts = [];
    const lines = new Set();
    let totalSopMinutes = 0;
    for (const partId of this.stagedIds) {
      const part = this.parts.find((p) => p.partId === partId);
      if (!part || part.status !== "staged") {
        return {
          ok: false,
          reason: `Part ${partId} is no longer eligible for dispatch (already dispatched or missing).`,
          field: "stagingTray",
        };
      }
      const serialized = this.serializePart(part);
      parts.push({
        partId: serialized.partId,
        sku: serialized.sku,
        partName: serialized.partName,
        lineId: serialized.lineId,
        station: serialized.station,
        alertTier: serialized.alertTier,
        sopMinutes: serialized.sopMinutes,
        stageNote: serialized.stageNote,
      });
      lines.add(serialized.lineId);
      totalSopMinutes += serialized.sopMinutes;
    }

    return {
      ok: true,
      stateVersion: this.stateVersion,
      windowSlot,
      technician,
      partCount: parts.length,
      parts,
      linesAffected: Array.from(lines),
      totalSopMinutes,
    };
  }

  /**
   * Irreversible work-order dispatch. Runs previewDispatchOrder first; mutates nothing on refusal.
   */
  dispatchReplacementOrder(args = {}) {
    const check = this.previewDispatchOrder(args);
    if (!check.ok) {
      return check;
    }
    const workOrderId = `WO-2026-${this.nextOrderSeq}`;
    this.nextOrderSeq += 1;

    const partIds = check.parts.map((p) => p.partId);
    for (const partId of partIds) {
      const part = this.parts.find((p) => p.partId === partId);
      if (part) {
        part.status = "dispatched";
        part.activeWorkOrderId = workOrderId;
        part.stageNote = "";
      }
    }

    const workOrder = {
      workOrderId,
      partIds,
      completedPartIds: [],
      linesAffected: [...check.linesAffected],
      windowSlot: check.windowSlot,
      technician: check.technician,
      totalSopMinutes: check.totalSopMinutes,
      dispatchedAt: App.now().toISOString(),
      status: "open",
    };

    this.stagedIds = [];
    this.dispatchedOrders.unshift(workOrder);
    this.stateVersion += 1;
    this.clearDispatchMessages();
    this.dispatchSuccessEl.textContent = `Work order ${workOrder.workOrderId} dispatched for ${partIds.join(", ")} (${workOrder.windowSlot}, ${workOrder.technician}).`;
    this.dispatchSuccessEl.hidden = false;
    this.render();

    return {
      ok: true,
      workOrder: {
        ...workOrder,
        partIds: [...workOrder.partIds],
        completedPartIds: [...workOrder.completedPartIds],
        linesAffected: [...workOrder.linesAffected],
      },
      stateVersion: this.stateVersion,
    };
  }

  /**
   * Read-only preflight check for reset_part_lifespan_counter.
   * Refuses any part that is not currently dispatched under the matching open work order.
   */
  previewCounterReset(args = {}) {
    const partId = typeof args.partId === "string" ? args.partId.trim().toUpperCase() : "";
    const part = this.parts.find((p) => p.partId === partId);
    if (!part) {
      return {
        ok: false,
        reason: `Part "${partId || args.partId}" does not exist on WearGuard Desk.`,
        field: "partId",
      };
    }
    if (part.status !== "dispatched" || !part.activeWorkOrderId) {
      return {
        ok: false,
        reason: `Part ${part.partId} is currently "${part.status}" with no open dispatched work order. Dispatch a replacement work order before resetting its lifespan counter.`,
        field: "partId",
      };
    }

    const workOrderId = typeof args.workOrderId === "string" ? args.workOrderId.trim().toUpperCase() : "";
    if (!workOrderId) {
      return {
        ok: false,
        reason: `Enter the open work order ID (${part.activeWorkOrderId}) authorizing the swap of ${part.partId}.`,
        field: "workOrderId",
      };
    }
    if (workOrderId !== part.activeWorkOrderId) {
      return {
        ok: false,
        reason: `Work order "${workOrderId}" does not match the open dispatched work order "${part.activeWorkOrderId}" for part ${part.partId}.`,
        field: "workOrderId",
      };
    }

    const verifiedBy = typeof args.verifiedBy === "string" ? args.verifiedBy.trim() : "";
    if (verifiedBy.length < 2 || verifiedBy.length > 80 || !App.HAS_LETTER.test(verifiedBy)) {
      return {
        ok: false,
        reason: "Enter the name of the line leader or inspector verifying the physical swap (2–80 characters, including letters).",
        field: "verifiedBy",
      };
    }

    const serialized = this.serializePart(part);
    return {
      ok: true,
      partId: serialized.partId,
      partName: serialized.partName,
      sku: serialized.sku,
      lineId: serialized.lineId,
      station: serialized.station,
      workOrderId,
      verifiedBy,
      currentCycles: serialized.currentCycles,
      ratedCycles: serialized.ratedCycles,
      currentHours: serialized.currentHours,
      ratedHours: serialized.ratedHours,
      currentAlertTier: serialized.alertTier,
    };
  }

  /**
   * Irreversible physical-swap counter reset. Runs previewCounterReset first; mutates nothing on refusal.
   */
  resetPartLifespanCounter(args = {}) {
    const check = this.previewCounterReset(args);
    if (!check.ok) {
      return check;
    }

    const part = this.parts.find((p) => p.partId === check.partId);
    const auditId = `AUD-2026-${String(this.nextAuditSeq).padStart(4, "0")}`;
    this.nextAuditSeq += 1;

    const auditEntry = {
      auditId,
      timestamp: App.now().toISOString(),
      partId: part.partId,
      partName: part.partName,
      sku: part.sku,
      lineId: part.lineId,
      station: part.station,
      workOrderId: check.workOrderId,
      verifiedBy: check.verifiedBy,
      previousCycles: check.currentCycles,
      previousHours: check.currentHours,
      previousAlertTier: check.currentAlertTier,
      newAlertTier: "NORMAL",
    };

    part.currentCycles = 0;
    part.currentHours = 0;
    part.status = "active";
    part.activeWorkOrderId = null;
    part.stageNote = "";

    const order = this.dispatchedOrders.find((o) => o.workOrderId === check.workOrderId);
    if (order) {
      if (!order.completedPartIds.includes(part.partId)) {
        order.completedPartIds.push(part.partId);
      }
      if (order.completedPartIds.length >= order.partIds.length) {
        order.status = "completed";
      }
    }

    this.auditLog.unshift(auditEntry);
    this.stateVersion += 1;
    this.clearResetMessages();
    this.resetSuccessEl.textContent = `Audit ${auditEntry.auditId}: ${part.partId} swapped under ${auditEntry.workOrderId} (verified by ${auditEntry.verifiedBy}). Counters reset to 0 / NORMAL.`;
    this.resetSuccessEl.hidden = false;
    this.render();

    return {
      ok: true,
      auditEntry: { ...auditEntry },
      part: this.serializePart(part),
      stateVersion: this.stateVersion,
    };
  }

  resetDemoState() {
    this.loadSeedData();
    this.lineFilter = "all";
    this.tierFilter = "all";
    this.selectedPartId = "WP-3301";
    this.lineFilterEl.value = "all";
    this.tierFilterEl.value = "all";
    this.clearDispatchMessages();
    this.clearResetMessages();
    this.render();
    return this.getBoardState();
  }

  selectPart(partId) {
    const detail = this.getPartDetail(partId);
    if (!detail.ok) {
      return detail;
    }
    this.selectedPartId = detail.part.partId;
    this.renderDetail(detail);
    return detail;
  }

  render() {
    const state = this.getBoardState();
    this.kpiTotal.textContent = String(state.summary.totalParts);
    this.kpiRed.textContent = String(state.summary.redCount);
    this.kpiOrange.textContent = String(state.summary.orangeCount);
    this.kpiYellow.textContent = String(state.summary.yellowCount);
    this.kpiStaged.textContent = String(state.summary.stagedCount);
    this.kpiOrders.textContent = String(state.summary.openWorkOrderCount);
    this.stateVersionBadge.textContent = String(state.stateVersion);

    const visibleParts = state.parts.filter((p) => {
      if (this.lineFilter !== "all" && p.lineId !== this.lineFilter) {
        return false;
      }
      if (this.tierFilter !== "all" && p.alertTier !== this.tierFilter) {
        return false;
      }
      return true;
    });

    this.boardSubtitle.textContent = `State version ${state.stateVersion} · Showing ${visibleParts.length} of ${state.parts.length} wearing parts`;
    this.renderParts(visibleParts);
    this.renderStagingTray(state.stagingTray);
    this.renderOrders(state.dispatchedOrders, state.parts);
    this.renderAuditLog(state.auditLog);

    const detail = this.getPartDetail(this.selectedPartId);
    if (detail.ok) {
      this.renderDetail(detail);
    }
  }

  renderParts(parts) {
    const cards = [];
    for (const part of parts) {
      const card = document.createElement("article");
      card.className = `part-card tier-${part.alertTier}`;

      const top = document.createElement("div");
      top.className = "part-top";

      const left = document.createElement("div");
      const title = document.createElement("div");
      title.className = "part-title";
      title.textContent = `${part.partId} · ${part.partName}`;
      const meta = document.createElement("div");
      meta.className = "part-meta";
      const skuSpan = document.createElement("span");
      skuSpan.className = "code-chip";
      skuSpan.textContent = part.sku;
      meta.append(`${part.lineId} · ${part.station} · Leader: ${part.lineLeader} · `, skuSpan, ` · SOP ${part.sopMinutes}m`);
      left.append(title, meta);

      const badges = document.createElement("div");
      badges.className = "badge-group";
      const tierBadge = document.createElement("span");
      tierBadge.className = `tier-badge tier-${part.alertTier}`;
      tierBadge.textContent = part.alertTier === "RED"
        ? `RED (${part.remainingPct}%)`
        : `${part.alertTier} (${part.remainingPct}% left)`;
      const statusBadge = document.createElement("span");
      statusBadge.className = `status-badge status-${part.status}`;
      statusBadge.textContent = part.status === "dispatched"
        ? `DISPATCHED (${part.activeWorkOrderId})`
        : part.status.toUpperCase();
      badges.append(tierBadge, statusBadge);

      top.append(left, badges);

      const bars = document.createElement("div");
      bars.className = "bars-grid";
      bars.append(
        this.makeMetricBar(
          "Cycles",
          `${part.currentCycles.toLocaleString("en-US")} / ${part.ratedCycles.toLocaleString("en-US")}`,
          part.currentCycles / part.ratedCycles,
          part.alertTier,
        ),
        this.makeMetricBar(
          "Hours",
          `${part.currentHours.toLocaleString("en-US")} / ${part.ratedHours.toLocaleString("en-US")} h`,
          part.currentHours / part.ratedHours,
          part.alertTier,
        ),
      );

      const actions = document.createElement("div");
      actions.className = "part-actions";
      const inspectBtn = document.createElement("button");
      inspectBtn.type = "button";
      inspectBtn.className = "btn-sm";
      inspectBtn.textContent = "Inspect";
      inspectBtn.addEventListener("click", () => {
        this.selectPart(part.partId);
      });
      actions.append(inspectBtn);

      if (part.status === "active") {
        const stageBtn = document.createElement("button");
        stageBtn.type = "button";
        stageBtn.className = "btn-sm btn-sm-stage";
        stageBtn.textContent = "Stage for Swap";
        stageBtn.addEventListener("click", () => {
          this.stagePart(part.partId);
        });
        actions.append(stageBtn);
      } else if (part.status === "staged") {
        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "btn-sm btn-sm-remove";
        removeBtn.textContent = "Remove from Tray";
        removeBtn.addEventListener("click", () => {
          this.removeStagedPart(part.partId);
        });
        actions.append(removeBtn);
      } else if (part.status === "dispatched") {
        const prepResetBtn = document.createElement("button");
        prepResetBtn.type = "button";
        prepResetBtn.className = "btn-sm btn-sm-reset";
        prepResetBtn.textContent = "Load into Reset Form";
        prepResetBtn.addEventListener("click", () => {
          this.resetPartSelect.value = part.partId;
          this.resetWoInput.value = part.activeWorkOrderId || "";
          this.resetVerifierInput.focus();
        });
        actions.append(prepResetBtn);
      }

      card.append(top, bars, actions);
      cards.push(card);
    }
    this.partsListEl.replaceChildren(...cards);
  }

  makeMetricBar(label, reading, usedRatio, tier) {
    const block = document.createElement("div");
    block.className = "metric-block";
    const head = document.createElement("div");
    head.className = "metric-head";
    const nameEl = document.createElement("strong");
    nameEl.textContent = label;
    const valEl = document.createElement("span");
    valEl.textContent = reading;
    head.append(nameEl, valEl);

    const track = document.createElement("div");
    track.className = "progress-track";
    const fill = document.createElement("div");
    fill.className = `progress-fill tier-${tier}`;
    const pct = Math.max(0, Math.min(100, Math.round(usedRatio * 100)));
    fill.style.width = `${pct}%`;
    track.append(fill);

    block.append(head, track);
    return block;
  }

  renderDetail(detail) {
    const p = detail.part;
    this.detailEmptyEl.hidden = true;
    this.detailBodyEl.hidden = false;
    const rows = [
      ["Part ID", `${p.partId} (${p.partName})`],
      ["SpareHub SKU", p.sku],
      ["Line & Station", `${p.lineId} · ${p.station}`],
      ["Line Leader", p.lineLeader],
      ["Alert Tier", `${p.alertTier} (${p.remainingPct}% left; governed by ${p.governingMetric})`],
      ["Cycles", `${p.currentCycles.toLocaleString("en-US")} / ${p.ratedCycles.toLocaleString("en-US")} (${p.remainingCyclesPct}% left)`],
      ["Operating Hours", `${p.currentHours.toLocaleString("en-US")} / ${p.ratedHours.toLocaleString("en-US")} h (${p.remainingHoursPct}% left)`],
      ["Workflow Status", p.activeWorkOrderId ? `DISPATCHED under ${p.activeWorkOrderId}` : p.status.toUpperCase()],
      ["SOP Duration", `${p.sopMinutes} minutes`],
    ];
    const metricNodes = [];
    for (const [k, v] of rows) {
      const dt = document.createElement("dt");
      dt.textContent = k;
      const dd = document.createElement("dd");
      dd.textContent = v;
      metricNodes.push(dt, dd);
    }
    this.detailMetricsEl.replaceChildren(...metricNodes);

    const stepNodes = detail.sopSteps.map((step) => {
      const li = document.createElement("li");
      li.textContent = step;
      return li;
    });
    this.detailSopEl.replaceChildren(...stepNodes);
  }

  renderStagingTray(tray) {
    this.stagingDowntimeEl.textContent = `${tray.totalSopMinutes} min SOP`;
    this.stagingEmptyEl.hidden = tray.items.length > 0;
    const nodes = [];
    for (const item of tray.items) {
      const li = document.createElement("li");
      li.className = "staging-item";
      const text = document.createElement("div");
      text.textContent = `${item.partId} (${item.sku}) · ${item.lineId} · ${item.sopMinutes}m${item.stageNote ? ` — ${item.stageNote}` : ""}`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-sm btn-sm-remove";
      btn.textContent = "Remove";
      btn.addEventListener("click", () => {
        this.removeStagedPart(item.partId);
      });
      li.append(text, btn);
      nodes.push(li);
    }
    this.stagingListEl.replaceChildren(...nodes);
  }

  renderOrders(orders, parts) {
    const orderNodes = [];
    for (const order of orders) {
      const li = document.createElement("li");
      li.className = "order-item";
      const remaining = order.partIds.filter((id) => !order.completedPartIds.includes(id));
      li.textContent = `${order.workOrderId} [${order.status.toUpperCase()}] · Parts: ${order.partIds.join(", ")} · ${order.windowSlot} · ${order.technician} · Est. ${order.totalSopMinutes}m${remaining.length ? ` · Pending swap: ${remaining.join(", ")}` : " · All counters reset"}`;
      orderNodes.push(li);
    }
    this.ordersListEl.replaceChildren(...orderNodes);

    const dispatchedParts = parts.filter((p) => p.status === "dispatched");
    const prevSelected = this.resetPartSelect.value;
    const options = [];
    if (!dispatchedParts.length) {
      options.push(new Option("No dispatched parts awaiting reset", ""));
    } else {
      for (const p of dispatchedParts) {
        options.push(new Option(`${p.partId} (${p.activeWorkOrderId} · ${p.lineId})`, p.partId));
      }
    }
    this.resetPartSelect.replaceChildren(...options);
    if (dispatchedParts.some((p) => p.partId === prevSelected)) {
      this.resetPartSelect.value = prevSelected;
    } else if (dispatchedParts.length) {
      this.resetPartSelect.value = dispatchedParts[0].partId;
      if (!this.resetWoInput.value) {
        this.resetWoInput.value = dispatchedParts[0].activeWorkOrderId || "";
      }
    } else {
      this.resetPartSelect.value = "";
    }
  }

  renderAuditLog(auditLog) {
    this.auditEmptyEl.hidden = auditLog.length > 0;
    const nodes = auditLog.map((entry) => {
      const li = document.createElement("li");
      li.className = "audit-item";
      li.textContent = `${entry.auditId} · ${entry.partId} (${entry.workOrderId}) · Verified by ${entry.verifiedBy} · Cleared ${entry.previousCycles.toLocaleString("en-US")} cyc / ${entry.previousHours}h (${entry.previousAlertTier} → NORMAL)`;
      return li;
    });
    this.auditListEl.replaceChildren(...nodes);
  }

  bindEvents() {
    this.lineFilterEl.addEventListener("change", () => {
      this.lineFilter = this.lineFilterEl.value || "all";
      this.render();
    });
    this.tierFilterEl.addEventListener("change", () => {
      this.tierFilter = this.tierFilterEl.value || "all";
      this.render();
    });
    this.resetDemoBtn.addEventListener("click", () => {
      this.resetDemoState();
    });
    this.resetPartSelect.addEventListener("change", () => {
      const part = this.parts.find((p) => p.partId === this.resetPartSelect.value);
      if (part && part.activeWorkOrderId) {
        this.resetWoInput.value = part.activeWorkOrderId;
      }
    });

    this.dispatchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      this.clearDispatchMessages();
      const result = this.dispatchReplacementOrder({
        windowSlot: this.windowSlotInput.value,
        technician: this.technicianInput.value,
        expectedStateVersion: this.stateVersion,
      });
      if (!result.ok) {
        this.dispatchErrorEl.textContent = result.reason;
        this.dispatchErrorEl.hidden = false;
        if (result.field === "windowSlot") {
          this.windowSlotInput.focus();
        } else if (result.field === "technician") {
          this.technicianInput.focus();
        }
        return;
      }
      this.technicianInput.value = "";
    });

    this.resetForm.addEventListener("submit", (event) => {
      event.preventDefault();
      this.clearResetMessages();
      const result = this.resetPartLifespanCounter({
        partId: this.resetPartSelect.value,
        workOrderId: this.resetWoInput.value,
        verifiedBy: this.resetVerifierInput.value,
      });
      if (!result.ok) {
        this.resetErrorEl.textContent = result.reason;
        this.resetErrorEl.hidden = false;
        if (result.field === "partId") {
          this.resetPartSelect.focus();
        } else if (result.field === "workOrderId") {
          this.resetWoInput.focus();
        } else if (result.field === "verifiedBy") {
          this.resetVerifierInput.focus();
        }
        return;
      }
      this.resetWoInput.value = "";
      this.resetVerifierInput.value = "";
    });
  }

  init() {
    this.loadSeedData();
    this.bindEvents();
    this.render();
  }
}

App.page = new App();
App.page.init();
