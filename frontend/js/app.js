(function () {
  "use strict";

  const BUILDING_TYPES = [
    { id: 0, code: "H", name: "Habitat", defaultCost: 30 },
    { id: 1, code: "F", name: "Farm", defaultCost: 40 },
    { id: 2, code: "W", name: "Water Extractor", defaultCost: 40 },
    { id: 3, code: "O", name: "Oxygen Generator", defaultCost: 45 },
    { id: 4, code: "P", name: "Power Generator", defaultCost: 50 },
    { id: 5, code: "R", name: "Research Lab", defaultCost: 60 },
    { id: 6, code: "M", name: "Medical Center", defaultCost: 55 },
    { id: 7, code: "C", name: "Recreation Center", defaultCost: 50 }
  ];

  const OCCUPATIONS = [
    { id: 0, key: "ENGINEER", label: "Engineer" },
    { id: 1, key: "SCIENTIST", label: "Scientist" },
    { id: 2, key: "FARMER", label: "Farmer" },
    { id: 3, key: "TECHNICIAN", label: "Technician" },
    { id: 4, key: "WORKER", label: "Worker" }
  ];

  const stateStore = {
    envelope: null,
    selectedTile: { x: 4, y: 4 },
    activeTab: "buildings",
    isPreview: false,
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

  function getBuildingCost(typeId) {
    const costs = stateStore.envelope && stateStore.envelope.buildingCosts;
    if (Array.isArray(costs) && costs[typeId] !== undefined) {
      return costs[typeId];
    }
    return BUILDING_TYPES[typeId] ? BUILDING_TYPES[typeId].defaultCost : 0;
  }

  function showNotification(title, desc, isSuccess) {
    const pill = el("event-pill");
    pill.textContent = isSuccess ? "OK" : "ALERT";
    pill.className = isSuccess
      ? "rounded bg-cyan-500/15 px-2 py-1 font-bold text-cyan-300"
      : "rounded bg-rose-500/20 px-2 py-1 font-bold text-rose-300";
    el("event-title").textContent = title;
    el("event-desc").textContent = desc;
  }

  async function runEngineCommand(cmd, args = []) {
    if (stateStore.isPreview) {
      showNotification(
        "Mode Preview (Read-Only)",
        "Kompilasi C binary dengan GCC lalu klik New Colony untuk mengaktifkan simulasi penuh.",
        false
      );
      return;
    }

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
        showNotification(response.ok ? "Command Executed" : "Action Blocked", response.message, response.ok);
      }
    } catch (err) {
      showNotification("Connection Error", err.message, false);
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
    el("hud-day").textContent = game.day;
    el("hud-alive").textContent = `${game.statistics.alivePopulation} / ${game.colonists.length}`;
    el("hud-buildings").textContent = `${game.buildings.length} / 50`;
    el("hud-score").textContent = game.statistics.score;

    const statusBadge = el("hud-status-badge");
    const statusMap = {
      STABLE: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40",
      WARNING: "bg-amber-500/20 text-amber-300 border border-amber-500/40",
      CRITICAL: "bg-rose-500/20 text-rose-300 border border-rose-500/40",
      GAME_OVER: "bg-rose-700/30 text-rose-200 border border-rose-500"
    };
    statusBadge.textContent = game.status;
    statusBadge.className = `rounded-full px-2.5 py-0.5 text-xs font-bold ${statusMap[game.status] || statusMap.STABLE}`;

    if (stateStore.isPreview) {
      el("hud-mode-badge").classList.remove("hidden");
    } else {
      el("hud-mode-badge").classList.add("hidden");
    }
  }

  function renderShortages(shortage) {
    const box = el("shortage-badges");
    box.innerHTML = "";
    if (!shortage) return;
    const flags = [
      { key: "food", label: "FOOD SHORTAGE" },
      { key: "water", label: "WATER SHORTAGE" },
      { key: "oxygen", label: "OXYGEN CRITICAL" },
      { key: "energy", label: "ENERGY SHORTAGE" }
    ];
    flags.forEach((f) => {
      if (shortage[f.key]) {
        const span = document.createElement("span");
        span.className = "rounded border border-rose-500/50 bg-rose-500/20 px-2 py-0.5 text-[11px] font-bold text-rose-200";
        span.textContent = f.label;
        box.appendChild(span);
      }
    });
  }

  function renderResources(game) {
    const r = game.resources;
    const flow = game.dailyFlow;
    const items = [
      { key: "food", label: "Food", color: "text-emerald-300", net: flow.production.food - flow.consumption.food },
      { key: "water", label: "Water", color: "text-sky-300", net: flow.production.water - flow.consumption.water },
      { key: "oxygen", label: "Oxygen", color: "text-cyan-300", net: flow.production.oxygen - flow.consumption.oxygen },
      { key: "energy", label: "Energy", color: "text-amber-300", net: flow.production.energy - flow.maintenance.energy },
      { key: "material", label: "Material", color: "text-orange-300", net: flow.production.material - flow.maintenance.material },
      { key: "researchPoints", label: "Research", color: "text-violet-300", net: flow.production.researchPoints }
    ];

    el("resource-panel").innerHTML = items.map((item) => {
      const sign = item.net >= 0 ? `+${item.net}` : `${item.net}`;
      const netColor = item.net >= 0 ? "text-emerald-400" : "text-rose-400";
      return `
        <div class="sci-panel rounded-xl px-3.5 py-3">
          <div class="flex items-center justify-between text-[11px] text-slate-400">
            <span class="uppercase tracking-wider">${item.label}</span>
            <span class="font-mono font-semibold ${netColor}">${sign}/day</span>
          </div>
          <div class="mt-1 font-mono text-2xl font-bold ${item.color}">${r[item.key]}</div>
        </div>
      `;
    }).join("");
  }

  function renderMap(game) {
    const mapEl = el("colony-map");
    el("map-explored-pill").textContent = `${game.statistics.exploredTiles}/100 explored`;
    mapEl.innerHTML = "";

    const buildingById = new Map();
    game.buildings.forEach((b) => buildingById.set(b.id, b));

    for (let y = 0; y < game.map.length; y++) {
      for (let x = 0; x < game.map[y].length; x++) {
        const tile = game.map[y][x];
        const btn = document.createElement("button");
        const isSelected = stateStore.selectedTile.x === x && stateStore.selectedTile.y === y;
        let classes = "map-tile flex flex-col items-center justify-center rounded-md border text-xs font-mono ";
        let label = "?";

        if (!tile.isExplored) {
          classes += "tile-fog border-slate-800 text-slate-500";
        } else if (tile.buildingId !== -1 && buildingById.has(tile.buildingId)) {
          const b = buildingById.get(tile.buildingId);
          const spec = BUILDING_TYPES.find((t) => t.id === getBuildingTypeIndex(b.type));
          label = spec ? spec.code : "B";
          classes += b.isActive && b.health > 0
            ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-200 font-bold"
            : "border-rose-500/60 bg-rose-500/15 text-rose-300 font-bold";
        } else {
          switch (tile.type) {
            case "WATER_SOURCE":
              label = "~";
              classes += "border-sky-500/30 bg-sky-950/50 text-sky-300";
              break;
            case "MINERAL_DEPOSIT":
              label = "*";
              classes += "border-amber-500/30 bg-amber-950/40 text-amber-300";
              break;
            case "ROCKY":
              label = "^";
              classes += "border-stone-700 bg-stone-900/70 text-stone-400";
              break;
            default:
              label = ".";
              classes += "border-slate-800 bg-slate-900/70 text-slate-400";
              break;
          }
        }

        if (isSelected) classes += " selected";
        btn.className = classes;
        btn.title = `(${x}, ${y}) ${tile.isExplored ? tile.type : "UNEXPLORED"}`;
        btn.textContent = label;
        btn.addEventListener("click", () => {
          stateStore.selectedTile = { x, y };
          renderMap(game);
          renderTileInspector(game);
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
        <div class="flex items-center justify-between gap-2">
          <div>
            <p class="font-bold text-white">Sector (${x}, ${y}) — Unexplored</p>
            <p class="text-slate-400">Harus bersebelahan dengan petak yang sudah terbuka.</p>
          </div>
          <button id="btn-tile-explore" class="rounded-lg bg-amber-500 px-3 py-2 font-bold text-slate-950 hover:bg-amber-400">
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
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="font-bold text-cyan-200">${escapeHtml(building.name)} (ID #${building.id}) di (${x}, ${y})</p>
            <p class="text-slate-400">Level ${building.level} &bull; HP ${building.health}% &bull; Prod ${building.production} &bull; Maint ${building.maintenance}</p>
          </div>
          <div class="flex gap-1.5">
            <button data-act="upgrade" class="rounded bg-cyan-500/20 px-2.5 py-1.5 font-semibold text-cyan-200 hover:bg-cyan-500/30">Upgrade (${25 * building.level}M)</button>
            <button data-act="repair" class="rounded bg-emerald-500/20 px-2.5 py-1.5 font-semibold text-emerald-200 hover:bg-emerald-500/30">Repair (15M)</button>
            <button data-act="toggle" class="rounded bg-slate-800 px-2.5 py-1.5 font-semibold text-slate-200 hover:bg-slate-700">${building.isActive ? "Turn OFF" : "Turn ON"}</button>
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
        <p class="font-bold text-stone-300">Sector (${x}, ${y}) — ROCKY</p>
        <p class="text-slate-400">Medan berbatu keras tidak dapat dibangun struktur.</p>
      `;
      return;
    }

    const options = BUILDING_TYPES.map((t) =>
      `<option value="${t.id}">${t.name} (${getBuildingCost(t.id)} Material)</option>`
    ).join("");

    box.innerHTML = `
      <p class="font-bold text-white">Sector (${x}, ${y}) — ${tile.type}</p>
      <div class="mt-2 flex flex-wrap gap-2">
        <select id="tile-build-select" class="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100">
          ${options}
        </select>
        <button id="btn-tile-build" class="rounded-lg bg-cyan-500 px-3 py-1.5 font-bold text-slate-950 hover:bg-cyan-400">
          Build Here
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
        <div class="rounded-xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-400">
          Belum ada bangunan berdiri. Pilih petak terbuka pada peta di sebelah kiri untuk membangun fasilitas pertama koloni!
        </div>
      `;
      return;
    }

    panel.innerHTML = `
      <div class="max-h-96 space-y-2 overflow-y-auto pr-1">
        ${game.buildings.map((b) => `
          <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-xs">
            <div>
              <div class="flex items-center gap-2">
                <span class="font-bold text-white">${escapeHtml(b.name)}</span>
                <span class="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">(${b.x},${b.y}) Lvl ${b.level}</span>
                <span class="rounded px-1.5 py-0.5 text-[10px] font-bold ${b.isActive && b.health > 0 ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"}">
                  ${b.isActive && b.health > 0 ? "ON" : "OFF"}
                </span>
              </div>
              <p class="mt-0.5 text-[11px] text-slate-400">HP: ${b.health}% | Prod: ${b.production} | Maint: ${b.maintenance}</p>
            </div>
            <div class="flex gap-1.5">
              <button data-bact="upgrade" data-bid="${b.id}" class="rounded bg-cyan-500/20 px-2.5 py-1 font-semibold text-cyan-200 hover:bg-cyan-500/30">Upgrade (${25 * b.level}M)</button>
              <button data-bact="repair" data-bid="${b.id}" class="rounded bg-emerald-500/20 px-2.5 py-1 font-semibold text-emerald-200 hover:bg-emerald-500/30">Repair</button>
              <button data-bact="toggle" data-bid="${b.id}" class="rounded bg-slate-800 px-2.5 py-1 font-semibold text-slate-200 hover:bg-slate-700">ON/OFF</button>
            </div>
          </div>
        `).join("")}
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
        <span class="text-slate-300">Menampilkan ${game.colonists.length} kolonis (${game.statistics.alivePopulation} hidup)</span>
        <button id="btn-sort-health" class="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 font-semibold text-cyan-200 hover:bg-cyan-500/20">
          Sort Kesehatan Kritis
        </button>
      </div>
      <div class="max-h-96 overflow-auto rounded-xl border border-slate-800">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-900/90 text-[11px] uppercase text-slate-400">
            <tr>
              <th class="px-3 py-2">Kolonis</th>
              <th class="px-3 py-2">Health</th>
              <th class="px-3 py-2">Morale</th>
              <th class="px-3 py-2">Prod</th>
              <th class="px-3 py-2">Occupation</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/80">
            ${game.colonists.map((c) => `
              <tr class="${c.isAlive ? "bg-slate-950/40" : "bg-rose-950/20 opacity-60"}">
                <td class="px-3 py-2 font-medium text-white">${escapeHtml(c.name)} <span class="text-[10px] text-slate-500">#${c.id}</span></td>
                <td class="px-3 py-2 font-mono ${c.health < 50 ? "text-rose-400" : "text-emerald-300"}">${c.health}%</td>
                <td class="px-3 py-2 font-mono text-sky-300">${c.morale}%</td>
                <td class="px-3 py-2 font-mono text-amber-300">${c.productivity}</td>
                <td class="px-3 py-2">
                  <select data-cid="${c.id}" ${c.isAlive ? "" : "disabled"} class="job-select rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200">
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
      <div class="flex items-center justify-between text-xs">
        <span class="text-slate-300">Research Points tersedia:</span>
        <span class="font-mono text-sm font-bold text-violet-300">${game.resources.researchPoints} RP</span>
      </div>
      <div class="grid gap-2.5 sm:grid-cols-2">
        ${game.technologies.map((t) => {
          const prereq = t.prerequisiteId !== -1 ? techById.get(t.prerequisiteId) : null;
          const prereqMet = !prereq || prereq.isUnlocked;
          const canUnlock = !t.isUnlocked && prereqMet && game.resources.researchPoints >= t.cost;
          const badge = t.isUnlocked
            ? `<span class="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">UNLOCKED</span>`
            : prereqMet
              ? `<span class="rounded bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-300">AVAILABLE</span>`
              : `<span class="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-400">LOCKED</span>`;

          return `
            <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
              <div class="flex items-center justify-between gap-2">
                <span class="font-bold text-white">${escapeHtml(t.name)}</span>
                ${badge}
              </div>
              <p class="mt-1 text-[11px] text-slate-400">
                Biaya: <span class="text-violet-300">${t.cost} RP</span> &bull;
                Syarat: ${prereq ? escapeHtml(prereq.name) : "None"}
              </p>
              ${t.isUnlocked ? "" : `
                <button data-tech="${t.id}" ${canUnlock ? "" : "disabled"} class="tech-btn mt-2.5 w-full rounded-lg px-3 py-1.5 font-semibold ${canUnlock ? "bg-violet-500 text-white hover:bg-violet-400" : "bg-slate-800 text-slate-500 cursor-not-allowed"}">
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
      <div class="rounded-xl border border-slate-800 bg-slate-900/70 p-4 text-xs">
        <h3 class="font-bold text-white">Expedition Launcher</h3>
        <p class="mt-1 text-slate-400">
          Kirim tim kolonis ke petak gelap (<code>?</code>) yang bersebelahan dengan wilayah terbuka untuk mencari
          deposit mineral, sumber air, atau data riset. Hati-hati terhadap medan berbatu (<code>^</code>).
        </p>
        <div class="mt-3 flex flex-wrap items-end gap-2">
          <label class="text-[11px] text-slate-300">
            X (0-9)
            <input id="exp-x" type="number" min="0" max="9" value="${x}" class="mt-1 block w-20 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-white">
          </label>
          <label class="text-[11px] text-slate-300">
            Y (0-9)
            <input id="exp-y" type="number" min="0" max="9" value="${y}" class="mt-1 block w-20 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-white">
          </label>
          <button id="btn-launch-exp" class="rounded-lg bg-amber-500 px-4 py-2 font-bold text-slate-950 hover:bg-amber-400">
            Launch Expedition
          </button>
        </div>
        <p class="mt-3 text-[11px] text-slate-400">
          Total Ekspedisi Selesai: <strong class="text-white">${game.statistics.totalExplorations}</strong> &bull;
          Wilayah Terbuka: <strong class="text-cyan-300">${game.statistics.exploredTiles} / 100</strong>
        </p>
      </div>
    `;

    el("btn-launch-exp").addEventListener("click", () => {
      runEngineCommand("explore", [el("exp-x").value, el("exp-y").value]);
    });
  }

  function renderStatisticsTab(game) {
    const s = game.statistics;
    const rows = [
      ["Days Survived", `${s.daysSurvived} Sol`],
      ["Alive Population", `${s.alivePopulation} / ${game.colonists.length}`],
      ["Total Deaths", `${s.totalDeaths}`],
      ["Active Buildings", `${s.activeBuildings} / ${s.totalBuildings}`],
      ["Map Explored", `${s.exploredTiles} / 100 tiles`],
      ["Total Expeditions", `${s.totalExplorations}`],
      ["Techs Unlocked", `${s.unlockedTechnologies} / ${game.technologies.length}`],
      ["Colony Score", `${s.score} pts`]
    ];

    el("tab-statistics").innerHTML = `
      <div class="grid gap-2.5 sm:grid-cols-2">
        ${rows.map(([label, val]) => `
          <div class="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-xs">
            <span class="text-slate-400">${label}</span>
            <span class="font-mono font-bold text-white">${val}</span>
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
        <div><span class="text-slate-400">Buildings Built:</span> <strong class="text-white">${s.totalBuildings}</strong></div>
        <div><span class="text-slate-400">Final Score:</span> <strong class="text-amber-300">${s.score}</strong></div>
      `;
      modal.classList.remove("hidden");
      modal.classList.add("flex");
    } else {
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    }
  }

  function setupTabs() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        stateStore.activeTab = target;

        document.querySelectorAll(".tab-btn").forEach((b) => {
          const active = b.getAttribute("data-tab") === target;
          b.className = active
            ? "tab-btn rounded-lg bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold text-cyan-200"
            : "tab-btn rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-white";
        });

        document.querySelectorAll(".tab-panel").forEach((p) => {
          p.classList.toggle("hidden", p.id !== `tab-${target}`);
        });
      });
    });
  }

  async function initUI() {
    setupTabs();

    const health = await window.ColonyAPI.checkHealth();
    stateStore.engineReady = Boolean(health.engineReady);
    const badge = el("menu-engine-badge");
    if (stateStore.engineReady) {
      badge.textContent = `C Engine Online (${health.binary})`;
      badge.className = "rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs text-emerald-300";
    } else {
      badge.textContent = "C Binary Not Compiled Yet";
      badge.className = "rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs text-amber-200";
      el("menu-notice").textContent = "Binary 'space_colony.exe' belum dikompilasi (GCC belum terpasang). Kamu tetap bisa mengklik 'Preview UI Snapshot' untuk melihat dashboard visualnya.";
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
