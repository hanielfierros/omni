/**
 * DOMINIUS — OMNI Maintenance ERP
 * Interactive main shell (SPA)
 * Platform language: English
 * Department of Applied Aeronautical Engineering
 */
(function () {
  "use strict";

  const MODULES = window.DOMINIUS_MODULES || [];
  const ICO = window.DOMINIUS_ICONS || { get: () => "" };

  const STORAGE_THEME = "dominius-theme";
  const STORAGE_SIDEBAR = "dominius-sidebar-hidden";
  const STORAGE_RECENT = "dominius-recent";

  const state = {
    view: "home",
    moduleId: null,
    submoduleId: null,
    sidebarHidden: localStorage.getItem(STORAGE_SIDEBAR) === "1",
    searchQuery: "",
    sidebarFilter: "",
  };

  const els = {};

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    cacheEls();
    applyTheme(localStorage.getItem(STORAGE_THEME) || detectPreferredTheme());
    applySidebarHidden(state.sidebarHidden);
    renderSidebar();
    bindGlobalEvents();
    startClock();
    startTicker();
    navigateHome(false);
    toast("DOMINIUS ready — main structure loaded", 2800);
  }

  function cacheEls() {
    els.app = document.getElementById("app");
    els.sidebar = document.getElementById("sidebar");
    els.moduleNav = document.getElementById("moduleNav");
    els.main = document.getElementById("mainContent");
    els.searchInput = document.getElementById("globalSearch");
    els.searchResults = document.getElementById("searchResults");
    els.sidebarFilter = document.getElementById("sidebarFilter");
    els.themeBtn = document.getElementById("themeToggle");
    els.sidebarHideBtn = document.getElementById("sidebarHideBtn");
    els.sidebarShowBtn = document.getElementById("sidebarShowBtn");
    els.headerSidebarBtn = document.getElementById("sidebarToggle");
    els.menuToggle = document.getElementById("menuToggle");
    els.clockTime = document.getElementById("clockTime");
    els.clockDate = document.getElementById("clockDate");
    els.tickerTrack = document.getElementById("tickerTrack");
    els.toastHost = document.getElementById("toastHost");
    els.brand = document.getElementById("brandBtn");
    els.overlay = document.getElementById("overlay");
  }

  function icon(name) {
    return ICO.get(name);
  }

  /* ---------- Theme ---------- */
  function detectPreferredTheme() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_THEME, theme);
    if (els.themeBtn) {
      els.themeBtn.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
      els.themeBtn.innerHTML = theme === "dark" ? icon("sun") : icon("moon");
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(current === "dark" ? "light" : "dark");
    toast(current === "dark" ? "Light mode on" : "Dark mode on");
  }

  /* ---------- Sidebar hide / show (full width for submodules) ---------- */
  function applySidebarHidden(hidden) {
    state.sidebarHidden = hidden;
    els.app.classList.toggle("sidebar-hidden", hidden);
    localStorage.setItem(STORAGE_SIDEBAR, hidden ? "1" : "0");
    updateSidebarButtons();
  }

  function hideSidebar() {
    // On mobile, close drawer; on desktop, fully hide for workspace
    if (window.matchMedia("(max-width: 860px)").matches) {
      toggleMobileSidebar(false);
      return;
    }
    applySidebarHidden(true);
    toast("Modules panel hidden — more workspace available");
  }

  function showSidebar() {
    applySidebarHidden(false);
    if (window.matchMedia("(max-width: 860px)").matches) {
      toggleMobileSidebar(true);
    }
    toast("Modules panel visible");
  }

  function toggleSidebar() {
    if (window.matchMedia("(max-width: 860px)").matches) {
      toggleMobileSidebar();
      return;
    }
    if (state.sidebarHidden) showSidebar();
    else hideSidebar();
  }

  function updateSidebarButtons() {
    if (els.sidebarHideBtn) {
      els.sidebarHideBtn.title = "Hide modules panel";
      els.sidebarHideBtn.setAttribute("aria-label", "Hide modules panel");
      els.sidebarHideBtn.innerHTML = icon("chevronLeft");
    }
    if (els.sidebarShowBtn) {
      els.sidebarShowBtn.classList.toggle("visible", state.sidebarHidden);
      els.sidebarShowBtn.title = "Show modules panel";
      els.sidebarShowBtn.setAttribute("aria-label", "Show modules panel");
      els.sidebarShowBtn.innerHTML = icon("panelShow") || icon("chevronRight");
    }
    if (els.headerSidebarBtn) {
      els.headerSidebarBtn.title = state.sidebarHidden
        ? "Show modules panel (Ctrl+B)"
        : "Hide modules panel (Ctrl+B)";
      els.headerSidebarBtn.innerHTML = state.sidebarHidden
        ? icon("panelShow")
        : icon("panelLeft");
    }
  }

  function toggleMobileSidebar(force) {
    const open =
      typeof force === "boolean" ? force : !els.app.classList.contains("sidebar-open");
    els.app.classList.toggle("sidebar-open", open);
  }

  /* ---------- Sidebar render ---------- */
  function renderSidebar() {
    const q = (state.sidebarFilter || "").trim().toLowerCase();
    const frag = document.createDocumentFragment();

    MODULES.forEach((mod) => {
      const matchMod =
        !q ||
        mod.name.toLowerCase().includes(q) ||
        mod.short.toLowerCase().includes(q) ||
        String(mod.number).includes(q) ||
        mod.submodules.some((s) => s.name.toLowerCase().includes(q));

      if (!matchMod) return;

      const item = document.createElement("div");
      item.className = "module-item";
      item.dataset.moduleId = mod.id;
      if (state.moduleId === mod.id) item.classList.add("open");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "module-btn" + (state.moduleId === mod.id ? " active" : "");
      btn.dataset.moduleId = mod.id;
      btn.title = mod.name;
      btn.innerHTML = `
        <span class="module-icon" style="background:${mod.color}">
          <span class="module-icon-svg">${icon(mod.icon)}</span>
          <span class="module-icon-num">${String(mod.number).padStart(2, "0")}</span>
        </span>
        <span class="module-meta">
          <span class="module-name">${escapeHtml(mod.short)}</span>
          <span class="module-count">${mod.submodules.length} submodule${mod.submodules.length === 1 ? "" : "s"}</span>
        </span>
        <span class="module-chevron">${icon("chevronRight")}</span>
      `;
      btn.addEventListener("click", (e) => {
        ripple(e.currentTarget, e);
        document.querySelectorAll(".module-item.open").forEach((el) => {
          if (el !== item) el.classList.remove("open");
        });
        item.classList.add("open");
        openModule(mod.id);
      });

      const subList = document.createElement("div");
      subList.className = "submodule-list";
      mod.submodules.forEach((sub) => {
        if (
          q &&
          !mod.name.toLowerCase().includes(q) &&
          !mod.short.toLowerCase().includes(q) &&
          !String(mod.number).includes(q) &&
          !sub.name.toLowerCase().includes(q)
        ) {
          return;
        }
        const sbtn = document.createElement("button");
        sbtn.type = "button";
        sbtn.className =
          "submodule-btn" + (state.submoduleId === sub.id ? " active" : "");
        sbtn.innerHTML = `
          <span class="sub-ico">${icon(sub.icon || mod.icon)}</span>
          <span class="sub-label">${escapeHtml(sub.name)}</span>
        `;
        sbtn.title = sub.description;
        sbtn.addEventListener("click", (e) => {
          e.stopPropagation();
          openSubmodule(mod.id, sub.id);
          if (window.matchMedia("(max-width: 860px)").matches) toggleMobileSidebar(false);
        });
        subList.appendChild(sbtn);
      });

      item.appendChild(btn);
      item.appendChild(subList);
      frag.appendChild(item);
    });

    els.moduleNav.innerHTML = "";
    els.moduleNav.appendChild(frag);
  }

  /* ---------- Navigation ---------- */
  function navigateHome(notify) {
    state.view = "home";
    state.moduleId = null;
    state.submoduleId = null;
    els.main.classList.remove("mgmt-main", "fw-main", "insp-main", "rp-main", "pe-main", "prod-main", "lm-main", "bm-main", "pm-main", "cm-main", "pend-main", "qa-main", "sms-main", "op-main", "tr-main", "lic-main", "wh-main", "doc-main", "rc-main", "fl-main");
    renderSidebar();
    renderHome();
    if (notify !== false) toast("Main dashboard");
    if (window.matchMedia("(max-width: 860px)").matches) toggleMobileSidebar(false);
  }

  function openModule(moduleId) {
    const mod = MODULES.find((m) => m.id === moduleId);
    if (!mod) return;
    state.view = "module";
    state.moduleId = moduleId;
    state.submoduleId = null;
    pushRecent({ type: "module", id: moduleId, label: mod.name });
    renderSidebar();
    els.main.classList.remove("mgmt-main", "fw-main", "insp-main", "rp-main", "pe-main", "prod-main", "lm-main", "bm-main", "pm-main", "cm-main", "pend-main", "qa-main", "sms-main", "op-main", "tr-main", "lic-main", "wh-main", "doc-main", "rc-main", "fl-main");
    if (moduleId === "m01" && window.DOMINIUS_MANAGEMENT?.renderModuleHome) {
      window.DOMINIUS_MANAGEMENT.renderModuleHome(els.main);
    } else if (moduleId === "m02" && window.DOMINIUS_FLIGHT_WATCH?.renderModuleHome) {
      window.DOMINIUS_FLIGHT_WATCH.renderModuleHome(els.main);
    } else if (moduleId === "m03" && window.DOMINIUS_PLANNING_EXTRA_UI?.renderModuleHome) {
      window.DOMINIUS_PLANNING_EXTRA_UI.renderModuleHome(els.main);
    } else if (moduleId === "m03" && window.DOMINIUS_RESOURCE?.renderModuleHome) {
      window.DOMINIUS_RESOURCE.renderModuleHome(els.main);
    } else if (moduleId === "m03" && window.DOMINIUS_INSPECTION?.renderModuleHome) {
      window.DOMINIUS_INSPECTION.renderModuleHome(els.main);
    } else if (moduleId === "m04" && window.DOMINIUS_PRODUCTION_UI?.renderModuleHome) {
      window.DOMINIUS_PRODUCTION_UI.renderModuleHome(els.main);
    } else if (moduleId === "m05" && window.DOMINIUS_LINE_MX?.renderModuleHome) {
      window.DOMINIUS_LINE_MX.renderModuleHome(els.main);
    } else if (moduleId === "m06" && window.DOMINIUS_BASE_MX?.renderModuleHome) {
      window.DOMINIUS_BASE_MX.renderModuleHome(els.main);
    } else if (moduleId === "m07" && window.DOMINIUS_PREVENTIVE?.renderModuleHome) {
      window.DOMINIUS_PREVENTIVE.renderModuleHome(els.main);
    } else if (moduleId === "m08" && window.DOMINIUS_CORRECTIVE?.renderModuleHome) {
      window.DOMINIUS_CORRECTIVE.renderModuleHome(els.main);
    } else if (
      (moduleId === "m09" || moduleId === "m10" || moduleId === "m31" || moduleId === "m32") &&
      window.DOMINIUS_PENDING?.renderHomeFor
    ) {
      window.DOMINIUS_PENDING.renderHomeFor(moduleId, els.main);
    } else if (moduleId === "m12" && window.DOMINIUS_QA?.renderModuleHome) {
      window.DOMINIUS_QA.renderModuleHome(els.main);
    } else if (moduleId === "m13" && window.DOMINIUS_SMS?.renderModuleHome) {
      window.DOMINIUS_SMS.renderModuleHome(els.main);
    } else if (moduleId === "m14" && window.DOMINIUS_OPERABILITY?.renderModuleHome) {
      window.DOMINIUS_OPERABILITY.renderModuleHome(els.main);
    } else if (moduleId === "m15" && window.DOMINIUS_TRAINING?.renderModuleHome) {
      window.DOMINIUS_TRAINING.renderModuleHome(els.main);
    } else if (moduleId === "m16" && window.DOMINIUS_LICENSES?.renderModuleHome) {
      window.DOMINIUS_LICENSES.renderModuleHome(els.main);
    } else if (moduleId === "m17" && window.DOMINIUS_WAREHOUSE?.renderModuleHome) {
      window.DOMINIUS_WAREHOUSE.renderModuleHome(els.main);
    } else if (moduleId === "m20" && window.DOMINIUS_DOCS?.renderModuleHome) {
      window.DOMINIUS_DOCS.renderModuleHome(els.main);
    } else if (moduleId === "m21" && window.DOMINIUS_RECORDS?.renderModuleHome) {
      window.DOMINIUS_RECORDS.renderModuleHome(els.main);
    } else if (moduleId === "m26" && window.DOMINIUS_FAILURES?.renderModuleHome) {
      window.DOMINIUS_FAILURES.renderModuleHome(els.main);
    } else {
      renderModule(mod);
    }
    highlightSidebar();
  }

  function openSubmodule(moduleId, submoduleId) {
    const mod = MODULES.find((m) => m.id === moduleId);
    if (!mod) return;
    const sub = mod.submodules.find((s) => s.id === submoduleId);
    if (!sub) return;
    state.view = "submodule";
    state.moduleId = moduleId;
    state.submoduleId = submoduleId;
    pushRecent({
      type: "submodule",
      moduleId,
      id: submoduleId,
      label: `${mod.short} · ${sub.name}`,
    });
    renderSidebar();
    renderSubmodule(mod, sub);
    highlightSidebar();
  }

  function highlightSidebar() {
    document.querySelectorAll(".module-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.moduleId === state.moduleId);
    });
  }

  /* ---------- Views ---------- */
  function renderHome() {
    const totalSubs = MODULES.reduce((a, m) => a + m.submodules.length, 0);
    const recent = getRecent();

    els.main.innerHTML = `
      <div class="main-inner" id="viewRoot">
        <div class="breadcrumb">
          <span class="bc-ico">${icon("home")}</span>
          <span>DOMINIUS</span>
          <span class="sep">/</span>
          <span>Main Dashboard</span>
        </div>

        <div class="page-header">
          <div>
            <h1 class="page-title">Main Dashboard</h1>
            <p class="page-subtitle">
              <strong>DOMINIUS</strong> Maintenance ERP — OMNI. Main structure is ready.
              Select a module from the left panel or from the cards below. Submodule features
              will be enabled step by step.
            </p>
          </div>
          <span class="pill"><span class="status-dot"></span> System online</span>
        </div>

        <div class="quick-actions">
          <button class="btn btn-primary" id="btnExplore">
            <span class="btn-ico">${icon("grid")}</span> Explore modules
          </button>
          <button class="btn" id="btnThemeQuick">
            <span class="btn-ico">${icon("moon")}</span> Toggle theme
          </button>
          <button class="btn" id="btnShowSidebar">
            <span class="btn-ico">${icon("panelShow")}</span> Show modules panel
          </button>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-icon">${icon("layers")}</div>
            <div class="kpi-label">Modules</div>
            <div class="kpi-value" data-count="${MODULES.length}">0</div>
            <div class="kpi-trend">Full catalog</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-icon">${icon("folder")}</div>
            <div class="kpi-label">Submodules</div>
            <div class="kpi-value" data-count="${totalSubs}">0</div>
            <div class="kpi-trend">Functional routes</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-icon">${icon("engineering")}</div>
            <div class="kpi-label">Area</div>
            <div class="kpi-value kpi-text">Engineering</div>
            <div class="kpi-trend">Maintenance</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-icon">${icon("digital")}</div>
            <div class="kpi-label">Platform</div>
            <div class="kpi-value kpi-text">DOMINIUS</div>
            <div class="kpi-trend">OMNI · MRO ERP</div>
          </div>
        </div>

        <h2 class="section-title"><span class="sec-ico">${icon("grid")}</span> ERP Modules</h2>
        <div class="module-grid" id="homeModuleGrid"></div>

        ${
          recent.length
            ? `<h2 class="section-title" style="margin-top:28px"><span class="sec-ico">${icon("clock")}</span> Recent access</h2>
               <div class="quick-actions" id="recentList"></div>`
            : ""
        }
      </div>
    `;

    const grid = document.getElementById("homeModuleGrid");
    MODULES.forEach((mod) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "module-card";
      card.innerHTML = `
        <span class="card-icon-row">
          <span class="num" style="background:${mod.color}">
            <span class="num-ico">${icon(mod.icon)}</span>
          </span>
          <span class="num-badge">${String(mod.number).padStart(2, "0")}</span>
        </span>
        <h3>${escapeHtml(mod.name)}</h3>
        <p>${escapeHtml(mod.description)}</p>
        <div class="foot">
          <span>${icon("folder")} ${mod.submodules.length} submodules</span>
          <span class="foot-go">Open ${icon("arrowRight")}</span>
        </div>
      `;
      card.addEventListener("click", (e) => {
        ripple(card, e);
        openModule(mod.id);
      });
      grid.appendChild(card);
    });

    document.getElementById("btnExplore")?.addEventListener("click", () => {
      showSidebar();
      toast("Use the left panel to navigate");
    });
    document.getElementById("btnThemeQuick")?.addEventListener("click", toggleTheme);
    document.getElementById("btnShowSidebar")?.addEventListener("click", showSidebar);

    const recentList = document.getElementById("recentList");
    if (recentList) {
      recent.forEach((r) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn";
        b.innerHTML = `<span class="btn-ico">${icon(r.type === "module" ? "layers" : "folder")}</span> ${escapeHtml(r.label)}`;
        b.addEventListener("click", () => {
          if (r.type === "module") openModule(r.id);
          else openSubmodule(r.moduleId, r.id);
        });
        recentList.appendChild(b);
      });
    }

    animateCounters();
  }

  function renderModule(mod) {
    els.main.innerHTML = `
      <div class="main-inner" id="viewRoot">
        <div class="breadcrumb">
          <button type="button" data-nav="home">${icon("home")} Dashboard</button>
          <span class="sep">/</span>
          <span>Module ${mod.number}</span>
        </div>

        <div class="page-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:${mod.color}">${icon(mod.icon)}</span>
            <div>
              <h1 class="page-title">${escapeHtml(mod.name)}</h1>
              <p class="page-subtitle">${escapeHtml(mod.description)}</p>
            </div>
          </div>
          <span class="pill">${icon(mod.icon)} Module ${String(mod.number).padStart(2, "0")} · ${mod.submodules.length} submodules</span>
        </div>

        <div class="workspace-actions">
          <button type="button" class="btn" id="btnHideForWork">
            <span class="btn-ico">${icon("chevronLeft")}</span> Hide modules panel
          </button>
        </div>

        <div class="placeholder-panel" style="margin-bottom:18px">
          <h3>${icon("layers")} Module structure</h3>
          <p>
            This is the container view for the module. Each card opens a submodule.
            Detailed functionality will be built in later steps.
          </p>
          <div class="status-row">
            <span class="status-chip"><span class="status-dot"></span> Navigation active</span>
            <span class="status-chip">ID: ${mod.id}</span>
            <span class="status-chip">Status: Structure ready</span>
          </div>
        </div>

        <h2 class="section-title"><span class="sec-ico">${icon("folder")}</span> Submodules</h2>
        <div class="submodule-grid" id="subGrid"></div>
      </div>
    `;

    els.main.querySelector('[data-nav="home"]')?.addEventListener("click", () => navigateHome());
    document.getElementById("btnHideForWork")?.addEventListener("click", hideSidebar);

    const grid = document.getElementById("subGrid");
    mod.submodules.forEach((sub) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "submodule-card";
      card.innerHTML = `
        <span class="sub-card-icon" style="color:${mod.color};background:${mod.color}22">${icon(sub.icon || mod.icon)}</span>
        <h4>${escapeHtml(sub.name)}</h4>
        <p>${escapeHtml(sub.description)}</p>
        <span class="tag">${icon("arrowRight")} Open submodule</span>
      `;
      card.addEventListener("click", (e) => {
        ripple(card, e);
        openSubmodule(mod.id, sub.id);
      });
      grid.appendChild(card);
    });
  }

  function renderSubmodule(mod, sub) {
    els.main.classList.remove("mgmt-main", "fw-main", "insp-main", "rp-main", "pe-main", "prod-main", "lm-main", "bm-main", "pm-main", "cm-main", "pend-main", "qa-main", "sms-main", "op-main", "tr-main", "lic-main", "wh-main", "doc-main", "rc-main", "fl-main");
    if (window.DOMINIUS_MANAGEMENT?.render) {
      const handled = window.DOMINIUS_MANAGEMENT.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_FLIGHT_WATCH?.render) {
      const handled = window.DOMINIUS_FLIGHT_WATCH.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_INSPECTION?.render) {
      const handled = window.DOMINIUS_INSPECTION.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_RESOURCE?.render) {
      const handled = window.DOMINIUS_RESOURCE.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_PLANNING_EXTRA_UI?.render) {
      const handled = window.DOMINIUS_PLANNING_EXTRA_UI.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_PRODUCTION_UI?.render) {
      const handled = window.DOMINIUS_PRODUCTION_UI.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_LINE_MX?.render) {
      const handled = window.DOMINIUS_LINE_MX.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_BASE_MX?.render) {
      const handled = window.DOMINIUS_BASE_MX.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_PREVENTIVE?.render) {
      const handled = window.DOMINIUS_PREVENTIVE.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_CORRECTIVE?.render) {
      const handled = window.DOMINIUS_CORRECTIVE.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_PENDING?.render) {
      const handled = window.DOMINIUS_PENDING.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_QA?.render) {
      const handled = window.DOMINIUS_QA.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_SMS?.render) {
      const handled = window.DOMINIUS_SMS.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_OPERABILITY?.render) {
      const handled = window.DOMINIUS_OPERABILITY.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_TRAINING?.render) {
      const handled = window.DOMINIUS_TRAINING.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_LICENSES?.render) {
      const handled = window.DOMINIUS_LICENSES.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_WAREHOUSE?.render) {
      const handled = window.DOMINIUS_WAREHOUSE.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_DOCS?.render) {
      const handled = window.DOMINIUS_DOCS.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_RECORDS?.render) {
      const handled = window.DOMINIUS_RECORDS.render(sub.id, els.main);
      if (handled) return;
    }
    if (window.DOMINIUS_FAILURES?.render) {
      const handled = window.DOMINIUS_FAILURES.render(sub.id, els.main);
      if (handled) return;
    }

    els.main.classList.remove("mgmt-main", "fw-main", "insp-main", "rp-main", "pe-main", "prod-main", "lm-main", "bm-main", "pm-main", "cm-main", "pend-main", "qa-main", "sms-main", "op-main", "tr-main", "lic-main", "wh-main", "doc-main", "rc-main", "fl-main");
    els.main.innerHTML = `
      <div class="main-inner" id="viewRoot">
        <div class="breadcrumb">
          <button type="button" data-nav="home">${icon("home")} Dashboard</button>
          <span class="sep">/</span>
          <button type="button" data-nav="module">${icon(mod.icon)} ${escapeHtml(mod.short)}</button>
          <span class="sep">/</span>
          <span>${escapeHtml(sub.name)}</span>
        </div>

        <div class="page-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:${mod.color}">${icon(sub.icon || mod.icon)}</span>
            <div>
              <h1 class="page-title">${escapeHtml(sub.name)}</h1>
              <p class="page-subtitle">${escapeHtml(sub.description)}</p>
            </div>
          </div>
          <span class="pill">${icon(mod.icon)} ${escapeHtml(mod.name)}</span>
        </div>

        <div class="workspace-actions">
          <button type="button" class="btn" id="btnHideForWork">
            <span class="btn-ico">${icon("chevronLeft")}</span> Hide modules panel
          </button>
          <button type="button" class="btn" id="btnShowForWork">
            <span class="btn-ico">${icon("panelShow")}</span> Show modules panel
          </button>
        </div>

        <div class="placeholder-panel">
          <h3>${icon("spark")} Submodule ready for development</h3>
          <p>
            You are inside <strong>${escapeHtml(sub.name)}</strong> of module
            <strong>${escapeHtml(mod.name)}</strong>.
          </p>
          <p>
            This screen is an interactive container of the main structure.
            When you provide the functionality for this submodule, it will be implemented here
            without changing the overall ERP navigation.
          </p>
          <ul>
            <li><strong>Module ID:</strong> ${mod.id}</li>
            <li><strong>Submodule ID:</strong> ${sub.id}</li>
            <li><strong>Module number:</strong> ${mod.number}</li>
            <li><strong>Software:</strong> DOMINIUS · OMNI</li>
          </ul>
          <div class="status-row">
            <button class="btn btn-primary" type="button" id="backToModule">
              ${icon("layers")} Back to module
            </button>
            <button class="btn" type="button" id="backHome">
              ${icon("home")} Main dashboard
            </button>
          </div>
        </div>
      </div>
    `;

    els.main.querySelector('[data-nav="home"]')?.addEventListener("click", () => navigateHome());
    els.main.querySelector('[data-nav="module"]')?.addEventListener("click", () => openModule(mod.id));
    document.getElementById("backToModule")?.addEventListener("click", () => openModule(mod.id));
    document.getElementById("backHome")?.addEventListener("click", () => navigateHome());
    document.getElementById("btnHideForWork")?.addEventListener("click", hideSidebar);
    document.getElementById("btnShowForWork")?.addEventListener("click", showSidebar);
  }

  /* ---------- Search ---------- */
  function runGlobalSearch(query) {
    const q = (query || "").trim().toLowerCase();
    state.searchQuery = q;
    if (!q) {
      els.searchResults.classList.remove("open");
      els.searchResults.innerHTML = "";
      return;
    }

    const hits = [];
    MODULES.forEach((mod) => {
      if (
        mod.name.toLowerCase().includes(q) ||
        mod.short.toLowerCase().includes(q) ||
        String(mod.number).includes(q)
      ) {
        hits.push({
          type: "module",
          mod,
          label: mod.name,
          detail: `Module ${mod.number}`,
          ico: mod.icon,
        });
      }
      mod.submodules.forEach((sub) => {
        if (sub.name.toLowerCase().includes(q) || sub.description.toLowerCase().includes(q)) {
          hits.push({
            type: "submodule",
            mod,
            sub,
            label: sub.name,
            detail: mod.name,
            ico: sub.icon || mod.icon,
          });
        }
      });
    });

    els.searchResults.innerHTML = "";
    if (!hits.length) {
      els.searchResults.innerHTML = `<div class="search-item" style="cursor:default"><strong>No results</strong><span>Try another term</span></div>`;
      els.searchResults.classList.add("open");
      return;
    }

    hits.slice(0, 20).forEach((hit) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "search-item";
      btn.innerHTML = `
        <span class="search-ico">${icon(hit.ico)}</span>
        <span class="search-text">
          <strong>${escapeHtml(hit.label)}</strong>
          <span>${escapeHtml(hit.detail)}</span>
        </span>
      `;
      btn.addEventListener("click", () => {
        if (hit.type === "module") openModule(hit.mod.id);
        else openSubmodule(hit.mod.id, hit.sub.id);
        els.searchResults.classList.remove("open");
        els.searchInput.value = "";
      });
      els.searchResults.appendChild(btn);
    });
    els.searchResults.classList.add("open");
  }

  /* ---------- Clock US Eastern ---------- */
  function startClock() {
    const tick = () => {
      try {
        const now = new Date();
        const time = new Intl.DateTimeFormat("en-US", {
          timeZone: "America/New_York",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }).format(now);
        const date = new Intl.DateTimeFormat("en-US", {
          timeZone: "America/New_York",
          weekday: "short",
          month: "short",
          day: "numeric",
        }).format(now);
        if (els.clockTime) els.clockTime.textContent = time;
        if (els.clockDate) els.clockDate.textContent = date + " · ET";
      } catch (e) {
        if (els.clockTime) els.clockTime.textContent = "--:--:--";
        if (els.clockDate) els.clockDate.textContent = "US Eastern";
      }
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Ticker: Management KPIs only ---------- */
  function kpiTraffic(value, target, higherIsBetter) {
    if (target == null || Number.isNaN(value)) return "yellow";
    if (higherIsBetter) {
      if (value >= target) return "green";
      if (value >= target * 0.95) return "yellow";
      return "red";
    }
    if (value <= target) return "green";
    if (value <= target * 1.1) return "yellow";
    return "red";
  }

  function tickerArrow(color) {
    if (color === "green") return '<span class="tk-arrow tk-up" aria-hidden="true">▲</span>';
    if (color === "red") return '<span class="tk-arrow tk-down" aria-hidden="true">▼</span>';
    return '<span class="tk-sq" aria-hidden="true">■</span>';
  }

  function startTicker() {
    const e = window.DOMINIUS_MGMT?.kpi?.executive;
    const items = e
      ? [
          { label: "Availability", value: e.availability.value + e.availability.unit, color: kpiTraffic(e.availability.value, e.availability.target, true), note: "tgt " + e.availability.target + "%" },
          { label: "MTBF", value: e.mtbf.value + " h", color: kpiTraffic(e.mtbf.value, e.mtbf.target, true), note: "tgt " + e.mtbf.target + " h" },
          { label: "MTTR", value: e.mttr.value + " h", color: kpiTraffic(e.mttr.value, e.mttr.target, false), note: "tgt " + e.mttr.target + " h" },
          { label: "OEE", value: e.oee.value + "%", color: kpiTraffic(e.oee.value, e.oee.target, true), note: "tgt " + e.oee.target + "%" },
          { label: "Open WOs", value: String(e.openWOs.value), color: kpiTraffic(e.openWOs.value, e.openWOs.target, false), note: "tgt ≤" + e.openWOs.target },
          { label: "Overdue PM", value: String(e.overduePM.value), color: e.overduePM.value <= 0 ? "green" : e.overduePM.value <= 10 ? "yellow" : "red", note: "tgt 0" },
          { label: "Critical CM", value: String(e.criticalCM.value), color: e.criticalCM.value <= 0 ? "green" : e.criticalCM.value <= 5 ? "yellow" : "red", note: "tgt 0" },
          { label: "Critical Spares Out", value: String(e.criticalSparesOut.value), color: e.criticalSparesOut.value <= 0 ? "green" : e.criticalSparesOut.value <= 3 ? "yellow" : "red", note: "tgt 0" },
          { label: "Monthly Mx Cost", value: "$" + Math.round(e.monthlyCost.value / 1000) + "k", color: kpiTraffic(e.monthlyCost.value, e.monthlyCost.target, false), note: "tgt $" + Math.round(e.monthlyCost.target / 1000) + "k" },
          { label: "Assets Up", value: e.assetsUp.value + "/" + e.assetsUp.total, color: e.assetsDown.value > 20 ? "red" : e.assetsDown.value > 10 ? "yellow" : "green", note: e.assetsDown.value + " down" },
          { label: "Lost Hours", value: e.lostHours.value + " h", color: kpiTraffic(e.lostHours.value, e.lostHours.target, false), note: "tgt " + e.lostHours.target + " h" },
          { label: "Active Alerts", value: String(e.activeAlerts.value), color: kpiTraffic(e.activeAlerts.value, e.activeAlerts.target, false), note: "tgt ≤" + e.activeAlerts.target },
          { label: "PM Compliance", value: (window.DOMINIUS_MGMT.kpi.preventive?.compliance ?? "—") + "%", color: kpiTraffic(window.DOMINIUS_MGMT.kpi.preventive?.compliance ?? 0, 96, true), note: "tgt 96%" },
          { label: "LOTO Compliance", value: (window.DOMINIUS_MGMT.kpi.safety?.lotoCompliance ?? "—") + "%", color: kpiTraffic(window.DOMINIUS_MGMT.kpi.safety?.lotoCompliance ?? 0, 99.5, true), note: "tgt 99.5%" },
        ]
      : [{ label: "KPI", value: "Loading…", color: "yellow", note: "Management data" }];

    const piece = items
      .map(
        (it) =>
          `<span class="ticker-item tk-${it.color}">${tickerArrow(it.color)}<span class="tk-label">${escapeHtml(it.label)}</span><span class="tk-val">${escapeHtml(it.value)}</span><span class="tk-note">${escapeHtml(it.note)}</span></span>`
      )
      .join("");
    // Duplicate track for seamless loop
    if (els.tickerTrack) els.tickerTrack.innerHTML = piece + piece;
  }

  /* ---------- Recent ---------- */
  function getRecent() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_RECENT) || "[]");
    } catch {
      return [];
    }
  }

  function pushRecent(entry) {
    const list = getRecent().filter((r) => r.label !== entry.label);
    list.unshift(entry);
    localStorage.setItem(STORAGE_RECENT, JSON.stringify(list.slice(0, 8)));
  }

  /* ---------- UI helpers ---------- */
  function toast(message, ms = 2200) {
    if (!els.toastHost) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    els.toastHost.appendChild(el);
    setTimeout(() => {
      el.classList.add("hide");
      setTimeout(() => el.remove(), 220);
    }, ms);
  }

  function ripple(target, event) {
    const rect = target.getBoundingClientRect();
    const circle = document.createElement("span");
    const size = Math.max(rect.width, rect.height);
    circle.className = "ripple";
    circle.style.width = circle.style.height = size + "px";
    circle.style.left = event.clientX - rect.left - size / 2 + "px";
    circle.style.top = event.clientY - rect.top - size / 2 + "px";
    if (getComputedStyle(target).position === "static") target.style.position = "relative";
    target.style.overflow = "hidden";
    target.appendChild(circle);
    setTimeout(() => circle.remove(), 600);
  }

  function animateCounters() {
    document.querySelectorAll("[data-count]").forEach((el) => {
      const end = Number(el.getAttribute("data-count")) || 0;
      const duration = 700;
      const start = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(end * eased));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- Events ---------- */
  function bindGlobalEvents() {
    els.themeBtn?.addEventListener("click", toggleTheme);
    els.sidebarHideBtn?.addEventListener("click", hideSidebar);
    els.sidebarShowBtn?.addEventListener("click", showSidebar);
    els.headerSidebarBtn?.addEventListener("click", toggleSidebar);
    els.menuToggle?.addEventListener("click", () => {
      if (state.sidebarHidden) applySidebarHidden(false);
      toggleMobileSidebar();
    });
    els.overlay?.addEventListener("click", () => toggleMobileSidebar(false));
    els.brand?.addEventListener("click", () => navigateHome());

    els.searchInput?.addEventListener("input", (e) => runGlobalSearch(e.target.value));
    els.searchInput?.addEventListener("focus", (e) => {
      if (e.target.value.trim()) runGlobalSearch(e.target.value);
    });
    document.addEventListener("click", (e) => {
      if (!els.searchResults.contains(e.target) && e.target !== els.searchInput) {
        els.searchResults.classList.remove("open");
      }
    });

    els.sidebarFilter?.addEventListener("input", (e) => {
      state.sidebarFilter = e.target.value;
      renderSidebar();
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        els.searchInput?.focus();
        els.searchInput?.select();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        toggleSidebar();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
        e.preventDefault();
        toggleTheme();
      }
      if (e.key === "Escape") {
        els.searchResults.classList.remove("open");
        toggleMobileSidebar(false);
      }
    });

    let touchX = null;
    document.addEventListener(
      "touchstart",
      (e) => {
        touchX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    document.addEventListener(
      "touchend",
      (e) => {
        if (touchX == null) return;
        const dx = e.changedTouches[0].screenX - touchX;
        if (touchX < 24 && dx > 60) {
          if (state.sidebarHidden) applySidebarHidden(false);
          toggleMobileSidebar(true);
        }
        if (dx < -60 && els.app.classList.contains("sidebar-open")) toggleMobileSidebar(false);
        touchX = null;
      },
      { passive: true }
    );
  }

  window.DOMINIUS = {
    openModule,
    openSubmodule,
    navigateHome,
    hideSidebar,
    showSidebar,
    toast,
    getModules: () => MODULES.slice(),
    getState: () => ({ ...state }),
  };
})();
