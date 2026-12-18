// Mounts the WearGuard Desk assistant inside the page and provides custom
// visitor confirmation dialogs backed by App.page's read-only preflight checks.
import { App } from "./app.js";

export class AssistantMount {
  static GREETING = "I can inspect dual-metric wearing-part lifespan alerts across Line-31 through Line-34, check live spare-part stock and alternates via SpareHub Catalog (with your consent), stage parts for swap, dispatch replacement work orders, and confirm post-swap counter resets.";

  static DIALOGS = {
    "dispatch_replacement_order": {
      title: "Dispatch replacement work order?",
      sentence: "This will lock the staged wearing parts below into an open maintenance work order for the selected downtime window.",
      confirm: "Dispatch work order",
      decline: "Keep parts staged",
    },
    "reset_part_lifespan_counter": {
      title: "Confirm swap & reset lifespan counter?",
      sentence: "This will zero the wearing part's cycle and operating-hour counters, restore NORMAL status, and append a permanent maintenance audit entry.",
      confirm: "Confirm swap & reset counter",
      decline: "Keep current readings",
    },
  };

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    AssistantMount.wireSampleChips();
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      AssistantMount.defaultConsent = booted.engine.onConsent;
      booted.engine.onConsent = AssistantMount.consent;
      const needsKey = AssistantMount.needsKey(booted.engine);
      status.textContent = needsKey
        ? "Assistant needs your AI provider key. Add it in AI model settings below."
        : "Assistant connected to WearGuard Desk.";
      if (!needsKey) {
        AssistantMount.greet();
      }
      return booted.engine;
    } catch (error) {
      status.textContent = "The assistant could not load. You can still use the WearGuard Desk controls directly.";
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  static wireSampleChips() {
    for (const id of ["sample-q1", "sample-q2", "sample-q3", "sample-q4"]) {
      const btn = document.getElementById(id);
      if (!btn) {
        continue;
      }
      btn.addEventListener("click", () => {
        const input = document.querySelector("#ns-input");
        const query = btn.getAttribute("data-query") || "";
        if (input && query) {
          input.value = query;
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.focus();
        }
      });
    }
  }

  static needsKey(engine) {
    return !engine.mockLLM
      && !engine.publisherFundedLLM
      && (!engine.byokKey || engine.byokKey === "demo");
  }

  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) {
      first.textContent = AssistantMount.GREETING;
    }
  }

  static async review(items) {
    let confirmed = false;
    const pageOrigin = new URL(document.URL).origin;
    if (items.length > 1) {
      for (const item of items) {
        if (item.origin === pageOrigin && Object.hasOwn(AssistantMount.DIALOGS, item.action)) {
          throw new Error(`Nothing ran. "${AssistantMount.DIALOGS[item.action].confirm}" needs its own confirmation, so ask the assistant to do that on its own.`);
        }
      }
    }
    const own = items.length === 1 && items[0].origin === pageOrigin;
    if (own && Object.hasOwn(AssistantMount.DIALOGS, items[0].action)) {
      const content = AssistantMount.dialogContent(items[0]);
      if (content.refusal) {
        throw new Error(content.refusal);
      }
      confirmed = await new Promise(AssistantMount.openDialog.bind(null, content));
    } else {
      confirmed = await AssistantMount.defaultReview(items);
    }
    AssistantMount.keepFocusInChat();
    return confirmed;
  }

  static async consent(info) {
    const answer = AssistantMount.defaultConsent(info);
    AssistantMount.focusConsentCard();
    const decision = await answer;
    AssistantMount.keepFocusInChat();
    return decision;
  }

  static focusConsentCard() {
    const cards = document.querySelectorAll("#ns-msgs .ns-consent");
    const card = cards[cards.length - 1];
    const title = card ? card.querySelector(".ns-consent-title") : null;
    if (!title) {
      return;
    }
    card.setAttribute("role", "group");
    card.setAttribute("aria-label", title.textContent);
    const active = document.activeElement;
    if (active && active !== document.body && !active.closest("#agent-app")) {
      return;
    }
    title.tabIndex = -1;
    title.focus();
  }

  static dialogContent(item) {
    let details = {};
    try {
      details = AssistantMount.reviewDetails(item.action, item.arguments) || {};
    } catch (error) {
      console.error("Could not add details to the confirmation dialog", error);
    }
    return {
      ...AssistantMount.DIALOGS[item.action],
      details: details,
      refusal: details.refusal,
      exact: `${item.action} on ${item.origin} (${item.effect})\n${JSON.stringify(item.arguments, null, 2)}`,
    };
  }

  static reviewDetails(action, args) {
    if (action === "dispatch_replacement_order") {
      const check = App.page.previewDispatchOrder(args);
      if (!check.ok) {
        return { refusal: check.reason };
      }
      const partsSummary = check.parts
        .map((p) => `${p.partId} (${p.partName}, ${p.sku}, ${p.lineId} ${p.station}, ${p.sopMinutes}m)`)
        .join("; ");
      return {
        "Staged parts": partsSummary,
        "Production lines": check.linesAffected.join(", "),
        "Maintenance window": check.windowSlot,
        "Assigned technician": check.technician,
        "Est. SOP downtime": `${check.totalSopMinutes} minutes`,
        "Board state version": String(check.stateVersion),
      };
    }

    if (action === "reset_part_lifespan_counter") {
      const check = App.page.previewCounterReset(args);
      if (!check.ok) {
        return { refusal: check.reason };
      }
      return {
        "Wearing part": `${check.partId} — ${check.partName} (${check.sku})`,
        "Line & station": `${check.lineId} · ${check.station}`,
        "Authorizing work order": check.workOrderId,
        "Verified by": check.verifiedBy,
        "Readings to zero": `${check.currentCycles.toLocaleString("en-US")} cycles / ${check.currentHours} hrs (${check.currentAlertTier})`,
        "Post-reset status": "NORMAL (0 cycles / 0 hrs) + immutable audit entry",
      };
    }

    return {};
  }

  static openDialog(content, resolve) {
    const dialog = document.createElement("dialog");
    dialog.className = "assistant-review";
    dialog.setAttribute("aria-labelledby", "assistant-review-title");
    const heading = document.createElement("h2");
    heading.id = "assistant-review-title";
    heading.textContent = content.title;
    heading.tabIndex = -1;
    heading.autofocus = true;
    const sentence = document.createElement("p");
    sentence.textContent = content.sentence;
    dialog.append(heading, sentence);
    const exact = document.createElement("details");
    const exactLabel = document.createElement("summary");
    exactLabel.textContent = "Technical details";
    const exactText = document.createElement("pre");
    exactText.textContent = content.exact;
    exact.append(exactLabel, exactText);
    const entries = Object.entries(content.details);
    if (entries.length) {
      const list = document.createElement("dl");
      for (const [label, value] of entries) {
        const term = document.createElement("dt");
        term.textContent = label;
        const description = document.createElement("dd");
        description.textContent = String(value);
        list.append(term, description);
      }
      dialog.append(list);
    } else {
      exact.open = true;
    }
    const confirmButton = document.createElement("button");
    confirmButton.textContent = content.confirm;
    confirmButton.addEventListener("click", dialog.close.bind(dialog, "confirm"));
    const declineButton = document.createElement("button");
    declineButton.className = "assistant-decline";
    declineButton.textContent = content.decline;
    declineButton.addEventListener("click", dialog.close.bind(dialog, "decline"));
    dialog.addEventListener("close", AssistantMount.finishDialog.bind(null, dialog, resolve));
    dialog.append(exact, confirmButton, declineButton);
    document.body.append(dialog);
    dialog.showModal();
  }

  static finishDialog(dialog, resolve) {
    dialog.remove();
    resolve(dialog.returnValue === "confirm");
  }

  static keepFocusInChat() {
    if (document.activeElement === document.body || document.activeElement === null) {
      document.querySelector("#ns-input")?.focus();
    }
  }
}

if (typeof window !== "undefined") {
  await AssistantMount.start();
}
