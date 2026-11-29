(function () {
  "use strict";

  const BUILDING_TYPES = [
    { id: 0, key: "HABITAT", name: "Habitat", defaultCost: 30, role: "Housing", asset: "assets/bldg_habitat.jpg" },
    { id: 1, key: "FARM", name: "Farm", defaultCost: 40, role: "+Food", asset: "assets/bldg_farm.jpg" },
    { id: 2, key: "WATER_EXTRACTOR", name: "Water Extractor", defaultCost: 40, role: "+Water", asset: "assets/bldg_water_extractor.jpg" },
    { id: 3, key: "OXYGEN_GENERATOR", name: "Oxygen Generator", defaultCost: 45, role: "+Oxygen", asset: "assets/bldg_oxygen_generator.jpg" },
    { id: 4, key: "POWER_GENERATOR", name: "Power Generator", defaultCost: 50, role: "+Energy", asset: "assets/bldg_power_generator.jpg" },
    { id: 5, key: "RESEARCH_LAB", name: "Research Lab", defaultCost: 60, role: "+Research", asset: "assets/bldg_research_lab.jpg" },
    { id: 6, key: "MEDICAL_CENTER", name: "Medical Center", defaultCost: 55, role: "+Health", asset: "assets/bldg_medical_center.jpg" },
    { id: 7, key: "RECREATION_CENTER", name: "Recreation Center", defaultCost: 50, role: "+Morale", asset: "assets/bldg_recreation_center.jpg" }
  ];

  const TERRAIN_ASSETS = {
    PLAIN: "assets/terrain_plain.jpg",
    WATER_SOURCE: "assets/terrain_water.jpg",
    MINERAL_DEPOSIT: "assets/terrain_mineral.jpg",
    ROCKY: "assets/terrain_rocky.jpg"
  };

  const CREW_ASSETS = {
    ENGINEER: "assets/crew_engineer.jpg",
    SCIENTIST: "assets/crew_scientist.jpg",
    FARMER: "assets/crew_farmer.jpg",
    TECHNICIAN: "assets/crew_technician.jpg",
    WORKER: "assets/crew_worker.jpg"
  };

  const OCCUPATIONS = [
    { id: 0, key: "ENGINEER", label: "Engineer" },
    { id: 1, key: "SCIENTIST", label: "Scientist" },
    { id: 2, key: "FARMER", label: "Farmer" },
    { id: 3, key: "TECHNICIAN", label: "Technician" },
    { id: 4, key: "WORKER", label: "Worker" }
  ];

  const RESOURCE_ICONS = {
    food: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21c4.5-2.5 7-6.5 7-11.5C19 5.5 16 3 12 3S5 5.5 5 9.5C5 14.5 7.5 18.5 12 21Z"/><path d="M12 7v10M9 11l3 2 3-2"/></svg>',
    water: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3s6 7.2 6 11.5a6 6 0 1 1-12 0C6 10.2 12 3 12 3Z"/><path d="M9.5 15.5a2.5 2.5 0 0 0 2.5 2.5"/></svg>',
    oxygen: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7.5"/><path d="M9.5 12h5M12 9.5v5"/></svg>',
    energy: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>',
    material: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/></svg>',
    researchPoints: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v5l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M8.5 15h7"/></svg>'
  };

  function getFogSvg(kind, size) {
    const w = size || 16;
    const h = size || 16;
    if (kind === "FRONTIER") {
      return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4 9V5h4M16 5h4v4M4 15v4h4M16 19h4v-4"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/></svg>`;
    }
    return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="6" stroke-dasharray="3 3"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/></svg>`;
  }

  const stateStore = {
    envelope: null,
    prevValues: {},
    selectedTile: { x: 4, y: 4 },
    activeTab: "buildings",
    isPreview: false,
    isBusy: false,
    engineReady: false,
    planetModeTarget: 0,
    isDiorama: window.innerWidth > 1024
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
    if (!element) return;
    const startVal = Number.isFinite(stateStore.prevValues[key]) ? stateStore.prevValues[key] : targetVal;
    stateStore.prevValues[key] = targetVal;

    if (prefersReducedMotion() || startVal === targetVal) {
      element.textContent = String(targetVal);
      return;
    }

    const duration = 360;
    const startTime = performance.now();
    function step(now) {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      element.textContent = String(Math.round(startVal + (targetVal - startVal) * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* =========================================================
     BOOT LOADER & CURTAIN TRANSITION
  ========================================================= */
  function runBootLoader() {
    const loader = el("loader");
    const countEl = el("loader-count");
    const barEl = el("loader-bar");
    if (!loader || !countEl || !barEl) return;

    if (prefersReducedMotion()) {
      countEl.textContent = "100";
      barEl.style.width = "100%";
      loader.classList.add("is-done");
      return;
    }

    const duration = 680;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const val = Math.round(p * 100);
      countEl.textContent = String(val).padStart(3, "0");
      barEl.style.width = `${val}%`;
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        setTimeout(() => loader.classList.add("is-done"), 100);
      }
    }
    requestAnimationFrame(tick);
  }

  function switchWorkspaceView(showDashboard) {
    const menu = el("main-menu");
    const dash = el("dashboard-shell");
    const curtain = el("curtain");
    const alreadyInTarget = showDashboard
      ? !dash.classList.contains("hidden")
      : !menu.classList.contains("hidden");

    stateStore.planetModeTarget = showDashboard ? 1 : 0;

    if (alreadyInTarget || !curtain || prefersReducedMotion()) {
      menu.classList.toggle("hidden", showDashboard);
      dash.classList.toggle("hidden", !showDashboard);
      return;
    }

    curtain.classList.remove("is-leaving");
    curtain.classList.add("is-active");
    setTimeout(() => {
      menu.classList.toggle("hidden", showDashboard);
      dash.classList.toggle("hidden", !showDashboard);
      curtain.classList.remove("is-active");
      curtain.classList.add("is-leaving");
      setTimeout(() => curtain.classList.remove("is-leaving"), 300);
    }, 240);
  }

  /* =========================================================
     REAL TEXTURE- & BUMP-MAPPED 3D WEBGL EXOPLANET NOVA-7
  ========================================================= */
  function initPlanetCanvas() {
    const canvas = el("gl-canvas");
    if (!canvas) return;

    const heroBackdrop = el("hero-backdrop");
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let modeCurrent = 0;

    window.addEventListener("pointermove", (e) => {
      mouse.tx = e.clientX / Math.max(1, window.innerWidth);
      mouse.ty = e.clientY / Math.max(1, window.innerHeight);
      if (heroBackdrop && !prefersReducedMotion()) {
        const bx = ((mouse.tx - 0.5) * -14).toFixed(1);
        const by = ((mouse.ty - 0.5) * -10).toFixed(1);
        heroBackdrop.style.transform = `translate3d(${bx}px, ${by}px, 0)`;
      }
    }, { passive: true });

    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) {
      init2DFallbackCanvas(canvas, mouse, () => modeCurrent, (v) => { modeCurrent = v; });
      return;
    }

    const vertSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const fragSrc = `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec2 uRes;
      uniform vec2 uMouse;
      uniform float uMode;
      uniform sampler2D uAlbedo;
      uniform sampler2D uClouds;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float luma(vec3 c) {
        return dot(c, vec3(0.299, 0.587, 0.114));
      }

      void main() {
        float aspect = uRes.x / max(1.0, uRes.y);
        vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);

        // Deep cosmos void + subtle cyan-slate nebula glow
        vec3 space = vec3(0.010, 0.018, 0.036);
        float neb = sin(p.x * 2.1 + uTime * 0.02) * cos(p.y * 1.9 - uTime * 0.015);
        space += vec3(0.0, 0.035, 0.075) * smoothstep(-0.2, 0.95, neb);

        // Crisp multi-layer twinkling stars
        vec2 starUv = p * 46.0 + (uMouse - 0.5) * 0.35;
        vec2 sg = floor(starUv);
        vec2 sf = fract(starUv) - 0.5;
        float sr = hash21(sg);
        if (sr > 0.915) {
          float d = length(sf);
          float tw = 0.65 + 0.35 * sin(uTime * 2.1 + sr * 40.0);
          space += vec3(0.75, 0.93, 1.0) * smoothstep(0.14, 0.01, d) * tw * 0.92;
        }

        vec2 centerMenu = vec2(aspect > 1.05 ? 0.33 * aspect : 0.0, aspect > 1.05 ? 0.0 : -0.18);
        vec2 centerDash = vec2(0.42 * aspect, -0.44);
        vec2 center = mix(centerMenu, centerDash, uMode) + (uMouse - 0.5) * vec2(-0.045, 0.035);
        float radius = mix(aspect > 1.05 ? 0.36 : 0.25, 0.55, uMode);

        vec2 dVec = p - center;
        float dist = length(dVec);

        // Outer Rayleigh atmosphere halo
        float halo = exp(-max(0.0, dist - radius) * 8.5);
        space += vec3(0.02, 0.62, 0.92) * halo * mix(0.68, 0.22, uMode);

        if (dist < radius) {
          float z = sqrt(max(0.0, radius * radius - dist * dist));
          vec3 N = normalize(vec3(dVec, z));

          // Axial tilt & longitude/latitude spherical projection
          float lon = atan(N.x, N.z);
          float lat = asin(clamp(N.y, -1.0, 1.0));
          float uBase = fract(lon / 6.2831853 + uTime * 0.012 + 0.5);
          float vBase = clamp(lat / 3.1415926 + 0.5, 0.01, 0.99);
          vec2 texUv = vec2(uBase, vBase);

          vec3 texCol = texture2D(uAlbedo, texUv).rgb;

          // Bump-mapped normal perturbation from albedo relief
          float eps = 0.0022;
          float hC = luma(texCol);
          float hX = luma(texture2D(uAlbedo, vec2(fract(uBase + eps), vBase)).rgb);
          float hY = luma(texture2D(uAlbedo, vec2(uBase, clamp(vBase + eps, 0.01, 0.99))).rgb);

          vec3 up = abs(N.y) < 0.98 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
          vec3 T = normalize(cross(up, N));
          vec3 B = cross(N, T);
          vec3 bumpN = normalize(N + (T * (hC - hX) + B * (hC - hY)) * 4.2);

          // Color-grade planet NOVA-7: oxidized iron crust, volcanic basalt, & cryo-basins
          vec3 crust = mix(vec3(0.09, 0.14, 0.22), texCol * vec3(1.08, 0.86, 0.78), 0.85);
          float cryoMask = smoothstep(0.62, 0.85, hC);
          crust = mix(crust, vec3(0.58, 0.86, 0.98), cryoMask * 0.35);

          // Cloud layer spinning slightly faster
          float uCloud = fract(lon / 6.2831853 + uTime * 0.02 + 0.22);
          float cloudVal = luma(texture2D(uClouds, vec2(uCloud, vBase)).rgb);
          float cloudShadow = luma(texture2D(uClouds, vec2(fract(uCloud - 0.006), vBase)).rgb);

          vec3 L = normalize(vec3(-0.72, 0.38, 0.58));
          float diff = max(dot(bumpN, L), 0.0);
          float terminator = smoothstep(-0.08, 0.24, dot(N, L));

          // Specular ocean/ice glint
          vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
          float spec = pow(max(dot(bumpN, H), 0.0), 28.0) * (0.18 + 0.5 * cryoMask);

          vec3 litSurface = crust * (0.06 + 1.25 * diff * (1.0 - cloudShadow * 0.35)) + vec3(0.45, 0.82, 1.0) * spec;
          litSurface = mix(litSurface, vec3(0.84, 0.94, 1.0) * (0.12 + 1.05 * terminator), smoothstep(0.28, 0.82, cloudVal) * 0.42);

          // Night-side glowing colony grids in dark craters/basins
          float nightFactor = 1.0 - smoothstep(-0.15, 0.16, dot(N, L));
          float cityCluster = smoothstep(0.52, 0.74, 1.0 - hC) * smoothstep(0.55, 0.85, sin(uBase * 95.0) * cos(vBase * 65.0));
          vec3 nightLights = vec3(1.0, 0.68, 0.22) * cityCluster * nightFactor * 1.15;

          // Cyan-blue Rayleigh atmospheric Fresnel rim
          float fresnel = pow(1.0 - max(dot(N, vec3(0.0, 0.0, 1.0)), 0.0), 3.1);
          vec3 rim = vec3(0.0, 0.86, 1.0) * fresnel * (0.38 + 0.72 * terminator);

          vec3 planetCol = litSurface + nightLights + rim;
          space = mix(space, planetCol, 0.98);
        }

        space *= mix(1.0, 0.3, uMode);
        gl_FragColor = vec4(space, 1.0);
      }
    `;

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
      return s;
    }

    const vs = compile(gl.VERTEX_SHADER, vertSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) {
      init2DFallbackCanvas(canvas, mouse, () => modeCurrent, (v) => { modeCurrent = v; });
      return;
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      init2DFallbackCanvas(canvas, mouse, () => modeCurrent, (v) => { modeCurrent = v; });
      return;
    }

    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    function createPlanetTexture(unit, url, fallbackPixel) {
      const tex = gl.createTexture();
      gl.activeTexture(unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(
        gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE,
        new Uint8Array(fallbackPixel)
      );

      const img = new Image();
      img.onload = () => {
        gl.activeTexture(unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        if (prefersReducedMotion()) draw(performance.now());
      };
      img.src = url;
      return tex;
    }

    createPlanetTexture(gl.TEXTURE0, "assets/planet_albedo.jpg", [112, 62, 46, 255]);
    createPlanetTexture(gl.TEXTURE1, "assets/planet_clouds.jpg", [255, 255, 255, 36]);

    gl.uniform1i(gl.getUniformLocation(prog, "uAlbedo"), 0);
    gl.uniform1i(gl.getUniformLocation(prog, "uClouds"), 1);

    const uTime = gl.getUniformLocation(prog, "uTime");
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const uMode = gl.getUniformLocation(prog, "uMode");

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    resize();
    window.addEventListener("resize", () => {
      resize();
      if (prefersReducedMotion()) draw(performance.now());
    });

    const startTime = performance.now();
    let rafId = null;

    function draw(now) {
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      modeCurrent += (stateStore.planetModeTarget - modeCurrent) * 0.08;

      const t = prefersReducedMotion() ? 2.4 : (now - startTime) * 0.001;
      gl.uniform1f(uTime, t);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, mouse.x, 1.0 - mouse.y);
      gl.uniform1f(uMode, modeCurrent);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    if (prefersReducedMotion()) {
      draw(startTime);
      return;
    }

    function loop(now) {
      if (!document.hidden) draw(now);
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(loop);
      }
    });
  }

  function init2DFallbackCanvas(canvas, mouse, getMode, setMode) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const stars = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.4,
      a: 0.2 + Math.random() * 0.5
    }));

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(angle) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const mode = getMode() + (stateStore.planetModeTarget - getMode()) * 0.08;
      setMode(mode);

      ctx.fillStyle = "#03060c";
      ctx.fillRect(0, 0, w, h);

      stars.forEach((s) => {
        ctx.fillStyle = `rgba(170, 225, 255, ${s.a * (1 - mode * 0.65)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      const px = (w > 980 ? w * 0.72 : w * 0.5) + (mouse.tx - 0.5) * -18;
      const py = (w > 980 ? h * 0.5 : h * 0.75) + (mouse.ty - 0.5) * 14;
      const r = Math.min(w, h) * (mode > 0.5 ? 0.34 : 0.24);

      ctx.save();
      ctx.globalAlpha = 1 - mode * 0.68;
      const grad = ctx.createRadialGradient(px - r * 0.35, py - r * 0.35, r * 0.1, px, py, r * 1.2);
      grad.addColorStop(0, "#75422f");
      grad.addColorStop(0.65, "#24161a");
      grad.addColorStop(0.85, "#060b14");
      grad.addColorStop(1, "rgba(0, 229, 255, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, r * 1.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(0, 229, 255, ${0.32 + Math.sin(angle) * 0.08})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    resize();
    window.addEventListener("resize", resize);
    if (prefersReducedMotion()) {
      draw(0);
      return;
    }

    let t = 0;
    function frame() {
      if (!document.hidden) {
        t += 0.02;
        draw(t);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function setupMagneticButtons() {
    if (prefersReducedMotion()) return;
    document.querySelectorAll(".btn-magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* =========================================================
     API DISPATCH & HELPERS (100% C11 BACKEND)
  ========================================================= */
  function getBuildingCost(typeId) {
    const costs = stateStore.envelope && stateStore.envelope.buildingCosts;
    if (Array.isArray(costs) && costs[typeId] !== undefined) {
      return costs[typeId];
    }
    return BUILDING_TYPES[typeId] ? BUILDING_TYPES[typeId].defaultCost : 0;
  }

  function getBuildingSpec(typeName) {
    return BUILDING_TYPES.find((t) => t.key === typeName) || BUILDING_TYPES[0];
  }

  function isFrontierTile(map, x, y) {
    if (!map[y] || !map[y][x] || map[y][x].isExplored) return false;
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    return dirs.some(([dx, dy]) => {
      const nx = x + dx;
      const ny = y + dy;
      return map[ny] && map[ny][nx] && map[ny][nx].isExplored;
    });
  }

  function getFrontierCoordinates(map) {
    const list = [];
    for (let y = 0; y < map.length; y++) {
      for (let x = 0; x < map[y].length; x++) {
        if (isFrontierTile(map, x, y)) list.push({ x, y });
      }
    }
    return list;
  }

  function showNotification(title, desc, isSuccess) {
    const pill = el("event-pill");
    pill.textContent = isSuccess ? "TELEMETRY" : "ALERT";
    pill.className = isSuccess
      ? "comms-pill comms-pill--ok font-mono-tabular"
      : "comms-pill comms-pill--alert font-mono-tabular";
    el("event-title").textContent = title;
    el("event-desc").textContent = desc;
  }

  async function runEngineCommand(cmd, args = []) {
    if (stateStore.isBusy) return;
    if (stateStore.isPreview) {
      showNotification(
        "Mode Preview (Read-Only)",
        "Klik Initialize New Colony di Main Menu untuk bermain langsung dengan engine C11.",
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
        switchWorkspaceView(true);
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

  /* =========================================================
     RENDERERS
  ========================================================= */
  function renderAll() {
    const env = stateStore.envelope;
    if (!env || !env.state) return;
    const game = env.state;

    renderHeader(game);
    renderShortages(env.shortage);
    renderResources(game);
    syncCameraToggle();
    renderMapLegend();
    renderMap(game);
    renderTileInspector(game);
    renderBuildingsTab(game);
    renderPopulationTab(game);
    renderResearchTab(game);
    renderExplorationTab(game);
    renderStatisticsTab(game);
    renderGameOverModal(game);
  }

  function syncCameraToggle() {
    const stage = el("map-board-stage");
    const btn = el("btn-toggle-cam");
    if (!stage || !btn) return;
    stage.classList.toggle("is-diorama", stateStore.isDiorama);
    btn.classList.toggle("is-diorama", stateStore.isDiorama);
    btn.textContent = stateStore.isDiorama ? "2.5D DIORAMA" : "2D TOP-DOWN";
  }

  function renderHeader(game) {
    animateNumericValue(el("hud-day"), "day", game.day);
    el("hud-alive").textContent = `${game.statistics.alivePopulation} / ${game.colonists.length}`;
    el("hud-buildings").textContent = `${game.buildings.length} / 50`;
    animateNumericValue(el("hud-score"), "score", game.statistics.score);

    const statusBadge = el("hud-status-badge");
    const statusMap = {
      STABLE: "status-pill--stable",
      WARNING: "status-pill--warning",
      CRITICAL: "status-pill--critical",
      GAME_OVER: "status-pill--gameover"
    };
    statusBadge.textContent = game.status;
    statusBadge.className = `status-pill font-mono-tabular ${statusMap[game.status] || "status-pill--stable"}`;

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
        span.className = "shortage-badge font-mono-tabular";
        span.textContent = f.label;
        box.appendChild(span);
      }
    });
  }

  function renderResources(game) {
    const r = game.resources;
    const flow = game.dailyFlow;
    const items = [
      { key: "food", label: "Food", tone: "tone-emerald", bar: "bg-emerald", cap: 300, net: flow.production.food - flow.consumption.food },
      { key: "water", label: "Water", tone: "tone-sky", bar: "bg-sky", cap: 300, net: flow.production.water - flow.consumption.water },
      { key: "oxygen", label: "Oxygen", tone: "tone-cyan", bar: "bg-cyan", cap: 300, net: flow.production.oxygen - flow.consumption.oxygen },
      { key: "energy", label: "Energy", tone: "tone-amber", bar: "bg-amber", cap: 250, net: flow.production.energy - flow.maintenance.energy },
      { key: "material", label: "Material", tone: "tone-orange", bar: "bg-orange", cap: 350, net: flow.production.material - flow.maintenance.material },
      { key: "researchPoints", label: "Research", tone: "tone-violet", bar: "bg-violet", cap: 150, net: flow.production.researchPoints }
    ];

    const panel = el("resource-panel");
    panel.innerHTML = items.map((item) => {
      const sign = item.net >= 0 ? `+${item.net}` : `${item.net}`;
      const netTone = item.net >= 0 ? "tone-emerald" : "tone-rose";
      const pct = Math.min(100, Math.max(4, Math.round((r[item.key] / item.cap) * 100)));
      return `
        <article class="fui-panel res-card">
          <div class="res-card__top">
            <span class="res-card__name ${item.tone}">
              ${RESOURCE_ICONS[item.key]}
              <span>${item.label}</span>
            </span>
            <span class="res-card__delta font-mono-tabular ${netTone}">${sign}/sol</span>
          </div>
          <div data-res-num="${item.key}" class="res-card__val font-mono-tabular ${item.tone}">${r[item.key]}</div>
          <div class="res-card__bar-track">
            <div class="res-card__bar-fill ${item.bar}" style="width:${pct}%"></div>
          </div>
        </article>
      `;
    }).join("");

    items.forEach((item) => {
      const node = panel.querySelector(`[data-res-num="${item.key}"]`);
      if (node) animateNumericValue(node, `res_${item.key}`, r[item.key]);
    });
  }

  function renderMapLegend() {
    const legend = el("map-legend");
    if (!legend || legend.childElementCount > 0) return;
    legend.innerHTML = `
      <span class="legend-item"><img src="${TERRAIN_ASSETS.PLAIN}" alt="" class="legend-swatch"><span>Plain</span></span>
      <span class="legend-item"><img src="${TERRAIN_ASSETS.WATER_SOURCE}" alt="" class="legend-swatch"><span>Water Ice</span></span>
      <span class="legend-item"><img src="${TERRAIN_ASSETS.MINERAL_DEPOSIT}" alt="" class="legend-swatch"><span>Mineral Vein</span></span>
      <span class="legend-item"><img src="${TERRAIN_ASSETS.ROCKY}" alt="" class="legend-swatch"><span>Rocky Cliff</span></span>
      <span class="legend-item tone-amber">${getFogSvg("FRONTIER", 14)}<span>Frontier</span></span>
      <span class="legend-item">${getFogSvg("FOG", 14)}<span>Unexplored</span></span>
    `;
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
        btn.type = "button";
        const isSelected = stateStore.selectedTile.x === x && stateStore.selectedTile.y === y;
        let classes = "map-tile";
        let contentHtml = "";

        if (!tile.isExplored) {
          const frontier = isFrontierTile(game.map, x, y);
          classes += frontier ? " tile--frontier" : " tile--fog";
          contentHtml = getFogSvg(frontier ? "FRONTIER" : "FOG", 16);
          btn.title = `(${x}, ${y}) ${frontier ? "FRONTIER — SIAP DIEKSPLORASI" : "UNEXPLORED"}`;
        } else {
          const terrainCls = {
            WATER_SOURCE: " tile--water",
            MINERAL_DEPOSIT: " tile--mineral",
            ROCKY: " tile--rocky"
          }[tile.type] || " tile--plain";
          classes += terrainCls;

          if (tile.buildingId !== -1 && buildingById.has(tile.buildingId)) {
            const b = buildingById.get(tile.buildingId);
            const online = b.isActive && b.health > 0;
            const spec = getBuildingSpec(b.type);
            classes += online ? " tile--built-ok" : " tile--built-off";
            contentHtml = `
              <img src="${spec.asset}" alt="${escapeHtml(b.name)}" class="tile-bldg-img">
              <span class="tile-lvl font-mono-tabular">L${b.level}</span>
              <span class="tile-led ${online ? "tile-led--on" : "tile-led--off"}"></span>
              <span class="tile-hp"><span class="tile-hp__fill" style="width:${b.health}%"></span></span>
            `;
            btn.title = `(${x}, ${y}) ${b.name} L${b.level} (${b.health}% HP)`;
          } else {
            btn.title = `(${x}, ${y}) ${tile.type}`;
          }
        }

        if (isSelected) classes += " selected";
        btn.className = classes;
        btn.setAttribute("aria-label", `Sector ${x}, ${y}: ${tile.isExplored ? tile.type : "Unexplored"}`);
        btn.innerHTML = contentHtml;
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

  function renderTileInspector(game) {
    const { x, y } = stateStore.selectedTile;
    const tile = game.map[y] && game.map[y][x];
    const box = el("tile-inspector");
    if (!tile) return;

    if (!tile.isExplored) {
      const frontier = isFrontierTile(game.map, x, y);
      box.innerHTML = `
        <div class="inspector-head">
          <div>
            <p class="inspector-title font-mono-tabular">SECTOR (${x}, ${y}) &mdash; ${frontier ? "FRONTIER READY" : "DEEP FOG"}</p>
            <p class="inspector-sub">
              ${frontier
                ? "Sektor berbatasan langsung dengan wilayah terbuka. Kirim tim eksplorasi sekarang."
                : "Harus bersebelahan secara ortogonal dengan sektor yang sudah terbuka."}
            </p>
          </div>
          <button id="btn-tile-explore" class="fui-btn fui-btn--amber fui-btn--compact" type="button">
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
      const spec = getBuildingSpec(building.type);
      box.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-preview">
            <img src="${spec.asset}" alt="${escapeHtml(building.name)}" class="inspector-thumb">
            <div>
              <p class="inspector-title">${escapeHtml(building.name)} <span class="font-mono-tabular tone-cyan">#${building.id} (${x}, ${y})</span></p>
              <p class="inspector-sub font-mono-tabular">
                LVL ${building.level} &bull; HP ${building.health}% &bull; PROD ${building.production} &bull; MAINT ${building.maintenance}
              </p>
            </div>
          </div>
          <div class="inspector-actions" style="margin-top:0;">
            <button data-act="upgrade" class="fui-btn fui-btn--secondary fui-btn--compact" type="button">Upgrade (${25 * building.level}M)</button>
            <button data-act="repair" class="fui-btn fui-btn--compact" type="button">Repair (15M)</button>
            <button data-act="toggle" class="fui-btn fui-btn--compact" type="button">${building.isActive ? "Turn OFF" : "Turn ON"}</button>
          </div>
        </div>
      `;
      box.querySelector('[data-act="upgrade"]').addEventListener("click", () => runEngineCommand("upgrade", [building.id]));
      box.querySelector('[data-act="repair"]').addEventListener("click", () => runEngineCommand("repair", [building.id]));
      box.querySelector('[data-act="toggle"]').addEventListener("click", () => runEngineCommand("toggle", [building.id]));
      return;
    }

    const terrainAsset = TERRAIN_ASSETS[tile.type] || TERRAIN_ASSETS.PLAIN;
    if (tile.type === "ROCKY") {
      box.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-preview">
            <img src="${terrainAsset}" alt="Rocky Terrain" class="inspector-thumb">
            <div>
              <p class="inspector-title font-mono-tabular">SECTOR (${x}, ${y}) &mdash; ROCKY BASALT</p>
              <p class="inspector-sub">Permukaan tebing berbatu padat; konstruksi gedung tidak diizinkan oleh engine C11.</p>
            </div>
          </div>
        </div>
      `;
      return;
    }

    const materialAvail = game.resources.material;
    box.innerHTML = `
      <div class="inspector-head">
        <div class="inspector-preview">
          <img src="${terrainAsset}" alt="${escapeHtml(tile.type)}" class="inspector-thumb">
          <div>
            <p class="inspector-title font-mono-tabular">SECTOR (${x}, ${y}) &mdash; ${tile.type}</p>
            <p class="inspector-sub">Pilih salah satu cetak biru fasilitas 3D di bawah untuk langsung membangun.</p>
          </div>
        </div>
        <span class="inspector-badge font-mono-tabular">CLEAR FOR BUILD</span>
      </div>
      <div class="blueprint-grid">
        ${BUILDING_TYPES.map((t) => {
          const cost = getBuildingCost(t.id);
          const affordable = materialAvail >= cost;
          return `
            <button type="button" class="blueprint-card" data-build-type="${t.id}" title="${t.name} (${cost} Material)">
              <img src="${t.asset}" alt="${t.name}" class="blueprint-card__thumb">
              <span class="blueprint-card__body">
                <span class="blueprint-card__name">${t.name}</span>
                <span class="blueprint-card__meta font-mono-tabular">
                  <span>${t.role}</span>
                  <span class="blueprint-card__cost ${affordable ? "" : "tone-rose"}">${cost}M</span>
                </span>
              </span>
            </button>
          `;
        }).join("")}
      </div>
    `;

    box.querySelectorAll("[data-build-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        runEngineCommand("build", [btn.getAttribute("data-build-type"), x, y]);
      });
    });
  }

  function renderBuildingsTab(game) {
    const panel = el("tab-buildings");
    if (game.buildings.length === 0) {
      panel.innerHTML = `
        <div class="empty-state">
          <strong>Belum ada struktur aktif di NOVA-7</strong>
          <span>Pilih sektor kosong pada diorama 10&times;10 di sebelah kiri, lalu klik salah satu cetak biru bangunan.</span>
        </div>
      `;
      return;
    }

    panel.innerHTML = `
      <div class="building-list">
        ${game.buildings.map((b) => {
          const online = b.isActive && b.health > 0;
          const spec = getBuildingSpec(b.type);
          const hpClass = b.health > 60 ? "bg-emerald" : b.health > 30 ? "bg-amber" : "bg-rose";
          return `
            <article class="building-card">
              <div class="building-card__head">
                <img src="${spec.asset}" alt="${escapeHtml(b.name)}" class="building-card__thumb">
                <div>
                  <div class="building-card__meta">
                    <strong style="color:#fff;">${escapeHtml(b.name)}</strong>
                    <span class="mini-tag font-mono-tabular">(${b.x},${b.y}) L${b.level}</span>
                    <span class="status-pill font-mono-tabular ${online ? "status-pill--stable" : "status-pill--critical"}">
                      ${online ? "ONLINE" : "OFFLINE"}
                    </span>
                  </div>
                  <div class="hp-row font-mono-tabular">
                    <span class="hp-track"><span class="hp-fill ${hpClass}" style="width:${b.health}%"></span></span>
                    <span>HP ${b.health}% &bull; PROD ${b.production} &bull; MAINT ${b.maintenance}</span>
                  </div>
                </div>
              </div>
              <div class="inspector-actions" style="margin-top:0;">
                <button data-bact="upgrade" data-bid="${b.id}" class="fui-btn fui-btn--secondary fui-btn--compact" type="button">Upgrade (${25 * b.level}M)</button>
                <button data-bact="repair" data-bid="${b.id}" class="fui-btn fui-btn--compact" type="button">Repair</button>
                <button data-bact="toggle" data-bid="${b.id}" class="fui-btn fui-btn--compact" type="button">ON/OFF</button>
              </div>
            </article>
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
      <div class="crew-toolbar">
        <span>Manifest spesialis: <strong class="font-mono-tabular" style="color:#fff;">${game.statistics.alivePopulation}</strong> aktif dari ${game.colonists.length}</span>
        <button id="btn-sort-health" class="fui-btn fui-btn--secondary fui-btn--compact" type="button">
          Sort Kesehatan Kritis
        </button>
      </div>
      <div class="crew-grid">
        ${game.colonists.map((c) => {
          const portrait = CREW_ASSETS[c.occupation] || CREW_ASSETS.WORKER;
          const hpColor = c.health < 50 ? "bg-rose" : "bg-emerald";
          const hpTone = c.health < 50 ? "tone-rose" : "tone-emerald";
          return `
            <article class="crew-card ${c.isAlive ? "" : "is-dead"}">
              <img src="${portrait}" alt="${escapeHtml(c.name)}" class="crew-portrait">
              <div class="crew-card__info">
                <div class="crew-card__head">
                  <span class="crew-card__name">${escapeHtml(c.name)}</span>
                  <span class="mini-tag font-mono-tabular">#${c.id}</span>
                </div>
                <div class="crew-bars font-mono-tabular">
                  <div>
                    <div class="crew-bar-label"><span>HP</span><strong class="${hpTone}">${c.health}%</strong></div>
                    <div class="crew-bar-track"><span class="hp-fill ${hpColor}" style="width:${c.health}%"></span></div>
                  </div>
                  <div>
                    <div class="crew-bar-label"><span>MORALE</span><strong class="tone-cyan">${c.morale}%</strong></div>
                    <div class="crew-bar-track"><span class="hp-fill bg-cyan" style="width:${c.morale}%"></span></div>
                  </div>
                </div>
                <div class="crew-card__foot">
                  <span class="font-mono-tabular tone-amber">PROD ${c.productivity}</span>
                  <select data-cid="${c.id}" aria-label="Pekerjaan ${escapeHtml(c.name)}" ${c.isAlive ? "" : "disabled"} class="job-select">
                    ${OCCUPATIONS.map((o) => `<option value="${o.id}" ${o.key === c.occupation ? "selected" : ""}>${o.label}</option>`).join("")}
                  </select>
                </div>
              </div>
            </article>
          `;
        }).join("")}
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
      <div class="rp-banner">
        <span>Available Research Points</span>
        <strong class="font-mono-tabular tone-violet">${game.resources.researchPoints} RP</strong>
      </div>
      <div class="tech-grid">
        ${game.technologies.map((t) => {
          const prereq = t.prerequisiteId !== -1 ? techById.get(t.prerequisiteId) : null;
          const prereqMet = !prereq || prereq.isUnlocked;
          const canUnlock = !t.isUnlocked && prereqMet && game.resources.researchPoints >= t.cost;
          const badge = t.isUnlocked
            ? `<span class="status-pill status-pill--stable font-mono-tabular">UNLOCKED</span>`
            : prereqMet
              ? `<span class="status-pill font-mono-tabular" style="border-color:var(--line-cyan);color:var(--cyan);">AVAILABLE</span>`
              : `<span class="mini-tag font-mono-tabular">LOCKED</span>`;

          return `
            <article class="tech-card ${t.isUnlocked ? "is-unlocked" : ""}">
              <div>
                <div class="tech-card__head">
                  <span class="tech-card__name">${escapeHtml(t.name)}</span>
                  ${badge}
                </div>
                <p class="tech-card__meta">
                  Cost: <strong class="font-mono-tabular tone-violet">${t.cost} RP</strong> &bull;
                  Prereq: ${prereq ? escapeHtml(prereq.name) : "None"}
                </p>
              </div>
              ${t.isUnlocked ? "" : `
                <button data-tech="${t.id}" ${canUnlock ? "" : "disabled"} class="fui-btn fui-btn--violet fui-btn--compact tech-btn" type="button">
                  Unlock Technology
                </button>
              `}
            </article>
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
    const frontiers = getFrontierCoordinates(game.map);

    panel.innerHTML = `
      <div class="exp-box">
        <h3 class="panel-title font-display">SURFACE EXPEDITION DISPATCH</h3>
        <p class="panel-sub" style="margin-top:6px;line-height:1.6;">
          Kirim tim kolonis ke sektor berbatas langsung dengan wilayah terbuka. Pilih koordinat X/Y atau klik cepat salah satu Frontier Sector.
        </p>

        <div class="recon-biomes">
          <div class="recon-card">
            <img src="${TERRAIN_ASSETS.WATER_SOURCE}" alt="Water Ice" class="recon-card__img">
            <div>
              <span class="recon-card__title tone-cyan">Cryo Aquifer</span>
              <span class="recon-card__note">+Water Bonus</span>
            </div>
          </div>
          <div class="recon-card">
            <img src="${TERRAIN_ASSETS.MINERAL_DEPOSIT}" alt="Mineral Vein" class="recon-card__img">
            <div>
              <span class="recon-card__title tone-amber">Mineral Vein</span>
              <span class="recon-card__note">+Material Supply</span>
            </div>
          </div>
          <div class="recon-card">
            <img src="${TERRAIN_ASSETS.ROCKY}" alt="Rocky Ridge" class="recon-card__img">
            <div>
              <span class="recon-card__title tone-rose">Basalt Hazard</span>
              <span class="recon-card__note">Risk: Crew Injury</span>
            </div>
          </div>
        </div>

        <div class="exp-form">
          <label class="exp-label">
            Target X (0&ndash;9)
            <input id="exp-x" type="number" min="0" max="9" value="${x}" class="exp-input font-mono-tabular">
          </label>
          <label class="exp-label">
            Target Y (0&ndash;9)
            <input id="exp-y" type="number" min="0" max="9" value="${y}" class="exp-input font-mono-tabular">
          </label>
          <button id="btn-launch-exp" class="fui-btn fui-btn--amber fui-btn--compact" type="button">
            Launch Expedition
          </button>
        </div>

        <div class="frontier-section">
          <span class="hud-kpi__label font-mono-tabular">REACHABLE FRONTIER SECTORS (${frontiers.length})</span>
          <div class="frontier-chips">
            ${frontiers.length === 0
              ? `<span style="font-size:11px;color:var(--muted);">Seluruh permukaan NOVA-7 telah terpetakan!</span>`
              : frontiers.slice(0, 14).map((pt) => `
                  <button type="button" class="frontier-chip font-mono-tabular" data-fx="${pt.x}" data-fy="${pt.y}">
                    (${pt.x}, ${pt.y})
                  </button>
                `).join("")}
          </div>
        </div>

        <div class="hp-row font-mono-tabular" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line);">
          <span>Expeditions Sent: <strong style="color:#fff;">${game.statistics.totalExplorations}</strong></span>
          <span>Sectors Mapped: <strong class="tone-cyan">${game.statistics.exploredTiles} / 100</strong></span>
        </div>
      </div>
    `;

    el("btn-launch-exp").addEventListener("click", () => {
      runEngineCommand("explore", [el("exp-x").value, el("exp-y").value]);
    });

    panel.querySelectorAll(".frontier-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const fx = Number(chip.getAttribute("data-fx"));
        const fy = Number(chip.getAttribute("data-fy"));
        stateStore.selectedTile = { x: fx, y: fy };
        renderMap(game);
        renderTileInspector(game);
        runEngineCommand("explore", [fx, fy]);
      });
    });
  }

  function renderStatisticsTab(game) {
    const s = game.statistics;
    const rows = [
      { label: "Days Survived", val: `${s.daysSurvived} Sol`, tone: "", pct: Math.min(100, s.daysSurvived * 4), bar: "bg-cyan" },
      { label: "Alive Population", val: `${s.alivePopulation} / ${game.colonists.length}`, tone: "tone-emerald", pct: Math.round((s.alivePopulation / Math.max(1, game.colonists.length)) * 100), bar: "bg-emerald" },
      { label: "Total Deaths", val: `${s.totalDeaths}`, tone: s.totalDeaths > 0 ? "tone-rose" : "", pct: Math.min(100, s.totalDeaths * 10), bar: "bg-rose" },
      { label: "Active Structures", val: `${s.activeBuildings} / ${s.totalBuildings}`, tone: "tone-cyan", pct: s.totalBuildings ? Math.round((s.activeBuildings / s.totalBuildings) * 100) : 0, bar: "bg-sky" },
      { label: "Surface Explored", val: `${s.exploredTiles} / 100 tiles`, tone: "tone-sky", pct: s.exploredTiles, bar: "bg-cyan" },
      { label: "Expeditions Sent", val: `${s.totalExplorations}`, tone: "tone-amber", pct: Math.min(100, s.totalExplorations * 5), bar: "bg-amber" },
      { label: "Techs Unlocked", val: `${s.unlockedTechnologies} / ${game.technologies.length}`, tone: "tone-violet", pct: game.technologies.length ? Math.round((s.unlockedTechnologies / game.technologies.length) * 100) : 0, bar: "bg-violet" },
      { label: "Colony Score", val: `${s.score} pts`, tone: "tone-amber", pct: Math.min(100, Math.round(s.score / 20)), bar: "bg-amber" }
    ];

    el("tab-statistics").innerHTML = `
      <div class="stats-grid">
        ${rows.map((r) => `
          <div class="stat-card">
            <div class="stat-card__top">
              <span class="stat-card__label">${r.label}</span>
              <strong class="stat-card__val font-mono-tabular ${r.tone}">${r.val}</strong>
            </div>
            <div class="stat-card__bar">
              <div class="stat-card__fill ${r.bar}" style="width:${r.pct}%"></div>
            </div>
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
        <div><span style="color:var(--muted);">Days Survived:</span> <strong>${s.daysSurvived}</strong></div>
        <div><span style="color:var(--muted);">Total Deaths:</span> <strong class="tone-rose">${s.totalDeaths}</strong></div>
        <div><span style="color:var(--muted);">Structures Built:</span> <strong>${s.totalBuildings}</strong></div>
        <div><span style="color:var(--muted);">Final Score:</span> <strong class="tone-amber">${s.score}</strong></div>
      `;
      modal.classList.remove("hidden");
    } else {
      modal.classList.add("hidden");
    }
  }

  function switchTab(target) {
    stateStore.activeTab = target;
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-tab") === target);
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
    runBootLoader();
    initPlanetCanvas();
    setupMagneticButtons();
    setupKeyboardShortcuts();
    syncCameraToggle();

    const camBtn = el("btn-toggle-cam");
    if (camBtn) {
      camBtn.addEventListener("click", () => {
        stateStore.isDiorama = !stateStore.isDiorama;
        syncCameraToggle();
      });
    }

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
    });

    const health = await window.ColonyAPI.checkHealth();
    stateStore.engineReady = Boolean(health.engineReady);
    const badge = el("menu-engine-badge");
    if (stateStore.engineReady) {
      badge.textContent = `C11 ENGINE ONLINE (${health.binary})`;
      badge.className = "engine-badge engine-badge--online font-mono-tabular";
    } else {
      badge.textContent = "C BINARY NOT COMPILED";
      badge.className = "engine-badge engine-badge--offline font-mono-tabular";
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
        switchWorkspaceView(true);
        renderAll();
        showNotification(sample.event.title, sample.message, true);
      } catch (err) {
        el("menu-notice").textContent = err.message;
        el("menu-notice").classList.remove("hidden");
      }
    });

    el("btn-next-day").addEventListener("click", () => runEngineCommand("next-day"));
    el("btn-save-game").addEventListener("click", () => runEngineCommand("save"));
    el("btn-open-menu").addEventListener("click", () => switchWorkspaceView(false));
    el("btn-gameover-new").addEventListener("click", () => {
      stateStore.isPreview = false;
      runEngineCommand("new");
    });
    el("btn-gameover-menu").addEventListener("click", () => {
      el("gameover-modal").classList.add("hidden");
      switchWorkspaceView(false);
    });
  }

  document.addEventListener("DOMContentLoaded", initUI);
})();
