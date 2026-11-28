(function (global) {
  "use strict";

  async function checkHealth() {
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (!res.ok) return { ok: false, engineReady: false };
      return await res.json();
    } catch (_) {
      return { ok: false, engineReady: false };
    }
  }

  async function sendCommand(cmd, args = []) {
    const res = await fetch("/api", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cmd, args })
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  }

  async function loadSampleSnapshot() {
    let res = await fetch("/data/sample_state.json", { cache: "no-store" });
    if (!res.ok) {
      res = await fetch("../data/sample_state.json", { cache: "no-store" });
    }
    if (!res.ok) {
      throw new Error("Gagal memuat data/sample_state.json");
    }
    return await res.json();
  }

  global.ColonyAPI = {
    checkHealth,
    sendCommand,
    loadSampleSnapshot
  };
})(window);
