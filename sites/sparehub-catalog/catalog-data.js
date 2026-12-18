// Deterministic industrial spare-parts catalog shared by app.js and bridge/bridge-actions.js.
// Keep this module free of DOM calls so the hidden cross-origin action bridge can import it.

export const CATALOG_FACTS = {
  supplierName: "SpareHub Industrial Supply — East Plant Crib",
  dispatchHours: "Warehouse counter and crib transfers run Monday–Saturday, 06:00–22:00 local time. Emergency night-shift runner requires 2-hour notice.",
  demoNotice: "Demo Dataset — Static industrial catalog feed for Open Agentic Web federation. Refresh resets page filters.",
  unsupportedNotice: "Read-only availability catalog: purchase orders, payment billing, inventory reservations, freight booking, and price changes are handled outside this feed.",
  warehouseContact: "crib-desk@sparehub.example · Ext. 4410",
};

export const SPARE_PARTS_CATALOG = [
  {
    sku: "SKU-BLADE-90",
    name: "Tungsten-Carbide Rotary Slitter Blade 90mm",
    category: "Cutting & Slitting",
    inStock: 14,
    status: "in_stock",
    warehouseBin: "East Plant Crib A-04",
    leadTimeDays: 1,
    unitPriceUsd: 185.0,
    minPackQty: 2,
    alternateSku: "SKU-BLADE-90-TI",
    alternateNote: "TiN-coated drop-in blade; 8 in stock at East Crib ($210.00/ea, 1-day lead).",
  },
  {
    sku: "SKU-SEAL-40",
    name: "High-Temp PTFE Heat-Seal Silicone Bar 400mm",
    category: "Thermal Sealing",
    inStock: 0,
    status: "backorder",
    warehouseBin: "East Plant Crib B-12",
    leadTimeDays: 5,
    unitPriceUsd: 142.5,
    minPackQty: 2,
    alternateSku: "SKU-SEAL-40-HD",
    alternateNote: "Heavy-duty Viton composite seal bar; 6 in stock at West Annex ($168.00/ea, 1-day inter-plant transfer).",
  },
  {
    sku: "SKU-NOZZLE-08",
    name: "Ceramic Vacuum Pick Nozzle 0.8mm",
    category: "Pneumatic Handling",
    inStock: 36,
    status: "in_stock",
    warehouseBin: "East Plant Crib C-02",
    leadTimeDays: 1,
    unitPriceUsd: 48.0,
    minPackQty: 4,
    alternateSku: null,
    alternateNote: "OEM standard spec; direct drop-in replacement.",
  },
  {
    sku: "SKU-PIN-12",
    name: "Hardened Dowel Locating Pin Ø12mm",
    category: "Precision Alignment",
    inStock: 24,
    status: "in_stock",
    warehouseBin: "East Plant Crib A-11",
    leadTimeDays: 1,
    unitPriceUsd: 32.0,
    minPackQty: 4,
    alternateSku: null,
    alternateNote: "DIN 6325 ground hardened steel.",
  },
  {
    sku: "SKU-BELT-HTD5",
    name: "Kevlar-Core Servo Timing Belt HTD-5M",
    category: "Motion & Drive",
    inStock: 9,
    status: "in_stock",
    warehouseBin: "East Plant Crib D-01",
    leadTimeDays: 2,
    unitPriceUsd: 118.0,
    minPackQty: 1,
    alternateSku: "SKU-BELT-HTD5-U",
    alternateNote: "Polyurethane steel-cord equivalent; 4 in stock ($134.00/ea, 1-day lead).",
  },
  {
    sku: "SKU-BEARING-6205",
    name: "Sealed Angular Contact Spindle Bearing 6205-2RS",
    category: "Spindle & Rotary",
    inStock: 18,
    status: "in_stock",
    warehouseBin: "East Plant Crib D-07",
    leadTimeDays: 1,
    unitPriceUsd: 64.0,
    minPackQty: 2,
    alternateSku: null,
    alternateNote: "ABEC-7 precision pre-lubricated sealed bearing.",
  },
  {
    sku: "SKU-ROLLER-55",
    name: "Polyurethane Pinch Drive Roller Ø55mm",
    category: "Web & Feed",
    inStock: 11,
    status: "in_stock",
    warehouseBin: "East Plant Crib B-03",
    leadTimeDays: 1,
    unitPriceUsd: 95.0,
    minPackQty: 2,
    alternateSku: null,
    alternateNote: "85A durometer non-marking industrial urethane.",
  },
  {
    sku: "SKU-HEATER-350",
    name: "Cartridge Heater Element 240V 350W",
    category: "Thermal Curing",
    inStock: 15,
    status: "in_stock",
    warehouseBin: "East Plant Crib C-14",
    leadTimeDays: 1,
    unitPriceUsd: 76.0,
    minPackQty: 2,
    alternateSku: null,
    alternateNote: "Includes integrated Type-K thermocouple lead.",
  },
  {
    sku: "SKU-SPRING-DIE",
    name: "Heavy-Load Nitrogen Die Return Spring",
    category: "Press & Forming",
    inStock: 6,
    status: "low_stock",
    warehouseBin: "East Plant Crib A-19",
    leadTimeDays: 2,
    unitPriceUsd: 215.0,
    minPackQty: 2,
    alternateSku: "SKU-SPRING-DIE-XL",
    alternateNote: "Extended-stroke nitrogen cylinder; 5 in stock ($238.00/ea, 1-day lead).",
  },
  {
    sku: "SKU-FILTER-05",
    name: "Coalescing Pneumatic Air-Prep Cartridge 5µm",
    category: "Pneumatic Air Prep",
    inStock: 42,
    status: "in_stock",
    warehouseBin: "East Plant Crib E-02",
    leadTimeDays: 1,
    unitPriceUsd: 29.5,
    minPackQty: 5,
    alternateSku: null,
    alternateNote: "ISO 8573-1 Class 2 oil-removal media.",
  },
];

