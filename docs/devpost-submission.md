# Devpost Submission Draft — WearGuard Desk + SpareHub Catalog

> **Challenge:** Open Agentic Web Challenge (Cognizant / MIT Media Lab NANDA / Mozilla Otari / AWS)
> **Live Main Site (WearGuard Desk):** `https://wearguard-desk.pages.dev/`
> **Live Partner Site (SpareHub Catalog):** `https://sparehub-catalog.pages.dev/`
> **Manifests:** `https://wearguard-desk.pages.dev/agent-manifest.json` · `https://sparehub-catalog.pages.dev/agent-manifest.json`
> **Repository:** https://github.com/MRX0E/wearguard-agentic-web

---

## Tagline (Short Pitch)
Zero-backend, browser-native Open Agentic Web maintenance desk that tracks dual-metric production-line wearing parts, federates cross-origin with a supplier catalog, and enforces human-confirmed work-order dispatch and counter-reset auditing.

---

## Inspiration
In discrete and packaging manufacturing plants, high-wear components—rotary slitter blades, PTFE heat-seal silicone bars, ceramic vacuum pick nozzles, nitrogen die springs, and servo timing belts—fail whenever **either** cumulative machine cycles **or** operating hours exceed their engineering rating.

Every shift, maintenance engineers and line leaders face three recurring failure modes:
1. **Silent dual-metric overruns:** A part looks healthy on operating hours while already overdue on cycle count, causing scrap runs or unplanned line stops.
2. **Blind work-order dispatch:** Teams schedule a downtime window and stage a part only to discover at shift changeover that the spare SKU is at `0` units in the plant crib.
3. **Unaudited counter resets:** Resetting wear counters without an open, verified maintenance work order hides true equipment wear history.

We wanted to show that the **Open Agentic Web** is not limited to toy consumer demos—it can bring transparent, human-in-the-loop, cross-organization agent federation directly to industrial operations with **zero backend servers, zero vendor lock-in, and full visitor custody of API keys**.

---

## What It Does
This submission ships **two independent, static Open Agentic Websites** that interoperate across origins directly inside the visitor's browser:

### 1. WearGuard Desk (`sites/wearguard-desk/`)
- **Dual-Metric Lifespan Ledger:** Tracks 10 wearing parts across `Line-31` through `Line-34`, automatically computing `min(remainingCyclesRatio, remainingHoursRatio)` and grading each part into `NORMAL (>20%)`, `YELLOW (<=20%)`, `ORANGE (<=10%)`, and `RED (<=0% Overdue)`.
- **Single Source of Truth (`App.page`):** Every manual button/form and every AI `website_*` tool calls the exact same validated methods on `App.page`. The console is **100% functional without any LLM API key**.
- **8 Grounded Site Actions with Strict Effect Separation:**
  - `read`: `get_wear_board_state`, `get_part_detail`, `preview_dispatch_order`, `preview_counter_reset`
  - `write` (visible & undoable on page): `stage_part_for_swap`, `remove_staged_part`
  - `irreversible` (gated by custom browser confirmation dialogs + read-only preflight checks + `stateVersion` optimistic locking): `dispatch_replacement_order` (`"Dispatch work order"`) and `reset_part_lifespan_counter` (`"Confirm swap & reset counter"`).
- **Explicit Capability Boundaries:** Clearly refuses out-of-scope operations such as approving ERP supplier invoices, wiring payments, remotely halting PLCs, or modifying engineering lifespan ratings.

### 2. SpareHub Catalog (`sites/sparehub-catalog/`)
- A standalone, Stage-1-conformant Open Agentic Website serving real-time industrial spare-part stock counts, crib bin locations, replenishment lead times, unit pricing, minimum pack quantities, and verified alternate SKUs.
- Includes a deliberate backorder scenario (`SKU-SEAL-40`: `0` in stock, `5-day` lead time, drop-in alternate `SKU-SEAL-40-HD` available) so when WearGuard Desk asks SpareHub about RED overdue parts, the visitor sees:
  1. The official **Third-Party Partner Consent Card** before any cross-origin request is made.
  2. Real-time stock retrieval through SpareHub's hidden cross-origin `./bridge/action-bridge.html` + `bridge/bridge-actions.js`.
  3. Intelligent staging of **in-stock** overdue parts (`WP-3301` and `WP-3401`) while flagging out-of-stock `WP-3302` (`SKU-SEAL-40`) with its lead time and alternate SKU.
  4. The custom **Irreversible Work Order Confirmation Dialog** displaying locked parts, affected lines, shift window, technician, SOP downtime, and `stateVersion` before anything changes permanently.

---

