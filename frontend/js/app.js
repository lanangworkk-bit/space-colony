(function () {
  "use strict";

  const BUILDING_TYPES = [
    { id: 0, key: "HABITAT", name: "Habitat", defaultCost: 30, role: "Housing" },
    { id: 1, key: "FARM", name: "Farm", defaultCost: 40, role: "+Food" },
    { id: 2, key: "WATER_EXTRACTOR", name: "Water Extractor", defaultCost: 40, role: "+Water" },
    { id: 3, key: "OXYGEN_GENERATOR", name: "Oxygen Generator", defaultCost: 45, role: "+Oxygen" },
    { id: 4, key: "POWER_GENERATOR", name: "Power Generator", defaultCost: 50, role: "+Energy" },
    { id: 5, key: "RESEARCH_LAB", name: "Research Lab", defaultCost: 60, role: "+Research" },
    { id: 6, key: "MEDICAL_CENTER", name: "Medical Center", defaultCost: 55, role: "+Health" },
    { id: 7, key: "RECREATION_CENTER", name: "Recreation Center", defaultCost: 50, role: "+Morale" }
  ];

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

  function getTerrainSvg(kind, size) {
    const w = size || 20;
    const h = size || 20;
    switch (kind) {
      case "WATER_SOURCE":
        return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 10c2.2-2 4.4-2 6.6 0s4.4 2 6.6 0 3.3-1.4 4.8 0"/><path d="M3 15.5c2.2-2 4.4-2 6.6 0s4.4 2 6.6 0 3.3-1.4 4.8 0"/><circle cx="12" cy="5.5" r="1.5" fill="currentColor" stroke="none"/></svg>`;
      case "MINERAL_DEPOSIT":
        return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><polygon points="12,3 17,9 14,20 10,20 7,9" fill="currentColor" fill-opacity="0.18"/><polygon points="12,3 17,9 14,20 10,20 7,9"/><path d="M7 9h10M12 3v17"/></svg>`;
      case "ROCKY":
        return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><polygon points="3,19 9,7 14,15 17,11 21,19" fill="currentColor" fill-opacity="0.22"/><polygon points="3,19 9,7 14,15 17,11 21,19"/></svg>`;
      case "FRONTIER":
        return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 9V5h4M16 5h4v4M4 15v4h4M16 19h4v-4"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/></svg>`;
      case "FOG":
        return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="6" stroke-dasharray="3 3"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/></svg>`;
      default:
        return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 17h14M8 13h8" opacity="0.75"/><circle cx="12" cy="8.5" r="1.4" fill="currentColor" stroke="none" opacity="0.65"/></svg>`;
    }
  }

  function getBuildingSvg(typeKey, size) {
    const w = size || 22;
    const h = size || 22;
    switch (typeKey) {
      case "HABITAT":
        return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 19h16"/><path d="M6 19v-5a6 6 0 0 1 12 0v5" fill="currentColor" fill-opacity="0.16"/><path d="M6 19v-5a6 6 0 0 1 12 0v5"/><path d="M10 19v-4h4v4M9 12h6"/></svg>`;
      case "FARM":
        return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="4" y="13" width="16" height="6" rx="1.5" fill="currentColor" fill-opacity="0.14"/><rect x="4" y="13" width="16" height="6" rx="1.5"/><path d="M12 13V6M12 9c2.5-2.5 5-2 5-2s0 2.8-2.5 4M12 10C9.5 7.5 7 8 7 8s0 2.8 2.5 4"/></svg>`;
      case "WATER_EXTRACTOR":
        return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v11M8 8l4 4 4-4"/><path d="M5 19h14M7 14h10l1 5H6l1-5Z" fill="currentColor" fill-opacity="0.18"/></svg>`;
      case "OXYGEN_GENERATOR":
        return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="12" r="4" fill="currentColor" fill-opacity="0.15"/><circle cx="15.5" cy="12" r="4" fill="currentColor" fill-opacity="0.15"/><circle cx="8.5" cy="12" r="4"/><circle cx="15.5" cy="12" r="4"/><path d="M5 19h14"/></svg>`;
      case "POWER_GENERATOR":
        return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><polygon points="12,3 19,8 19,16 12,21 5,16 5,8" fill="currentColor" fill-opacity="0.15"/><polygon points="12,3 19,8 19,16 12,21 5,16 5,8"/><path d="M13 7 9 13h4l-1 4 4-6h-4l1-4Z" fill="currentColor" stroke="none"/></svg>`;
      case "RESEARCH_LAB":
        return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 16a7 7 0 0 1 11-9L9 14"/><path d="m14 9 4-4M18 5h-2M18 5v2M7 19h10l-1-3H8l-1 3Z"/></svg>`;
      case "MEDICAL_CENTER":
        return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="2" fill="currentColor" fill-opacity="0.15"/><rect x="4" y="5" width="16" height="14" rx="2"/><path d="M12 8.5v7M8.5 12h7" stroke-width="2.2"/></svg>`;
      case "RECREATION_CENTER":
      default:
        return `<svg width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><polygon points="12,4 19,9 19,19 5,19 5,9" fill="currentColor" fill-opacity="0.15"/><polygon points="12,4 19,9 19,19 5,19 5,9"/><circle cx="12" cy="13" r="2.6"/></svg>`;
    }
  }

  const stateStore = {
    envelope: null,
    prevValues: {},
    selectedTile: { x: 4, y: 4 },
    activeTab: "buildings",
    isPreview: false,
    isBusy: false,
    engineReady: false,
    planetModeTarget: 0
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
      if (p < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  /* =========================================================
     BOOT LOADER & CHOREOGRAPHED CURTAIN TRANSITION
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
        setTimeout(() => loader.classList.add("is-done"), 110);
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
     WEBGL1 GLSL EXOPLANET NOVA-7 + STARFIELD SHADER (WITH 2D FALLBACK)
  ========================================================= */
  function initPlanetCanvas() {
    const canvas = el("gl-canvas");
    if (!canvas) return;

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let modeCurrent = 0;

    window.addEventListener("pointermove", (e) => {
      mouse.tx = e.clientX / Math.max(1, window.innerWidth);
      mouse.ty = e.clientY / Math.max(1, window.innerHeight);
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

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = p * 2.07 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        float aspect = uRes.x / max(1.0, uRes.y);
        vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);

        // Deep cosmos base + subtle nebula
        vec3 space = vec3(0.012, 0.022, 0.045);
        float neb = fbm(p * 1.4 + vec2(uTime * 0.01, -uTime * 0.008));
        space += vec3(0.0, 0.045, 0.085) * smoothstep(0.35, 0.9, neb);

        // Crisp multi-layer stars
        vec2 starUv = p * 42.0 + (uMouse - 0.5) * 0.35;
        vec2 sg = floor(starUv);
        vec2 sf = fract(starUv) - 0.5;
        float sr = hash21(sg);
        if (sr > 0.92) {
          float d = length(sf);
          float tw = 0.65 + 0.35 * sin(uTime * 2.2 + sr * 40.0);
          space += vec3(0.7, 0.92, 1.0) * smoothstep(0.14, 0.01, d) * tw * 0.9;
        }

        // Planet placement: Hero right side when uMode=0, lower-right horizon dimmed when uMode=1
        vec2 centerMenu = vec2(aspect > 1.05 ? 0.34 * aspect : 0.0, aspect > 1.05 ? 0.0 : -0.18);
        vec2 centerDash = vec2(0.42 * aspect, -0.44);
        vec2 center = mix(centerMenu, centerDash, uMode) + (uMouse - 0.5) * vec2(-0.045, 0.035);
        float radius = mix(aspect > 1.05 ? 0.35 : 0.25, 0.54, uMode);

        vec2 dVec = p - center;
        float dist = length(dVec);

        // Outer Rayleigh atmosphere halo
        float halo = exp(-max(0.0, dist - radius) * 9.5);
        space += vec3(0.02, 0.58, 0.88) * halo * mix(0.62, 0.22, uMode);

        if (dist < radius) {
          float z = sqrt(max(0.0, radius * radius - dist * dist));
          vec3 N = normalize(vec3(dVec, z));
          float spin = uTime * 0.055;
          float lon = atan(N.x, N.z) + spin;
          float lat = asin(clamp(N.y, -1.0, 1.0));
          vec2 sphereUv = vec2(lon * 1.4, lat * 2.6);

          float terrain = fbm(sphereUv * 2.2);
          float craters = fbm(sphereUv * 7.5 + 3.1);
          float clouds = fbm(sphereUv * 3.0 + vec2(uTime * 0.025, 0.0));

          // Basalt plains, oxidized iron ridges, cryo-basins
          vec3 colBasalt = vec3(0.055, 0.095, 0.16);
          vec3 colRegolith = vec3(0.16, 0.24, 0.34);
          vec3 colOre = vec3(0.38, 0.27, 0.16);
          vec3 surf = mix(colBasalt, colRegolith, smoothstep(0.32, 0.68, terrain));
          surf = mix(surf, colOre, smoothstep(0.62, 0.82, craters) * 0.65);

          // Thin high-altitude ice clouds
          surf = mix(surf, vec3(0.68, 0.90, 1.0), smoothstep(0.58, 0.85, clouds) * 0.24);

          vec3 L = normalize(vec3(-0.72, 0.42, 0.55));
          float diff = max(dot(N, L), 0.0);
          float terminator = smoothstep(-0.08, 0.22, dot(N, L));

          // Colony night-side beacon clusters on dark hemisphere
          float cityMask = smoothstep(0.75, 0.88, fbm(sphereUv * 9.0 + 11.4)) * (1.0 - terminator);
          vec3 nightLights = vec3(1.0, 0.68, 0.2) * cityMask * 0.85;

          float fresnel = pow(1.0 - max(dot(N, vec3(0.0, 0.0, 1.0)), 0.0), 3.0);
          vec3 rim = vec3(0.0, 0.85, 1.0) * fresnel * (0.45 + 0.65 * terminator);

          vec3 planetCol = surf * (0.08 + 1.15 * diff) + rim + nightLights;
          space = mix(space, planetCol, 0.96);
        }

        // Dim background smoothly during active gameplay dashboard so HUD contrast stays crystal clear
        space *= mix(1.0, 0.32, uMode);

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
      if (prefersReducedMotion()) draw(0);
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
      grad.addColorStop(0, "#24577a");
      grad.addColorStop(0.65, "#0d2238");
      grad.addColorStop(0.85, "#040b16");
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
     API DISPATCH & GAME HELPERS (100% C11 BACKEND)
  ========================================================= */
  function getBuildingCost(typeId) {
    const costs = stateStore.envelope && stateStore.envelope.buildingCosts;
    if (Array.isArray(costs) && costs[typeId] !== undefined) {
      return costs[typeId];
    }
    return BUILDING_TYPES[typeId] ? BUILDING_TYPES[typeId].defaultCost : 0;
  }

  function getBuildingTypeKey(typeName) {
    if (BUILDING_TYPES.some((t) => t.key === typeName)) return typeName;
    return "HABITAT";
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
    const entries = [
      { kind: "PLAIN", label: "Plain", cls: "tone-sky" },
      { kind: "WATER_SOURCE", label: "Water", cls: "tone-cyan" },
      { kind: "MINERAL_DEPOSIT", label: "Mineral", cls: "tone-amber" },
      { kind: "ROCKY", label: "Rocky", cls: "" },
      { kind: "FRONTIER", label: "Frontier", cls: "tone-amber" },
      { kind: "FOG", label: "Unexplored", cls: "" }
    ];
    legend.innerHTML = entries.map((e) => `
      <span class="legend-item ${e.cls}">
        ${getTerrainSvg(e.kind, 14)}
        <span>${e.label}</span>
      </span>
    `).join("");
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
          contentHtml = getTerrainSvg(frontier ? "FRONTIER" : "FOG", 18);
          btn.title = `(${x}, ${y}) ${frontier ? "FRONTIER — SIAP DIEKSPLORASI" : "UNEXPLORED"}`;
        } else if (tile.buildingId !== -1 && buildingById.has(tile.buildingId)) {
          const b = buildingById.get(tile.buildingId);
          const online = b.isActive && b.health > 0;
          const bKey = getBuildingTypeKey(b.type);
          classes += online ? " tile--built-ok" : " tile--built-off";
          contentHtml = `
            ${getBuildingSvg(bKey, 20)}
            <span class="tile-led ${online ? "tile-led--on" : "tile-led--off"}"></span>
            <span class="tile-hp"><span class="tile-hp__fill" style="width:${b.health}%"></span></span>
          `;
          btn.title = `(${x}, ${y}) ${b.name} L${b.level} (${b.health}% HP)`;
        } else {
          switch (tile.type) {
            case "WATER_SOURCE":
              classes += " tile--water";
              contentHtml = getTerrainSvg("WATER_SOURCE", 19);
              break;
            case "MINERAL_DEPOSIT":
              classes += " tile--mineral";
              contentHtml = getTerrainSvg("MINERAL_DEPOSIT", 19);
              break;
            case "ROCKY":
              classes += " tile--rocky";
              contentHtml = getTerrainSvg("ROCKY", 19);
              break;
            default:
              classes += " tile--plain";
              contentHtml = getTerrainSvg("PLAIN", 18);
              break;
          }
          btn.title = `(${x}, ${y}) ${tile.type}`;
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
      const bKey = getBuildingTypeKey(building.type);
      box.innerHTML = `
        <div class="inspector-head">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="building-card__icon">${getBuildingSvg(bKey, 20)}</span>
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

    if (tile.type === "ROCKY") {
      box.innerHTML = `
        <div class="inspector-head">
          <div>
            <p class="inspector-title font-mono-tabular">SECTOR (${x}, ${y}) &mdash; ROCKY BASALT</p>
            <p class="inspector-sub">Permukaan berbatu padat; konstruksi gedung tidak diizinkan oleh engine C11.</p>
          </div>
        </div>
      `;
      return;
    }

    const materialAvail = game.resources.material;
    box.innerHTML = `
      <div class="inspector-head">
        <div>
          <p class="inspector-title font-mono-tabular">SECTOR (${x}, ${y}) &mdash; ${tile.type}</p>
          <p class="inspector-sub">Klik blueprint di bawah untuk langsung mendirikan struktur.</p>
        </div>
        <span class="inspector-badge font-mono-tabular">CLEAR FOR BUILD</span>
      </div>
      <div class="blueprint-grid">
        ${BUILDING_TYPES.map((t) => {
          const cost = getBuildingCost(t.id);
          const affordable = materialAvail >= cost;
          return `
            <button type="button" class="blueprint-card" data-build-type="${t.id}" title="${t.name} (${cost} Material)">
              <span class="blueprint-card__icon">${getBuildingSvg(t.key, 19)}</span>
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
          <span>Pilih sektor kosong pada peta 10&times;10 di sebelah kiri, lalu klik salah satu kartu Blueprint konstruksi.</span>
        </div>
      `;
      return;
    }

    panel.innerHTML = `
      <div class="building-list">
        ${game.buildings.map((b) => {
          const online = b.isActive && b.health > 0;
          const bKey = getBuildingTypeKey(b.type);
          const hpClass = b.health > 60 ? "bg-emerald" : b.health > 30 ? "bg-amber" : "bg-rose";
          return `
            <article class="building-card">
              <div class="building-card__head">
                <span class="building-card__icon">${getBuildingSvg(bKey, 20)}</span>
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
        <span>Manifest awak: <strong class="font-mono-tabular" style="color:#fff;">${game.statistics.alivePopulation}</strong> hidup dari ${game.colonists.length}</span>
        <button id="btn-sort-health" class="fui-btn fui-btn--secondary fui-btn--compact" type="button">
          Sort Kesehatan Kritis
        </button>
      </div>
      <div class="table-scroll">
        <table class="crew-table">
          <thead>
            <tr>
              <th>Colonist</th>
              <th>Health</th>
              <th>Morale</th>
              <th>Prod</th>
              <th>Role Assignment</th>
            </tr>
          </thead>
          <tbody>
            ${game.colonists.map((c) => `
              <tr class="${c.isAlive ? "" : "is-dead"}">
                <td>
                  <strong style="color:#fff;">${escapeHtml(c.name)}</strong>
                  <span class="font-mono-tabular" style="color:var(--muted);font-size:10px;">#${c.id}</span>
                </td>
                <td>
                  <div style="display:flex;align-items:center;gap:8px;">
                    <span class="hp-track" style="width:52px;"><span class="hp-fill ${c.health < 50 ? "bg-rose" : "bg-emerald"}" style="width:${c.health}%"></span></span>
                    <span class="font-mono-tabular ${c.health < 50 ? "tone-rose" : "tone-emerald"}">${c.health}%</span>
                  </div>
                </td>
                <td class="font-mono-tabular tone-cyan">${c.morale}%</td>
                <td class="font-mono-tabular tone-amber">${c.productivity}</td>
                <td>
                  <select data-cid="${c.id}" aria-label="Pekerjaan ${escapeHtml(c.name)}" ${c.isAlive ? "" : "disabled"} class="job-select">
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
          Kirim tim kolonis ke sektor yang bersebelahan langsung dengan wilayah terbuka. Deposit mineral dan sumber air memberi bonus suplai; medan berbatu memiliki risiko cedera awak.
        </p>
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
      ["Days Survived", `${s.daysSurvived} Sol`, ""],
      ["Alive Population", `${s.alivePopulation} / ${game.colonists.length}`, "tone-emerald"],
      ["Total Deaths", `${s.totalDeaths}`, s.totalDeaths > 0 ? "tone-rose" : ""],
      ["Active Structures", `${s.activeBuildings} / ${s.totalBuildings}`, "tone-cyan"],
      ["Surface Explored", `${s.exploredTiles} / 100 tiles`, "tone-sky"],
      ["Expeditions Sent", `${s.totalExplorations}`, "tone-amber"],
      ["Techs Unlocked", `${s.unlockedTechnologies} / ${game.technologies.length}`, "tone-violet"],
      ["Colony Score", `${s.score} pts`, "tone-amber"]
    ];

    el("tab-statistics").innerHTML = `
      <div class="stats-grid">
        ${rows.map(([label, val, tone]) => `
          <div class="stat-card">
            <span class="stat-card__label">${label}</span>
            <strong class="stat-card__val font-mono-tabular ${tone}">${val}</strong>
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
