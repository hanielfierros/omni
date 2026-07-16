/**
 * DOMINIUS — Shell modules not fully wired
 * m09/m10: Pending to connect · m31/m32: Under construction · English only
 */
(function () {
  "use strict";

  const MODULE_STATUS = {
    m09: { badge: "Pending to connect", homeNote: "Submodules pending to connect", body: "This submodule is reserved in the DOMINIUS structure and is <strong>pending to connect</strong>. Functionality will be enabled when integration is configured." },
    m10: { badge: "Pending to connect", homeNote: "Submodules pending to connect", body: "This submodule is reserved in the DOMINIUS structure and is <strong>pending to connect</strong>. Functionality will be enabled when integration is configured." },
    m31: { badge: "Under construction", homeNote: "Under construction", body: "This module is <strong>under construction</strong>. The Engineering Assistant interface will be available in a future release." },
    m32: { badge: "Under construction", homeNote: "Under construction", body: "This module is <strong>under construction</strong>. Data entry forms will be available in a future release." },
  };

  function ico(n) {
    return (window.DOMINIUS_ICONS && window.DOMINIUS_ICONS.get(n)) || "";
  }
  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getMod(id) {
    const list = window.DOMINIUS_MODULES || [];
    return list.find((m) => m.id === id) || null;
  }

  function statusFor(moduleId) {
    return MODULE_STATUS[moduleId] || MODULE_STATUS.m31;
  }

  function pendingPanel(mod, sub) {
    const st = statusFor(mod.id);
    return `
      <div class="main-inner">
        <div class="breadcrumb">
          <button type="button" data-nav="home">${ico("home")} Dashboard</button>
          <span class="sep">/</span>
          <button type="button" data-nav="mod">${ico(mod.icon)} ${esc(mod.short)}</button>
          <span class="sep">/</span>
          <span>${esc(sub.name)}</span>
        </div>
        <div class="lm-construction" style="margin-top:32px">
          <span class="page-hero-icon" style="background:${mod.color}">${ico(sub.icon || mod.icon)}</span>
          <h1>${esc(sub.name)}</h1>
          <p class="lm-uc-badge">${esc(st.badge)}</p>
          <p class="page-subtitle">${st.body}</p>
          <p class="muted" style="margin:8px 0 16px">${esc(sub.description || "")}</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <button type="button" class="btn btn-primary" data-nav="mod">Back to ${esc(mod.short)}</button>
            <button type="button" class="btn" data-nav="home">Main dashboard</button>
          </div>
        </div>
      </div>`;
  }

  function bindNav(mainEl, moduleId) {
    mainEl.querySelectorAll("[data-nav]").forEach((b) => {
      b.onclick = () => {
        const n = b.getAttribute("data-nav");
        if (n === "home") window.DOMINIUS?.navigateHome?.();
        if (n === "mod") window.DOMINIUS?.openModule?.(moduleId);
      };
    });
  }

  function renderModuleHome(mainEl, moduleId) {
    const mod = getMod(moduleId);
    if (!mod || !MODULE_STATUS[moduleId]) return false;
    const st = statusFor(moduleId);
    mainEl.classList.add("mgmt-main", "pend-main");
    const cards = mod.submodules || [];
    mainEl.innerHTML = `
      <div class="main-inner">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:${mod.color}">${ico(mod.icon)}</span>
            <div>
              <h1 class="page-title">${esc(mod.name)}</h1>
              <p class="page-subtitle">${esc(mod.description)} · ${esc(st.homeNote)}</p>
            </div>
          </div>
        </div>
        <div class="module-grid">
          ${cards
            .map(
              (c) => `<button type="button" class="module-card" data-go="${c.id}">
              <span class="num" style="background:${mod.color}"><span class="num-ico">${ico(c.icon || mod.icon)}</span></span>
              <h3>${esc(c.name)}</h3>
              <p>${esc(c.description || st.badge)}</p>
              <div class="foot"><span>${esc(st.badge)}</span><span class="foot-go">${ico("arrowRight")}</span></div>
            </button>`
            )
            .join("")}
        </div>
      </div>`;
    mainEl.querySelectorAll("[data-go]").forEach((b) => {
      b.onclick = () => window.DOMINIUS?.openSubmodule(moduleId, b.getAttribute("data-go"));
    });
    return true;
  }

  function render(subId, mainEl) {
    const list = window.DOMINIUS_MODULES || [];
    for (const mod of list) {
      if (!MODULE_STATUS[mod.id]) continue;
      const sub = (mod.submodules || []).find((s) => s.id === subId);
      if (!sub) continue;
      mainEl.classList.add("mgmt-main", "pend-main");
      mainEl.innerHTML = pendingPanel(mod, sub);
      bindNav(mainEl, mod.id);
      return true;
    }
    return false;
  }

  function renderHomeFor(moduleId, mainEl) {
    if (!MODULE_STATUS[moduleId]) return false;
    return renderModuleHome(mainEl, moduleId);
  }

  window.DOMINIUS_PENDING = {
    render,
    renderHomeFor,
    moduleIds: Object.keys(MODULE_STATUS).reduce((a, k) => {
      a[k] = true;
      return a;
    }, {}),
  };
})();