## How We Built It
- **Strict Conformance to the Official Toolchain:** Built directly with the official `cognizant-ai-labs/agentic-web` `agentify-website` workflow. We copied `runtime/` verbatim without modification and generated every `.network.json`, `agent-mcp.json`, `.well-known/nsdeploy*.json`, and `bridge/action-bridge.html` exclusively via `build_network.mjs`.
- **Preflight + Concurrency Safety:** Both irreversible actions (`dispatch_replacement_order` and `reset_part_lifespan_counter`) pair a dedicated read-only preflight check (`preview_dispatch_order`, `preview_counter_reset`) with `site.js` `DIALOGS.reviewDetails`. If a staging tray is empty, a `stateVersion` is stale, a window lacks a valid `HH:MM` time, or someone tries to reset a counter without an open dispatched work order, no confirmation dialog opens and the model receives the exact site refusal reason.
- **Zero-DOM Bridge Separation:** On `SpareHub Catalog`, we separated `catalog-data.js` cleanly from `app.js` so `bridge/bridge-actions.js` executes read-only stock queries inside a hidden cross-origin iframe with zero DOM assumptions.
- **Model Context Efficiency:** We kept WearGuard Desk's entire model payload (system prompt + CRUSE guidance + 8 local tools + 1 partner tool + `render_cruse`) at **13,350 characters**—well below the 16,000-character call budget—and SpareHub Catalog at **7,160 characters**.

---

## Challenges We Ran Into
1. **Cross-Origin Local Cookie Isolation:** During local two-site federation testing, running two sites on the same loopback hostname shares the runtime's local key cookie and bypasses realistic cross-origin boundaries. Serving WearGuard Desk on `http://localhost:8080` and SpareHub Catalog on `http://127.0.0.1:8081` properly isolates cookies and triggers the true Partner Consent Card.
2. **Preventing Stale Dispatches & Unauthorized Counter Resets:** Because tool results are not persisted across chat turns, an assistant could accidentally dispatch a work order after a human modified the staging tray on the page. Adding a monotonically increasing `stateVersion` verified in `previewDispatchOrder()` ensures every confirmation dialog matches the exact live tray state.
3. **Maintaining Manual Parity Without Stealing Focus:** Keeping form resets and focus moves strictly inside manual UI submit handlers—never inside shared `App.page` operations—prevents agent tool executions from erasing what an engineer is typing in the page's forms or chat input.

---

## Accomplishments That We're Proud Of
- **Both sites pass the official Stage One Conformance Check (`conformance/check_site.mjs`) with `Result: PASS`**, including automated headless Chrome verification of tool calls, irreversible dialog opening & Escape decline, cross-origin Partner Consent Card & Decline, CORS headers, and zero key leakage.
- **19/19 automated Node 22 integration tests passing** across both sites using the real official runtime and `ScriptedModel` (covering every action, stale `stateVersion` older/newer, empty tray, undispatched reset refusal, partner-origin dialog separation, bundled chat-form blocking, consent-card focus handling, and manual UI parity).
- **Zero console errors without an API key** verified in real headless Chrome on both sites.

---

## Potential Impact & Open-Source Community Contribution
Manufacturing plants already operate dozens of isolated static dashboards, supplier portals, and SOP pages. WearGuard Desk demonstrates a practical blueprint for turning static industrial pages into **safe, auditable, federated Open Agentic Web tools** without deploying server-side middleware or exposing private keys.

To give back directly to the Open Agentic Web developer community, we built and open-sourced **`scripts/set-origins.mjs`** under the MIT license:
- Multi-site Open Agentic Web repositories must maintain synchronized origins across `.hocon` (`tools` and `link_labels`), `agent-manifest.json` (`allowed_peers`), and visible HTML partner links when transitioning between dual-hostname local development (`localhost` / `127.0.0.1`) and production HTTPS domains (`*.pages.dev`).
- `scripts/set-origins.mjs` validates origins (enforcing HTTPS on non-loopback hosts and distinct cross-origin domains), updates all references atomically, and invokes the official `build_network.mjs` to keep every generated `.network.json`, `.well-known/`, and `bridge/` artifact strictly in sync.

---

## What's Next
- Add optional read-only OPC-UA / MQTT edge gateway snapshots (via CORS-enabled MCP server) so plants can plug live PLC cycle counters into the exact same WearGuard Desk contract.
- Add multi-warehouse transfer requests via a bridged write window on SpareHub Catalog so maintenance planners can trigger inter-plant stock transfers (`SKU-SEAL-40-HD`) directly in SpareHub's own window.
- Submit both production HTTPS network URLs to the NANDA Index and the official `agentic_websites.md` directory.

---

## Optional Mozilla Otari Feedback *(fill in if tested with an Otari account)*
- **Otari Account Email:** `<your-otari-email>`
- **Feedback:** Otari's one-click PKCE **Connect with Otari** flow and browser-CORS OpenAI-compatible gateway made BYOK testing fast without managing custom proxy infrastructure. Adding clearer per-request token/latency breakdowns in the Otari dashboard for multi-hop federated agent calls would make debugging cross-site Open Agentic Web workflows even smoother.