export class CatalogQuery {
  static formatUsd(amount) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  }

  static skuIds() {
    return SPARE_PARTS_CATALOG.map((item) => item.sku);
  }

  static serializeItem(item) {
    return {
      sku: item.sku,
      name: item.name,
      category: item.category,
      inStock: item.inStock,
      availableNow: item.inStock > 0,
      status: item.status,
      warehouseBin: item.warehouseBin,
      leadTimeDays: item.leadTimeDays,
      unitPriceUsd: item.unitPriceUsd,
      unitPriceFormatted: CatalogQuery.formatUsd(item.unitPriceUsd),
      minPackQty: item.minPackQty,
      alternateSku: item.alternateSku,
      alternateNote: item.alternateNote,
    };
  }

  static getCatalogStock(filters = {}) {
    const status = typeof filters.status === "string" ? filters.status.trim().toLowerCase() : "all";
    const query = typeof filters.query === "string" ? filters.query.trim().toLowerCase() : "";
    const validStatuses = ["all", "in_stock", "low_stock", "backorder"];
    if (!validStatuses.includes(status)) {
      return {
        ok: false,
        reason: `Status filter must be one of ${validStatuses.join(", ")}.`,
        field: "status",
      };
    }

    const items = SPARE_PARTS_CATALOG.filter((item) => {
      if (status !== "all" && item.status !== status) {
        return false;
      }
      if (query) {
        const hay = `${item.sku} ${item.name} ${item.category} ${item.warehouseBin} ${item.alternateSku || ""}`.toLowerCase();
        return hay.includes(query);
      }
      return true;
    }).map(CatalogQuery.serializeItem);

    const summary = {
      totalSkus: SPARE_PARTS_CATALOG.length,
      inStockSkus: SPARE_PARTS_CATALOG.filter((i) => i.status === "in_stock").length,
      lowStockSkus: SPARE_PARTS_CATALOG.filter((i) => i.status === "low_stock").length,
      backorderSkus: SPARE_PARTS_CATALOG.filter((i) => i.status === "backorder").length,
      matchedCount: items.length,
    };

    return {
      ok: true,
      summary,
      filtersApplied: { status, query },
      items,
      facts: { ...CATALOG_FACTS },
    };
  }

  static checkSkuAvailability(sku) {
    const normalized = typeof sku === "string" ? sku.trim().toUpperCase() : "";
    if (!normalized) {
      return {
        ok: false,
        reason: "Provide a spare-part SKU code such as SKU-BLADE-90 or SKU-SEAL-40.",
        field: "sku",
      };
    }
    const found = SPARE_PARTS_CATALOG.find((item) => item.sku === normalized);
    if (!found) {
      return {
        ok: false,
        reason: `SKU "${normalized}" is not in the SpareHub Catalog. Known SKUs: ${CatalogQuery.skuIds().join(", ")}.`,
        field: "sku",
      };
    }
    return {
      ok: true,
      item: CatalogQuery.serializeItem(found),
      facts: { ...CATALOG_FACTS },
    };
  }
}
