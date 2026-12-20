const S = globalThis.StreamSpeedSettings;
let speed = 1;
let settings = S.normalizeSettings({});
let customSites = [];
let recordingAction = null;

const label = document.getElementById("label");
const hint = document.getElementById("hint");
const statusEl = document.getElementById("shortcutStatus");
const customSiteForm = document.getElementById("customSiteForm");
const customSiteInput = document.getElementById("customSiteInput");
const customSiteStatusEl = document.getElementById("customSiteStatus");
const customSiteListEl = document.getElementById("customSiteList");
const keyButtons = Array.from(document.querySelectorAll(".key-btn"));

function t(key, subs) {
  if (typeof browser === "undefined" || !browser.i18n) return "";
  return browser.i18n.getMessage(key, subs) || "";
}

function applyI18n() {
  if (typeof browser === "undefined" || !browser.i18n) return;
  document.documentElement.lang = browser.i18n.getUILanguage();
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const msg = t(el.dataset.i18n);
    if (msg) el.textContent = msg;
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const msg = t(el.dataset.i18nTitle);
    if (msg) {
      el.title = msg;
      el.setAttribute("aria-label", msg);
    }
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const msg = t(el.dataset.i18nPlaceholder);
    if (msg) el.placeholder = msg;
  });
}

function renderSpeed() {
  label.textContent = +speed.toFixed(2) + "×";
}

function renderHint() {
  const slower = S.formatShortcut(settings.shortcuts.slower);
  const faster = S.formatShortcut(settings.shortcuts.faster);
  const reset = S.formatShortcut(settings.shortcuts.reset);
  hint.textContent = t("shortcutHint", [slower, faster, reset])
    || `Shortcuts: ${slower} slower · ${faster} faster · ${reset} reset`;
}

function renderShortcuts() {
  keyButtons.forEach((btn) => {
    const action = btn.dataset.action;
    const isRec = recordingAction === action;
    btn.classList.toggle("recording", isRec);
    btn.textContent = isRec
      ? (t("pressAnyKey") || "Press key…")
      : S.formatShortcut(settings.shortcuts[action]);
  });
  renderHint();
}

function setStatus(msg) {
  statusEl.textContent = msg || "";
}

function setSiteStatus(msg) {
  customSiteStatusEl.textContent = msg || "";
}

function formatPatternLabel(pattern) {
  return pattern.replace(/^(\*|https?):\/\//, "").replace(/\/\*$/, "");
}

function renderCustomSites() {
  customSiteListEl.textContent = "";
  customSites.forEach((pattern) => {
    const li = document.createElement("li");
    li.className = "site-item";
    const span = document.createElement("span");
    span.textContent = formatPatternLabel(pattern);
    span.title = pattern;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "site-remove";
    btn.textContent = "×";
    const removeTitle = t("removeSiteTitle") || "Remove";
    btn.title = removeTitle;
    btn.setAttribute("aria-label", `${removeTitle} ${formatPatternLabel(pattern)}`);
    btn.onclick = () => removeCustomSite(pattern);
    li.appendChild(span);
    li.appendChild(btn);
    customSiteListEl.appendChild(li);
  });
}

async function removeCustomSite(pattern) {
  setSiteStatus("");
  customSites = customSites.filter((p) => p !== pattern);
  renderCustomSites();
  await browser.storage.local.set({ customSites });
  await browser.permissions.remove({ origins: [pattern] }).catch(() => {});
  await browser.runtime.sendMessage({ type: "syncCustomSites" }).catch(() => {});
}

async function injectIntoActiveTab() {
  try {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    if (!tab) return;
    await browser.tabs.executeScript(tab.id, { file: "settings.js", allFrames: true, runAt: "document_start" });
    await browser.tabs.executeScript(tab.id, { file: "content.js", allFrames: true, runAt: "document_start" });
  } catch (_) {}
}

function stopRecording() {
  if (!recordingAction) return;
  recordingAction = null;
  renderShortcuts();
}

async function send(s) {
  speed = Math.min(4, Math.max(0.25, Math.round(s * 100) / 100));
  renderSpeed();
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (tab) browser.tabs.sendMessage(tab.id, { type: "setSpeed", speed }).catch(() => {});
}

applyI18n();

document.getElementById("minus").onclick = () => send(speed - 0.25);
document.getElementById("plus").onclick = () => send(speed + 0.25);
document.getElementById("reset").onclick = () => send(1);

[1.25, 1.5, 1.75, 2].forEach((s) => {
  const b = document.createElement("button");
  b.textContent = s + "×";
  b.onclick = () => send(s);
  document.getElementById("presets").appendChild(b);
});

keyButtons.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    setStatus("");
    recordingAction = recordingAction === btn.dataset.action ? null : btn.dataset.action;
    renderShortcuts();
  });
});

document.addEventListener("click", () => {
  if (recordingAction) stopRecording();
});

window.addEventListener("keydown", (e) => {
  if (!recordingAction) return;
  e.preventDefault();
  e.stopPropagation();

  if (e.code === "Escape") {
    setStatus("");
    stopRecording();
    return;
  }

  const candidate = S.eventToBinding(e);
  if (!candidate) return; // 等待修飾鍵後的主鍵

  const conflict = S.findShortcutConflict(settings.shortcuts, recordingAction, candidate);
  if (conflict) {
    setStatus(t("shortcutConflict") || "Key already assigned to another action.");
    return;
  }

  settings.shortcuts[recordingAction] = candidate;
  setStatus("");
  stopRecording();
  browser.storage.local.set({ shortcuts: settings.shortcuts });
}, true);

document.getElementById("resetShortcuts").addEventListener("click", () => {
  settings.shortcuts = S.defaultShortcuts();
  setStatus("");
  recordingAction = null;
  renderShortcuts();
  browser.storage.local.set({ shortcuts: settings.shortcuts });
});

customSiteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  setSiteStatus("");
  const parsed = S.parseCustomSite(customSiteInput.value);
  if (!parsed) {
    setSiteStatus(t("invalidSiteError") || "Enter a valid domain (e.g. youtube.com).");
    return;
  }
  if (parsed.builtin) {
    setSiteStatus(t("builtinSiteNotice") || "Built-in site is already supported.");
    return;
  }
  if (customSites.includes(parsed.pattern)) {
    customSiteInput.value = "";
    return;
  }

  // 直接在使用者手勢內請求該網域授權（不可先 await）
  let granted = false;
  try {
    granted = await browser.permissions.request({ origins: [parsed.pattern] });
  } catch (_) {
    granted = false;
  }
  if (!granted) {
    setSiteStatus(t("permissionDeniedError") || "Permission was not granted.");
    return;
  }

  customSites = [...customSites, parsed.pattern];
  customSiteInput.value = "";
  renderCustomSites();
  await browser.storage.local.set({ customSites });
  await browser.runtime.sendMessage({ type: "syncCustomSites" }).catch(() => {});
  await injectIntoActiveTab();
});

async function init() {
  const stored = await browser.storage.local.get(["shortcuts", "customSites"]);
  settings = S.normalizeSettings(stored);
  customSites = Array.isArray(stored.customSites) ? stored.customSites.filter((p) => typeof p === "string" && p) : [];
  renderShortcuts();
  renderCustomSites();

  // 同步當前分頁實際速度
  try {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      const res = await browser.tabs.sendMessage(tab.id, { type: "getSpeed" });
      if (res && typeof res.speed === "number") {
        speed = res.speed;
      }
    }
  } catch (_) {}
  renderSpeed();
}

init();
