// SpareHub Catalog page logic. Exports App with static App.page so the UI and
// site-actions.js share one single source of truth.
import { CatalogQuery, SPARE_PARTS_CATALOG } from "./catalog-data.js";

export class App {
  static CATALOG = SPARE_PARTS_CATALOG;
  static page = null;

  constructor() {
    this.statusFilter = "all";
    this.searchQuery = "";
    this.selectedSku = "SKU-SEAL-40";

    this.totalEl = document.getElementById("kpi-total");
    this.inStockEl = document.getElementById("kpi-instock");
    this.lowEl = document.getElementById("kpi-low");
    this.backorderEl = document.getElementById("kpi-backorder");
    this.statusSelect = document.getElementById("status-filter");
    this.searchInput = document.getElementById("sku-search");
    this.countEl = document.getElementById("catalog-count");
    this.tbody = document.getElementById("catalog-rows");
    this.detailEmpty = document.getElementById("sku-detail-empty");
    this.detailList = document.getElementById("sku-detail-list");
  }

  skuIds() {
    return CatalogQuery.skuIds();
  }

  pageFacts() {
    const readText = (id) => document.getElementById(id)?.textContent.trim() || "";
    return {
      demoNotice: readText("demo-badge"),
      supplierNote: readText("supplier-note"),
      policyNote: readText("policy-note"),
      dispatchHours: readText("dispatch-hours"),
      contact: readText("contact-note"),
    };
  }

  getCatalogStock(filters = {}) {
    const res = CatalogQuery.getCatalogStock(filters);
    if (!res.ok) {
      return res;
    }
    return {
      ...res,
      pageFacts: this.pageFacts(),
    };
  }

  checkSkuAvailability(sku) {
    const res = CatalogQuery.checkSkuAvailability(sku);
    if (!res.ok) {
      return res;
    }
    return {
      ...res,
      pageFacts: this.pageFacts(),
    };
  }

  selectSku(sku) {
    const check = CatalogQuery.checkSkuAvailability(sku);
    if (!check.ok) {
      return check;
    }
    this.selectedSku = check.item.sku;
    this.renderDetail(check.item);
    return check;
  }

  render() {
    const state = CatalogQuery.getCatalogStock({
      status: this.statusFilter,
      query: this.searchQuery,
    });
    const summary = state.summary;
    this.totalEl.textContent = String(summary.totalSkus);
    this.inStockEl.textContent = String(summary.inStockSkus);
    this.lowEl.textContent = String(summary.lowStockSkus);
    this.backorderEl.textContent = String(summary.backorderSkus);
    this.countEl.textContent = `Showing ${state.items.length} of ${summary.totalSkus} industrial SKUs.`;

    const rows = [];
    for (const item of state.items) {
      const tr = document.createElement("tr");

      const tdSku = document.createElement("td");
      tdSku.className = "sku-code";
      tdSku.textContent = item.sku;

      const tdName = document.createElement("td");
      tdName.textContent = item.name;

      const tdStatus = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = `badge badge-${item.status}`;
      badge.textContent = item.status === "in_stock"
        ? "In Stock"
        : item.status === "low_stock"
          ? "Low Stock"
          : "Backorder";
      tdStatus.append(badge);

      const tdQty = document.createElement("td");
      tdQty.textContent = `${item.inStock} ea`;

      const tdLead = document.createElement("td");
      tdLead.textContent = `${item.leadTimeDays} day${item.leadTimeDays === 1 ? "" : "s"}`;

      const tdPrice = document.createElement("td");
      tdPrice.textContent = item.unitPriceFormatted;

      const tdPack = document.createElement("td");
      tdPack.textContent = String(item.minPackQty);

      const tdAction = document.createElement("td");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-inspect";
      btn.textContent = "Inspect";
      btn.addEventListener("click", () => {
        this.selectSku(item.sku);
      });
      tdAction.append(btn);

      tr.append(tdSku, tdName, tdStatus, tdQty, tdLead, tdPrice, tdPack, tdAction);
      rows.push(tr);
    }
    this.tbody.replaceChildren(...rows);

    const selected = CatalogQuery.checkSkuAvailability(this.selectedSku);
    if (selected.ok) {
      this.renderDetail(selected.item);
    }
  }

  renderDetail(item) {
    this.detailEmpty.hidden = true;
    this.detailList.hidden = false;
    const fields = [
      ["SKU", item.sku],
      ["Part Name", item.name],
      ["Category", item.category],
      ["Availability", item.availableNow ? `${item.inStock} units in stock` : "0 units (Backorder)"],
      ["Warehouse Bin", item.warehouseBin],
      ["Replenishment Lead", `${item.leadTimeDays} day${item.leadTimeDays === 1 ? "" : "s"}`],
      ["Unit Price", item.unitPriceFormatted],
      ["Min Pack Qty", `${item.minPackQty} units`],
      ["Alternate SKU", item.alternateSku || "None (OEM direct fit)"],
      ["Alternate Notes", item.alternateNote],
    ];
    const nodes = [];
    for (const [label, value] of fields) {
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.textContent = value;
      nodes.push(dt, dd);
    }
    this.detailList.replaceChildren(...nodes);
  }

  bindEvents() {
    this.statusSelect.addEventListener("change", () => {
      this.statusFilter = this.statusSelect.value || "all";
      this.render();
    });
    this.searchInput.addEventListener("input", () => {
      this.searchQuery = this.searchInput.value || "";
      this.render();
    });
  }

  init() {
    this.bindEvents();
    this.render();
  }
}

App.page = new App();
App.page.init();
