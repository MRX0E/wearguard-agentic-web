# WearGuard Desk — Demo Video Voiceover Script & Storyboard

> **Rules Check:** Strictly `< 2 minutes` (target `~1:45`), **human voiceover only (no AI TTS)**, **208 spoken words** (well under the 240-word limit). Record full-screen browser + terminal clip via OBS; no copyrighted background music.

---

## Shot-by-Shot Storyboard & Spoken Script (208 Words Total)

### 0:00 – 0:18 | Intro & Architecture (37 words)
- **Visual:** Show `WearGuard Desk` dashboard with Line-31 through Line-34 dual-metric wear bars (`RED`, `ORANGE`, `YELLOW`, `NORMAL`). Briefly click/highlight the top `Agent-ready: agent-manifest.json` badge and point to the `Demo Dataset` pill.
- **Voiceover:**
  > Hi, I'm presenting WearGuard Desk—a zero-backend Open Agentic Website for manufacturing maintenance teams. Production wearing parts fail on either machine cycles or operating hours, and missing a swap risks scrapping an entire batch.

### 0:18 – 0:45 | Grounded Read Tool (41 words)
- **Visual:** Scroll to **Ask WearGuard Desk**. Click sample prompt #1 (*"Which wearing parts on Line-33 and Line-34 are in RED or ORANGE warning right now?"*) and send. Highlight the tool execution (`website_get_wear_board_state`) and the live table of `WP-3301`, `WP-3302`, `WP-3303`, `WP-3401`, and `WP-3402`.
- **Voiceover:**
  > The assistant runs directly in the browser using my own API key. Nothing is hardcoded into prompts. When I ask for RED and ORANGE alerts on Line-33 and Line-34, it calls a read-only site action to inspect live board state.

### 0:45 – 1:18 | Cross-Origin Consent Card + Irreversible Confirmation Dialog (79 words)
- **Visual:** Click sample prompt #2 (*"Check SpareHub stock for our RED overdue parts, stage the available ones, and dispatch a swap order for tonight's 20:00 shift gap with technician Chen."*).
  1. Pause 2 seconds on the **Third-Party Partner Consent Card** for `SpareHub Catalog` → click **Allow**.
  2. Show the assistant catching that `SKU-SEAL-40` (`WP-3302`) has `0` in stock (5-day lead, alternate `SKU-SEAL-40-HD`) and staging only available `WP-3301` and `WP-3401`.
  3. Pause 2 seconds on the **Irreversible Work Order Confirmation Dialog** showing staged parts, SOP minutes, technician, and `stateVersion` → click **"Dispatch work order"**.
  4. Show `WP-3301` and `WP-3401` flip live to `DISPATCHED`.
- **Voiceover:**
  > Next, I ask it to check spare inventory and dispatch a swap order. Before touching our cross-origin partner site, SpareHub Catalog, the browser displays a third-party consent card. Once I allow it, SpareHub reports through its read-only bridge that SKU-SEAL-40 is on backorder—so the agent skips it, stages only in-stock parts, and triggers an irreversible confirmation dialog with preflight checks and version locking. After I click Dispatch work order, the live board updates immediately.

### 1:18 – 1:45 | Strict Boundaries, Zero-Key Fallback & Stage One Conformance (51 words)
- **Visual:** Click sample prompt #4 (*"Approve supplier invoice #INV-9920 and wire $4,200 payment from ERP."*) showing a clear refusal. Cut briefly to terminal showing `conformance/check_site.mjs` outputting `Result: PASS` for both `WearGuard Desk` and `SpareHub Catalog`.
- **Voiceover:**
  > Asking for out-of-scope ERP invoice approval gets a clear, grounded refusal instead of hallucination. Every manual filter, dispatch, and reset works without any API key, and both WearGuard Desk and SpareHub Catalog pass the official Stage One conformance check with Result PASS. Thanks for watching!

---

## Pre-Recording Checklist
- [ ] Run both sites locally on distinct hostnames (`http://localhost:8080/` and `http://127.0.0.1:8081/`) or against deployed Cloudflare Pages HTTPS URLs.
- [ ] Enter a low-limit BYOK API key before hitting record (never display the full key on screen).
- [ ] Click `Reset Demo State` before starting take so `WP-3301`, `WP-3302`, and `WP-3401` are clean `RED` active parts and `WO-2026-1001` is the single open order.
- [ ] Keep total video duration under `1:50` (`< 2:00` hard limit) and upload as **Public** on YouTube.
