(function () {
  "use strict";

  const BUILDING_TYPES = [
    { id: 0, code: "H", name: "Habitat", defaultCost: 30, role: "Housing" },
    { id: 1, code: "F", name: "Farm", defaultCost: 40, role: "+Food" },
    { id: 2, code: "W", name: "Water Extractor", defaultCost: 40, role: "+Water" },
    { id: 3, code: "O", name: "Oxygen Generator", defaultCost: 45, role: "+Oxygen" },
    { id: 4, code: "P", name: "Power Generator", defaultCost: 50, role: "+Energy" },
    { id: 5, code: "R", name: "Research Lab", defaultCost: 60, role: "+Research" },
    { id: 6, code: "M", name: "Medical Center", defaultCost: 55, role: "+Health" },
    { id: 7, code: "C", name: "Recreation Center", defaultCost: 50, role: "+Morale" }
  ];

  const OCCUPATIONS = [
    { id: 0, key: "ENGINEER", label: "Engineer" },
    { id: 1, key: "SCIENTIST", label: "Scientist" },
    { id: 2, key: "FARMER", label: "Farmer" },
    { id: 3, key: "TECHNICIAN", label: "Technician" },
    { id: 4, key: "WORKER", label: "Worker" }
  ];

  const RESOURCE_ICONS = {
    food: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21c4.5-2.5 7-6.5 7-11.5C19 5.5 16 3 12 3S5 5.5 5 9.5C5 14.5 7.5 18.5 12 21Z"/><path d="M12 7v10"/></svg>',
    water: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3s6 7.2 6 11.5a6 6 0 1 1-12 0C6 10.2 12 3 12 3Z"/></svg>',
    oxygen: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M9 12h6M12 9v6"/></svg>',
    energy: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>',
    material: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/></svg>',
    researchPoints: '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 3h6M10 3v5l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/></svg>'
  };

  const stateStore = {
    envelope: null,
    prevValues: {},
    selectedTile: { x: 4, y: 4 },
    activeTab: "buildings",
    isPreview: false,
    isBusy: false,
    engineReady: false
  };

  function el(id) {
    return document.getElementById(id);
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function animateNumericValue(element, key, targetVal) {
    const startVal = Number.isFinite(stateStore.prevValues[key]) ? stateStore.prevValues[key] : targetVal;
    stateStore.prevValues[key] = targetVal;

    if (prefersReducedMotion() || startVal === targetVal) {
      element.textContent = String(targetVal);
      return;
    }

    const duration = 380;
    const startTime = performance.now();
    function step(now) {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      element.textContent = String(Math.round(startVal + (targetVal - startVal) * eased));
      if (p < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  function initOrbitalCanvas() {
    const canvas = el("orbital-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const stars = Array.from({ length: 64 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.4,
      a: 0.15 + Math.random() * 0.45,
      vx: (Math.random() - 0.5) * 0.00004,
      vy: 0.00003 + Math.random() * 0.00005
    }));

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawFrame(animate) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (const s of stars) {
        if (animate) {
          s.x = (s.x + s.vx + 1) % 1;
          s.y = (s.y + s.vy + 1) % 1;
        }
        ctx.fillStyle = `rgba(148, 197, 255, ${s.a})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    resize();
    window.addEventListener("resize", () => {
      resize();
      if (prefersReducedMotion()) drawFrame(false);
    });

    if (prefersReducedMotion()) {
      drawFrame(false);
      return;
    }

    let rafId = null;
    function tick() {
      if (!document.hidden) {
        drawFrame(true);
      }
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(tick);
      }
    });
  }

  function getBuildingCost(typeId) {
    const costs = stateStore.envelope && stateStore.envelope.buildingCosts;
    if (Array.isArray(costs) && costs[typeId] !== undefined) {
      return costs[typeId];
    }
    return BUILDING_TYPES[typeId] ? BUILDING_TYPES[typeId].defaultCost : 0;
  }

  function showNotification(title, desc, isSuccess) {
    const pill = el("event-pill");
    pill.textContent = isSuccess ? "TELEMETRY" : "ALERT";
    pill.className = isSuccess
      ? "shrink-0 rounded bg-sky-500/15 px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-sky-300"
      : "shrink-0 rounded bg-rose-500/20 px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-rose-300";
    el("event-title").textContent = title;
    el("event-desc").textContent = desc;
  }

  async function runEngineCommand(cmd, args = []) {
    if (stateStore.isBusy) return;
    if (stateStore.isPreview) {
      showNotification(
        "Mode Preview (Read-Only)",
        "Klik Initialize New Colony untuk bermain langsung dengan engine C11.",
        false
      );
      return;
    }

    stateStore.isBusy = true;
    const nextBtn = el("btn-next-day");
    if (nextBtn) nextBtn.disabled = true;

    try {
      const response = await window.ColonyAPI.sendCommand(cmd, args);
      if (response.engineMissing) {
        el("menu-notice").textContent = response.message;
        el("menu-notice").classList.remove("hidden");
        showNotification("Engine C Belum Dikompilasi", response.message, false);
        return;
      }

      if (response.state) {
        stateStore.envelope = response;
        el("main-menu").classList.add("hidden");
        el("dashboard-shell").classList.remove("hidden");
        renderAll();
      }

      if (response.event && response.event.title) {
        showNotification(`EVENT: ${response.event.title}`, response.event.description, response.ok);
      } else if (response.message) {
        showNotification(response.ok ? "Command Confirmed" : "Action Blocked", response.message, response.ok);
      }
    } catch (err) {
      showNotification("Connection Error", err.message, false);
    } finally {
      stateStore.isBusy = false;
      if (nextBtn) nextBtn.disabled = false;
    }
  }

  function renderAll() {
    const env = stateStore.envelope;
    if (!env || !env.state) return;
    const game = env.state;

    renderHeader(game);
    renderShortages(env.shortage);
    renderResources(game);
    renderMap(game);
    renderTileInspector(game);
    renderBuildingsTab(game);
    renderPopulationTab(game);
    renderResearchTab(game);
    renderExplorationTab(game);
    renderStatisticsTab(game);
    renderGameOverModal(game);
  }

  function renderHeader(game) {
    animateNumericValue(el("hud-day"), "day", game.day);
    el("hud-alive").textContent = `${game.statistics.alivePopulation} / ${game.colonists.length}`;
    el("hud-buildings").textContent = `${game.buildings.length} / 50`;
    animateNumericValue(el("hud-score"), "score", game.statistics.score);

    const statusBadge = el("hud-status-badge");
    const statusMap = {
      STABLE: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40",
      WARNING: "bg-amber-500/15 text-amber-300 border border-amber-500/40",
      CRITICAL: "bg-rose-500/20 text-rose-300 border border-rose-500/50",
      GAME_OVER: "bg-rose-700/35 text-rose-200 border border-rose-500"
    };
    statusBadge.textContent = game.status;
    statusBadge.className = `rounded-md px-2.5 py-0.5 text-[11px] font-bold tracking-wider ${statusMap[game.status] || statusMap.STABLE}`;

    el("hud-mode-badge").classList.toggle("hidden", !stateStore.isPreview);
  }

  function renderShortages(shortage) {
    const box = el("shortage-badges");
    box.innerHTML = "";
    if (!shortage) return;
    const flags = [
      { key: "food", label: "FOOD DEFICIT" },
      { key: "water", label: "WATER DEFICIT" },
      { key: "oxygen", label: "OXYGEN CRITICAL" },
      { key: "energy", label: "POWER DEFICIT" }
    ];
    flags.forEach((f) => {
      if (shortage[f.key]) {
        const span = document.createElement("span");
        span.className = "rounded border border-rose-500/50 bg-rose-500/20 px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-rose-200";
        span.textContent = f.label;
        box.appendChild(span);
      }
    });
  }

  function renderResources(game) {
    const r = game.resources;
    const flow = game.dailyFlow;
    const items = [
      { key: "food", label: "Food", color: "text-emerald-300", bar: "bg-emerald-400", cap: 300, net: flow.production.food - flow.consumption.food },
      { key: "water", label: "Water", color: "text-sky-300", bar: "bg-sky-400", cap: 300, net: flow.production.water - flow.consumption.water },
      { key: "oxygen", label: "Oxygen", color: "text-cyan-300", bar: "bg-cyan-400", cap: 300, net: flow.production.oxygen - flow.consumption.oxygen },
      { key: "energy", label: "Energy", color: "text-amber-300", bar: "bg-amber-400", cap: 250, net: flow.production.energy - flow.maintenance.energy },
      { key: "material", label: "Material", color: "text-orange-300", bar: "bg-orange-400", cap: 350, net: flow.production.material - flow.maintenance.material },
      { key: "researchPoints", label: "Research", color: "text-violet-300", bar: "bg-violet-400", cap: 150, net: flow.production.researchPoints }
    ];

    const panel = el("resource-panel");
    panel.innerHTML = items.map((item) => {
      const sign = item.net >= 0 ? `+${item.net}` : `${item.net}`;
      const netColor = item.net >= 0 ? "text-emerald-400" : "text-rose-400";
      const pct = Math.min(100, Math.max(4, Math.round((r[item.key] / item.cap) * 100)));
      return `
        <article class="hud-panel rounded-xl px-3.5 py-3">
          <div class="flex items-center justify-between text-[11px] text-slate-400">
            <span class="flex items-center gap-1.5 font-semibold uppercase tracking-wider ${item.color}">
              ${RESOURCE_ICONS[item.key]}
              <span class="text-slate-300">${item.label}</span>
            </span>
            <span class="font-mono-tabular font-semibold ${netColor}">${sign}/sol</span>
          </div>
          <div class="mt-1.5 flex items-baseline justify-between">
            <span data-res-num="${item.key}" class="font-mono-tabular text-2xl font-bold ${item.color}">${r[item.key]}</span>
          </div>
          <div class="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-800/90">
            <div class="h-full ${item.bar} transition-all duration-300" style="width:${pct}%"></div>
          </div>
        </article>
      `;
    }).join("");

    items.forEach((item) => {
      const node = panel.querySelector(`[data-res-num="${item.key}"]`);
      if (node) animateNumericValue(node, `res_${item.key}`, r[item.key]);
    });
  }

  function renderMapRulers() {
    const colRuler = el("map-col-rulers");
    const rowRuler = el("map-row-rulers");
    if (colRuler && colRuler.childElementCount === 0) {
      colRuler.innerHTML = Array.from({ length: 10 }, (_, i) => `<span>${i}</span>`).join("");
    }
    if (rowRuler && rowRuler.childElementCount === 0) {
      rowRuler.innerHTML = Array.from({ length: 10 }, (_, i) => `<span>${i}</span>`).join("");
    }
  }

  function renderMap(game) {
    renderMapRulers();
    const mapEl = el("colony-map");
    el("map-explored-pill").textContent = `${game.statistics.exploredTiles} / 100`;
    mapEl.innerHTML = "";

    const buildingById = new Map();
    game.buildings.forEach((b) => buildingById.set(b.id, b));

    for (let y = 0; y < game.map.length; y++) {
      for (let x = 0; x < game.map[y].length; x++) {
        const tile = game.map[y][x];
        const btn = document.createElement("button");
        const isSelected = stateStore.selectedTile.x === x && stateStore.selectedTile.y === y;
        let classes = "map-tile flex items-center justify-center rounded border text-xs font-mono-tabular ";
        let label = "?";

        if (!tile.isExplored) {
          classes += "tile-fog border-slate-800/90 text-slate-500";
        } else if (tile.buildingId !== -1 && buildingById.has(tile.buildingId)) {
          const b = buildingById.get(tile.buildingId);
          const spec = BUILDING_TYPES.find((t) => t.id === getBuildingTypeIndex(b.type));
          label = spec ? spec.code : "B";
          classes += b.isActive && b.health > 0
            ? "border-sky-400/70 bg-sky-500/20 text-sky-200 font-bold"
            : "border-rose-500/70 bg-rose-500/20 text-rose-300 font-bold";
        } else {
          switch (tile.type) {
            case "WATER_SOURCE":
              label = "~";
              classes += "border-sky-500/35 bg-sky-950/60 text-sky-300";
              break;
            case "MINERAL_DEPOSIT":
              label = "*";
              classes += "border-amber-500/35 bg-amber-950/45 text-amber-300";
              break;
            case "ROCKY":
              label = "^";
              classes += "border-stone-700 bg-stone-900/80 text-stone-400";
              break;
            default:
              label = ".";
              classes += "border-slate-800 bg-slate-900/75 text-slate-400";
              break;
          }
        }

        if (isSelected) classes += " selected";
        btn.className = classes;
        btn.setAttribute("aria-label", `Sector ${x}, ${y}: ${tile.isExplored ? tile.type : "Unexplored"}`);
        btn.title = `(${x}, ${y}) ${tile.isExplored ? tile.type : "UNEXPLORED"}`;
        btn.textContent = label;
        btn.addEventListener("click", () => {
          stateStore.selectedTile = { x, y };
          renderMap(game);
          renderTileInspector(game);
          if (stateStore.activeTab === "exploration") renderExplorationTab(game);
        });
        mapEl.appendChild(btn);
      }
    }
  }

  function getBuildingTypeIndex(typeName) {
    const map = {
      HABITAT: 0,
      FARM: 1,
      WATER_EXTRACTOR: 2,
      OXYGEN_GENERATOR: 3,
      POWER_GENERATOR: 4,
      RESEARCH_LAB: 5,
      MEDICAL_CENTER: 6,
      RECREATION_CENTER: 7
    };
    return map[typeName] ?? 0;
  }

  function renderTileInspector(game) {
    const { x, y } = stateStore.selectedTile;
    const tile = game.map[y] && game.map[y][x];
    const box = el("tile-inspector");
    if (!tile) return;

    if (!tile.isExplored) {
      box.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="font-mono-tabular font-bold text-white">SECTOR (${x}, ${y}) &mdash; UNEXPLORED</p>
            <p class="mt-0.5 text-slate-400">Harus bersebelahan dengan petak yang sudah terbuka.</p>
          </div>
          <button id="btn-tile-explore" class="cta-sweep min-h-[36px] rounded-lg bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-slate-950">
            Explore (${x}, ${y})
          </button>
        </div>
      `;
      el("btn-tile-explore").addEventListener("click", () => runEngineCommand("explore", [x, y]));
      return;
    }

    const building = tile.buildingId !== -1
      ? game.buildings.find((b) => b.id === tile.buildingId)
      : null;

    if (building) {
      box.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p class="font-bold text-sky-200">${escapeHtml(building.name)} <span class="font-mono-tabular text-slate-400">#${building.id} (${x}, ${y})</span></p>
            <p class="font-mono-tabular mt-0.5 text-[11px] text-slate-400">
              LVL ${building.level} &bull; HP ${building.health}% &bull; PROD ${building.production} &bull; MAINT ${building.maintenance}
            </p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button data-act="upgrade" class="min-h-[32px] rounded-md border border-sky-400/30 bg-sky-500/15 px-2.5 py-1 font-semibold text-sky-200 hover:bg-sky-500/25">Upgrade (${25 * building.level}M)</button>
            <button data-act="repair" class="min-h-[32px] rounded-md border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-200 hover:bg-emerald-500/25">Repair (15M)</button>
            <button data-act="toggle" class="min-h-[32px] rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-semibold text-slate-200 hover:border-slate-500">${building.isActive ? "Turn OFF" : "Turn ON"}</button>
          </div>
        </div>
      `;
      box.querySelector('[data-act="upgrade"]').addEventListener("click", () => runEngineCommand("upgrade", [building.id]));
      box.querySelector('[data-act="repair"]').addEventListener("click", () => runEngineCommand("repair", [building.id]));
      box.querySelector('[data-act="toggle"]').addEventListener("click", () => runEngineCommand("toggle", [building.id]));
      return;
    }

    if (tile.type === "ROCKY") {
      box.innerHTML = `
        <p class="font-mono-tabular font-bold text-stone-300">SECTOR (${x}, ${y}) &mdash; ROCKY TERRAIN</p>
        <p class="mt-0.5 text-slate-400">Permukaan berbatu padat; konstruksi gedung tidak diizinkan.</p>
      `;
      return;
    }

    const options = BUILDING_TYPES.map((t) =>
      `<option value="${t.id}">${t.name} [${t.role}] &mdash; ${getBuildingCost(t.id)} Material</option>`
    ).join("");

    box.innerHTML = `
      <div class="flex items-center justify-between">
        <p class="font-mono-tabular font-bold text-white">SECTOR (${x}, ${y}) &mdash; ${tile.type}</p>
        <span class="text-[11px] text-emerald-400">Clear for Construction</span>
      </div>
      <div class="mt-2.5 flex flex-wrap gap-2">
        <select id="tile-build-select" aria-label="Pilih tipe bangunan" class="min-h-[38px] flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100">
          ${options}
        </select>
        <button id="btn-tile-build" class="cta-sweep min-h-[38px] rounded-lg bg-sky-400 px-4 py-1.5 text-xs font-bold text-slate-950">
          Construct
        </button>
      </div>
    `;
    el("btn-tile-build").addEventListener("click", () => {
      const typeId = el("tile-build-select").value;
      runEngineCommand("build", [typeId, x, y]);
    });
  }

  function renderBuildingsTab(game) {
    const panel = el("tab-buildings");
    if (game.buildings.length === 0) {
      panel.innerHTML = `
        <div class="rounded-xl border border-dashed border-slate-700/80 bg-slate-950/40 p-8 text-center text-xs text-slate-400">
          <p class="font-semibold text-slate-200">Belum ada struktur aktif di NOVA-7</p>
          <p class="mt-1">Pilih petak terbuka pada peta 10&times;10 di sebelah kiri untuk mendirikan Power Generator, Farm, atau Habitat.</p>
        </div>
      `;
      return;
    }

    panel.innerHTML = `
      <div class="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
        ${game.buildings.map((b) => {
          const online = b.isActive && b.health > 0;
          const hpColor = b.health > 60 ? "bg-emerald-400" : b.health > 30 ? "bg-amber-400" : "bg-rose-400";
          return `
            <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/75 px-3.5 py-3 text-xs">
              <div class="min-w-[200px] flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-bold text-white">${escapeHtml(b.name)}</span>
                  <span class="font-mono-tabular rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">(${b.x},${b.y}) L${b.level}</span>
                  <span class="rounded px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold ${online ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/20 text-rose-300"}">
                    ${online ? "ONLINE" : "OFFLINE"}
                  </span>
                </div>
                <div class="mt-2 flex items-center gap-3">
                  <div class="h-1.5 w-24 overflow-hidden rounded-full bg-slate-800">
                    <div class="h-full ${hpColor}" style="width:${b.health}%"></div>
                  </div>
                  <span class="font-mono-tabular text-[11px] text-slate-400">HP ${b.health}% &bull; Prod ${b.production} &bull; Maint ${b.maintenance}</span>
                </div>
              </div>
              <div class="flex flex-wrap gap-1.5">
                <button data-bact="upgrade" data-bid="${b.id}" class="min-h-[32px] rounded-md border border-sky-400/30 bg-sky-500/15 px-2.5 py-1 font-semibold text-sky-200 hover:bg-sky-500/25">Upgrade (${25 * b.level}M)</button>
                <button data-bact="repair" data-bid="${b.id}" class="min-h-[32px] rounded-md border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-200 hover:bg-emerald-500/25">Repair</button>
                <button data-bact="toggle" data-bid="${b.id}" class="min-h-[32px] rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-semibold text-slate-200 hover:border-slate-500">ON/OFF</button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    panel.querySelectorAll("[data-bact]").forEach((btn) => {
      btn.addEventListener("click", () => {
        runEngineCommand(btn.getAttribute("data-bact"), [btn.getAttribute("data-bid")]);
      });
    });
  }

  function renderPopulationTab(game) {
    const panel = el("tab-population");
    panel.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span class="text-slate-300">Manifest awak: <strong class="font-mono-tabular text-white">${game.statistics.alivePopulation}</strong> hidup dari ${game.colonists.length}</span>
        <button id="btn-sort-health" class="min-h-[34px] rounded-lg border border-sky-400/35 bg-sky-500/10 px-3 py-1.5 font-semibold text-sky-200 hover:bg-sky-500/20">
          Sort Kesehatan Kritis
        </button>
      </div>
      <div class="max-h-[400px] overflow-auto rounded-xl border border-slate-800">
        <table class="w-full text-left text-xs">
          <thead class="sticky top-0 bg-slate-900/95 text-[11px] uppercase tracking-wider text-slate-400">
            <tr>
              <th class="px-3 py-2.5">Colonist</th>
              <th class="px-3 py-2.5">Health</th>
              <th class="px-3 py-2.5">Morale</th>
              <th class="px-3 py-2.5">Prod</th>
              <th class="px-3 py-2.5">Role Assignment</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/80">
            ${game.colonists.map((c) => `
              <tr class="${c.isAlive ? "bg-slate-950/45" : "bg-rose-950/20 opacity-60"}">
                <td class="px-3 py-2 font-medium text-white">
                  ${escapeHtml(c.name)} <span class="font-mono-tabular text-[10px] text-slate-500">#${c.id}</span>
                </td>
                <td class="px-3 py-2">
                  <div class="flex items-center gap-2">
                    <div class="h-1.5 w-12 overflow-hidden rounded-full bg-slate-800">
                      <div class="h-full ${c.health < 50 ? "bg-rose-400" : "bg-emerald-400"}" style="width:${c.health}%"></div>
                    </div>
                    <span class="font-mono-tabular ${c.health < 50 ? "text-rose-400" : "text-emerald-300"}">${c.health}%</span>
                  </div>
                </td>
                <td class="px-3 py-2 font-mono-tabular text-sky-300">${c.morale}%</td>
                <td class="px-3 py-2 font-mono-tabular text-amber-300">${c.productivity}</td>
                <td class="px-3 py-2">
                  <select data-cid="${c.id}" aria-label="Pekerjaan ${escapeHtml(c.name)}" ${c.isAlive ? "" : "disabled"} class="job-select min-h-[30px] rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200">
                    ${OCCUPATIONS.map((o) => `<option value="${o.id}" ${o.key === c.occupation ? "selected" : ""}>${o.label}</option>`).join("")}
                  </select>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    el("btn-sort-health").addEventListener("click", () => runEngineCommand("sort-health"));
    panel.querySelectorAll(".job-select").forEach((sel) => {
      sel.addEventListener("change", () => {
        runEngineCommand("assign-job", [sel.getAttribute("data-cid"), sel.value]);
      });
    });
  }

  function renderResearchTab(game) {
    const panel = el("tab-research");
    const techById = new Map();
    game.technologies.forEach((t) => techById.set(t.id, t));

    panel.innerHTML = `
      <div class="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-2.5 text-xs">
        <span class="text-slate-300">Available Research Points</span>
        <span class="font-mono-tabular text-sm font-bold text-violet-300">${game.resources.researchPoints} RP</span>
      </div>
      <div class="grid gap-3 sm:grid-cols-2">
        ${game.technologies.map((t) => {
          const prereq = t.prerequisiteId !== -1 ? techById.get(t.prerequisiteId) : null;
          const prereqMet = !prereq || prereq.isUnlocked;
          const canUnlock = !t.isUnlocked && prereqMet && game.resources.researchPoints >= t.cost;
          const badge = t.isUnlocked
            ? `<span class="rounded bg-emerald-500/15 px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-emerald-300">UNLOCKED</span>`
            : prereqMet
              ? `<span class="rounded bg-sky-500/15 px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-sky-300">AVAILABLE</span>`
              : `<span class="rounded bg-slate-800 px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-slate-400">LOCKED</span>`;

          return `
            <div class="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/75 p-3.5 text-xs">
              <div>
                <div class="flex items-center justify-between gap-2">
                  <span class="font-bold text-white">${escapeHtml(t.name)}</span>
                  ${badge}
                </div>
                <p class="mt-1.5 text-[11px] text-slate-400">
                  Cost: <strong class="font-mono-tabular text-violet-300">${t.cost} RP</strong> &bull;
                  Prereq: ${prereq ? escapeHtml(prereq.name) : "None"}
                </p>
              </div>
              ${t.isUnlocked ? "" : `
                <button data-tech="${t.id}" ${canUnlock ? "" : "disabled"} class="tech-btn mt-3 min-h-[34px] w-full rounded-lg px-3 py-1.5 font-semibold transition ${canUnlock ? "cta-sweep bg-violet-500 text-white hover:bg-violet-400" : "cursor-not-allowed bg-slate-800 text-slate-500"}">
                  Unlock Technology
                </button>
              `}
            </div>
          `;
        }).join("")}
      </div>
    `;

    panel.querySelectorAll(".tech-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        runEngineCommand("unlock-tech", [btn.getAttribute("data-tech")]);
      });
    });
  }

  function renderExplorationTab(game) {
    const panel = el("tab-exploration");
    const { x, y } = stateStore.selectedTile;
    panel.innerHTML = `
      <div class="rounded-xl border border-slate-800 bg-slate-900/75 p-4 text-xs">
        <h3 class="font-display text-sm font-bold text-white">SURFACE EXPEDITION DISPATCH</h3>
        <p class="mt-1.5 leading-relaxed text-slate-400">
          Kirim tim kolonis ke petak belum terbuka (<code>?</code>) yang bersebelahan dengan sektor terbuka.
          Deposit mineral dan sumber air memberi bonus suplai; medan berbatu (<code>^</code>) memiliki risiko cedera.
        </p>
        <div class="mt-4 flex flex-wrap items-end gap-3">
          <label class="text-[11px] text-slate-300">
            Target X (0&ndash;9)
            <input id="exp-x" type="number" min="0" max="9" value="${x}" class="font-mono-tabular mt-1 block min-h-[38px] w-24 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white">
          </label>
          <label class="text-[11px] text-slate-300">
            Target Y (0&ndash;9)
            <input id="exp-y" type="number" min="0" max="9" value="${y}" class="font-mono-tabular mt-1 block min-h-[38px] w-24 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-white">
          </label>
          <button id="btn-launch-exp" class="cta-sweep min-h-[38px] rounded-lg bg-amber-400 px-5 py-2 font-bold text-slate-950">
            Launch Expedition
          </button>
        </div>
        <div class="mt-4 flex flex-wrap gap-5 border-t border-slate-800 pt-3 text-[11px] text-slate-400">
          <span>Expeditions Sent: <strong class="font-mono-tabular text-white">${game.statistics.totalExplorations}</strong></span>
          <span>Sectors Mapped: <strong class="font-mono-tabular text-sky-300">${game.statistics.exploredTiles} / 100</strong></span>
        </div>
      </div>
    `;

    el("btn-launch-exp").addEventListener("click", () => {
      runEngineCommand("explore", [el("exp-x").value, el("exp-y").value]);
    });
  }

  function renderStatisticsTab(game) {
    const s = game.statistics;
    const rows = [
      ["Days Survived", `${s.daysSurvived} Sol`, "text-white"],
      ["Alive Population", `${s.alivePopulation} / ${game.colonists.length}`, "text-emerald-300"],
      ["Total Deaths", `${s.totalDeaths}`, s.totalDeaths > 0 ? "text-rose-300" : "text-slate-200"],
      ["Active Structures", `${s.activeBuildings} / ${s.totalBuildings}`, "text-sky-300"],
      ["Surface Explored", `${s.exploredTiles} / 100 tiles`, "text-cyan-300"],
      ["Expeditions Sent", `${s.totalExplorations}`, "text-amber-300"],
      ["Techs Unlocked", `${s.unlockedTechnologies} / ${game.technologies.length}`, "text-violet-300"],
      ["Colony Score", `${s.score} pts`, "text-amber-300"]
    ];

    el("tab-statistics").innerHTML = `
      <div class="grid gap-2.5 sm:grid-cols-2">
        ${rows.map(([label, val, tone]) => `
          <div class="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-3 text-xs">
            <span class="text-slate-400">${label}</span>
            <span class="font-mono-tabular text-sm font-bold ${tone}">${val}</span>
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderGameOverModal(game) {
    const modal = el("gameover-modal");
    if (game.status === "GAME_OVER" || !game.isRunning) {
      const s = game.statistics;
      el("gameover-summary").innerHTML = `
        <div><span class="text-slate-400">Days Survived:</span> <strong class="text-white">${s.daysSurvived}</strong></div>
        <div><span class="text-slate-400">Total Deaths:</span> <strong class="text-rose-300">${s.totalDeaths}</strong></div>
        <div><span class="text-slate-400">Structures Built:</span> <strong class="text-white">${s.totalBuildings}</strong></div>
        <div><span class="text-slate-400">Final Score:</span> <strong class="text-amber-300">${s.score}</strong></div>
      `;
      modal.classList.remove("hidden");
      modal.classList.add("flex");
    } else {
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    }
  }

  function switchTab(target) {
    stateStore.activeTab = target;
    document.querySelectorAll(".tab-btn").forEach((b) => {
      const active = b.getAttribute("data-tab") === target;
      b.className = active
        ? "tab-btn min-h-[36px] rounded-lg bg-sky-400/15 px-3 py-1.5 text-xs font-semibold text-sky-200 border border-sky-400/35"
        : "tab-btn min-h-[36px] rounded-lg bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-400 border border-transparent hover:text-white";
    });

    document.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("hidden", p.id !== `tab-${target}`);
    });
  }

  function setupKeyboardShortcuts() {
    const tabOrder = ["buildings", "population", "research", "exploration", "statistics"];
    document.addEventListener("keydown", (e) => {
      const tag = e.target && e.target.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (!stateStore.envelope || !stateStore.envelope.state) return;

      if (e.key === "Escape") {
        el("gameover-modal").classList.add("hidden");
        el("gameover-modal").classList.remove("flex");
        return;
      }

      if (["1", "2", "3", "4", "5"].includes(e.key)) {
        switchTab(tabOrder[Number(e.key) - 1]);
        return;
      }

      if (e.key === "n" || e.key === "N") {
        runEngineCommand("next-day");
        return;
      }

      const moves = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0]
      };
      if (moves[e.key]) {
        e.preventDefault();
        const [dx, dy] = moves[e.key];
        const nx = Math.max(0, Math.min(9, stateStore.selectedTile.x + dx));
        const ny = Math.max(0, Math.min(9, stateStore.selectedTile.y + dy));
        stateStore.selectedTile = { x: nx, y: ny };
        renderMap(stateStore.envelope.state);
        renderTileInspector(stateStore.envelope.state);
        if (stateStore.activeTab === "exploration") renderExplorationTab(stateStore.envelope.state);
      }
    });
  }

  async function initUI() {
    initOrbitalCanvas();
    setupKeyboardShortcuts();

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
    });

    const health = await window.ColonyAPI.checkHealth();
    stateStore.engineReady = Boolean(health.engineReady);
    const badge = el("menu-engine-badge");
    if (stateStore.engineReady) {
      badge.textContent = `C Engine Online (${health.binary})`;
      badge.className = "font-mono-tabular rounded-md border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-[11px] text-emerald-300";
    } else {
      badge.textContent = "C Binary Not Compiled";
      badge.className = "font-mono-tabular rounded-md border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-[11px] text-amber-200";
      el("menu-notice").textContent = "Binary 'space_colony.exe' belum dikompilasi. Gunakan 'Preview UI Snapshot' untuk melihat dashboard visualnya.";
      el("menu-notice").classList.remove("hidden");
    }

    el("btn-new-game").addEventListener("click", () => {
      stateStore.isPreview = false;
      runEngineCommand("new");
    });

    el("btn-load-game").addEventListener("click", () => {
      stateStore.isPreview = false;
      runEngineCommand("load");
    });

    el("btn-preview-sample").addEventListener("click", async () => {
      try {
        const sample = await window.ColonyAPI.loadSampleSnapshot();
        stateStore.isPreview = true;
        stateStore.envelope = sample;
        el("main-menu").classList.add("hidden");
        el("dashboard-shell").classList.remove("hidden");
        renderAll();
        showNotification(sample.event.title, sample.message, true);
      } catch (err) {
        el("menu-notice").textContent = err.message;
        el("menu-notice").classList.remove("hidden");
      }
    });

    el("btn-next-day").addEventListener("click", () => runEngineCommand("next-day"));
    el("btn-save-game").addEventListener("click", () => runEngineCommand("save"));
    el("btn-open-menu").addEventListener("click", () => {
      el("dashboard-shell").classList.add("hidden");
      el("main-menu").classList.remove("hidden");
    });
    el("btn-gameover-new").addEventListener("click", () => {
      stateStore.isPreview = false;
      runEngineCommand("new");
    });
    el("btn-gameover-menu").addEventListener("click", () => {
      el("gameover-modal").classList.add("hidden");
      el("gameover-modal").classList.remove("flex");
      el("dashboard-shell").classList.add("hidden");
      el("main-menu").classList.remove("hidden");
    });
  }

  document.addEventListener("DOMContentLoaded", initUI);
})();
