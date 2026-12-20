let registeredScript = null;
let syncing = false;
let pendingSync = false;

async function syncCustomScripts() {
  if (syncing) {
    pendingSync = true;
    return;
  }
  syncing = true;
  try {
    do {
      pendingSync = false;
      const stored = await browser.storage.local.get("customSites");
      const list = Array.isArray(stored.customSites) ? stored.customSites : [];
      const authorized = [];
      for (const pattern of list) {
        if (typeof pattern !== "string" || !pattern) continue;
        try {
          if (await browser.permissions.contains({ origins: [pattern] })) {
            authorized.push(pattern);
          }
        } catch (_) {}
      }

      if (registeredScript) {
        await registeredScript.unregister().catch(() => {});
        registeredScript = null;
      }

      if (authorized.length > 0 && browser.contentScripts && browser.contentScripts.register) {
        registeredScript = await browser.contentScripts.register({
          matches: authorized,
          js: [{ file: "settings.js" }, { file: "content.js" }],
          allFrames: true,
          runAt: "document_start"
        });
      }
    } while (pendingSync);
  } finally {
    syncing = false;
  }
}

browser.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === "syncCustomSites") {
    return syncCustomScripts();
  }
});

browser.permissions.onAdded.addListener(() => syncCustomScripts());
browser.permissions.onRemoved.addListener(() => syncCustomScripts());

syncCustomScripts();
