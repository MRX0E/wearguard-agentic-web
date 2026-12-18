// Registers SpareHub Catalog's read-only operations with the browser agent runtime.
// agent-manifest.json loads this module through "actions.module".
import { App } from "./app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.getCatalogStockAction());
    actions.register(SiteActions.checkSkuAvailabilityAction());
  }

  static getCatalogStockAction() {
    return {
      name: "get_catalog_stock",
      description: "Read the SpareHub industrial spare-part catalog (SKUs, stock counts, status, bin locations, lead times, unit prices, min pack qty, alternates) and warehouse facts. Optional status or search query filter. Changes nothing. Call it before answering catalog or stock questions.",
      effect: "read",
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
      execute: SiteActions.getCatalogStock,
    };
  }

  static getCatalogStock(args = {}) {
    return App.page.getCatalogStock(args);
  }

  static checkSkuAvailabilityAction() {
    return {
      name: "check_sku_availability",
      description: "Check real-time stock quantity, lead time, unit price, warehouse bin, min pack quantity, and verified alternate SKU for one exact spare-part SKU. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["sku"],
        properties: {
          sku: {
            type: "string",
            enum: App.page.skuIds(),
            description: "Exact spare-part SKU code (e.g. SKU-BLADE-90, SKU-SEAL-40).",
          },
        },
      },
      execute: SiteActions.checkSkuAvailability,
    };
  }

  static checkSkuAvailability(args) {
    return App.page.checkSkuAvailability(args.sku);
  }
}

export const registerActions = SiteActions.registerActions;
