// Read-only actions SpareHub Catalog shares with calling agent websites via its action bridge.
// Runs in a hidden iframe on SpareHub's origin with no page DOM; imports pure catalog-data.js.
import { CatalogQuery } from "../catalog-data.js";

class BridgeActions {
  /**
   * Public industrial spare-part availability facts shown on the public catalog page.
   * "*" allows any Open Agentic Web maintenance desk (local or deployed) to query read-only stock.
   */
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register(BridgeActions.getCatalogStockAction());
    actions.register(BridgeActions.checkSkuAvailabilityAction());
  }

  static getCatalogStockAction() {
    return {
      name: "get_catalog_stock",
      description: "Read the SpareHub industrial spare-part catalog (SKUs, stock counts, status, bin locations, lead times, unit prices, min pack qty, alternates) and warehouse facts. Optional status or search query filter. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          status: {
            type: "string",
            enum: ["all", "in_stock", "low_stock", "backorder"],
            description: "Optional stock status filter; defaults to all.",
          },
          query: {
            type: "string",
            maxLength: 80,
            description: "Optional keyword to match SKU, part name, category, or bin.",
          },
        },
      },
      execute: BridgeActions.getCatalogStock,
    };
  }

  static getCatalogStock(args = {}) {
    return CatalogQuery.getCatalogStock(args);
  }

  static checkSkuAvailabilityAction() {
    return {
      name: "check_sku_availability",
      description: "Check real-time stock quantity, lead time, unit price, warehouse bin, min pack quantity, and verified alternate SKU for one exact spare-part SKU. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["sku"],
        properties: {
          sku: {
            type: "string",
            enum: CatalogQuery.skuIds(),
            description: "Exact spare-part SKU code (e.g. SKU-BLADE-90, SKU-SEAL-40).",
          },
        },
      },
      execute: BridgeActions.checkSkuAvailability,
    };
  }

  static checkSkuAvailability(args) {
    return CatalogQuery.checkSkuAvailability(args.sku);
  }
}

export const registerActions = BridgeActions.registerActions;
