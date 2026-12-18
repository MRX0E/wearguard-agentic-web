// Registers WearGuard Desk's 8 operations with the browser agent runtime.
// agent-manifest.json loads this module through "actions.module".
// Every action delegates directly to App.page so manual UI and agent share identical rules.
import { App } from "./app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getWearBoardStateAction());
    actions.register(SiteActions.getPartDetailAction());
    actions.register(SiteActions.stagePartForSwapAction());
    actions.register(SiteActions.removeStagedPartAction());
    actions.register(SiteActions.previewDispatchOrderAction());
    actions.register(SiteActions.dispatchReplacementOrderAction());
    actions.register(SiteActions.previewCounterResetAction());
    actions.register(SiteActions.resetPartLifespanCounterAction());
  }

  static getWearBoardStateAction() {
    return {
      name: "get_wear_board_state",
      description: "Read all production-line wearing parts (cycles, hours, remaining ratio, RED/ORANGE/YELLOW/NORMAL tier, SKU, status), thresholds, staging tray with stateVersion, dispatched work orders, audit log, and page facts (including SpareHub link). Call before answering board questions and again in any turn that dispatches.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.getWearBoardState,
    };
  }

  static getWearBoardState() {
    return App.page.getBoardState();
  }

  static getPartDetailAction() {
    return {
      name: "get_part_detail",
      description: "Read one wearing part's full dual-metric lifespan breakdown, governing wear limit, replacement SOP steps and minutes, linked SKU, active work order, and swap audit history. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["partId"],
        properties: {
          partId: {
            type: "string",
            enum: App.page.partIds(),
            description: "Part ID from website_get_wear_board_state.",
          },
        },
      },
      execute: SiteActions.getPartDetail,
    };
  }

  static getPartDetail(args) {
    return App.page.getPartDetail(args.partId);
  }

  static stagePartForSwapAction() {
    return {
      name: "stage_part_for_swap",
      description: "Call it only when the visitor asks, with a partId from website_get_wear_board_state. Adds one active wearing part to the visible swap staging tray and increments stateVersion. Does not dispatch a work order.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["partId"],
        properties: {
          partId: {
            type: "string",
            enum: App.page.partIds(),
            description: "Active part ID to stage.",
          },
          note: {
            type: "string",
            maxLength: 160,
            description: "Optional maintenance note for the swap tray.",
          },
        },
      },
      execute: SiteActions.stagePartForSwap,
    };
  }

  static stagePartForSwap(args) {
    return App.page.stagePart(args.partId, args.note);
  }

  static removeStagedPartAction() {
    return {
      name: "remove_staged_part",
      description: "Call it only when the visitor asks to remove a staged part from the swap staging tray. Restores part status to active and increments stateVersion.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["partId"],
        properties: {
          partId: {
            type: "string",
            enum: App.page.partIds(),
            description: "Currently staged part ID to remove.",
          },
        },
      },
      execute: SiteActions.removeStagedPart,
    };
  }

  static removeStagedPart(args) {
    return App.page.removeStagedPart(args.partId);
  }

  static previewDispatchOrderAction() {
    return {
      name: "preview_dispatch_order",
      description: "Read-only preflight check for dispatching the staged parts. Validates non-empty tray, windowSlot time format, technician, and expectedStateVersion without changing state. Returns locked part list and total SOP minutes.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["windowSlot", "technician", "expectedStateVersion"],
        properties: {
          windowSlot: {
            type: "string",
            maxLength: 80,
            default: App.WINDOW_SLOTS[0],
            description: "Maintenance window with 24h HH:MM time (e.g. 'Tonight 20:00-21:00 Shift Gap').",
          },
          technician: {
            type: "string",
            maxLength: 80,
            description: "Assigned maintenance technician name.",
          },
          expectedStateVersion: {
            type: "integer",
            minimum: 0,
            description: "Latest stateVersion from website_get_wear_board_state or a staging write in this turn.",
          },
        },
      },
      execute: SiteActions.previewDispatchOrder,
    };
  }

  static previewDispatchOrder(args) {
    return App.page.previewDispatchOrder(args);
  }

  static dispatchReplacementOrderAction() {
    return {
      name: "dispatch_replacement_order",
      description: "Dispatch an irreversible maintenance work order for all currently staged parts. Ask for windowSlot and technician first. In the turn you call it, first call website_get_wear_board_state (or use the latest stateVersion from a staging change in this same turn): earlier turn results are not kept. Refuses stale expectedStateVersion. Browser asks visitor to confirm.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["windowSlot", "technician", "expectedStateVersion"],
        properties: {
          windowSlot: {
            type: "string",
            maxLength: 80,
            default: App.WINDOW_SLOTS[0],
            description: "Maintenance window with 24h HH:MM time (e.g. 'Tonight 20:00-21:00 Shift Gap').",
          },
          technician: {
            type: "string",
            maxLength: 80,
            description: "Assigned technician name given by the visitor.",
          },
          expectedStateVersion: {
            type: "integer",
            minimum: 0,
            description: "Latest stateVersion from website_get_wear_board_state or a staging write in this turn.",
          },
        },
      },
      execute: SiteActions.dispatchReplacementOrder,
    };
  }

  static dispatchReplacementOrder(args) {
    return App.page.dispatchReplacementOrder(args);
  }

  static previewCounterResetAction() {
    return {
      name: "preview_counter_reset",
      description: "Read-only preflight check before resetting a swapped part's lifespan counter. Verifies the part has an open dispatched work order matching workOrderId and valid verifier name. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["partId", "workOrderId", "verifiedBy"],
        properties: {
          partId: {
            type: "string",
            enum: App.page.partIds(),
            description: "Dispatched part ID to inspect.",
          },
          workOrderId: {
            type: "string",
            maxLength: 40,
            description: "Open dispatched work order ID (e.g. WO-2026-1001).",
          },
          verifiedBy: {
            type: "string",
            maxLength: 80,
            description: "Line leader or QA inspector verifying the physical swap.",
          },
        },
      },
      execute: SiteActions.previewCounterReset,
    };
  }

  static previewCounterReset(args) {
    return App.page.previewCounterReset(args);
  }

  static resetPartLifespanCounterAction() {
    return {
      name: "reset_part_lifespan_counter",
      description: "Zero a wearing part's cycles and hours after a verified physical swap under an open dispatched work order, restoring NORMAL status and writing a permanent audit entry. Ask for partId, workOrderId, and verifiedBy. In the same turn, call website_get_wear_board_state first to confirm the open work order. Browser asks visitor to confirm.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["partId", "workOrderId", "verifiedBy"],
        properties: {
          partId: {
            type: "string",
            enum: App.page.partIds(),
            description: "Dispatched part ID whose physical swap is complete.",
          },
          workOrderId: {
            type: "string",
            maxLength: 40,
            description: "Matching open dispatched work order ID.",
          },
          verifiedBy: {
            type: "string",
            maxLength: 80,
            description: "Line leader or inspector name verifying the swap.",
          },
        },
      },
      execute: SiteActions.resetPartLifespanCounter,
    };
  }

  static resetPartLifespanCounter(args) {
    return App.page.resetPartLifespanCounter(args);
  }
}

export const registerActions = SiteActions.registerActions;
