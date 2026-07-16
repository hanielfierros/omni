/**
 * DOMINIUS — Failure Investigation (m26) methodology checklists
 */
(function () {
  "use strict";
  const LS = "dominius-failures-v1";
  let root, state, D;
  function ico(n) {
    return (window.DOMINIUS_ICONS && window.DOMINIUS_ICONS.get(n)) || "";
  }
  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function load() {
    try {
      return JSON.parse(localStorage.getItem(LS) || "{}");
    } catch (_) {
      return {};
    }
  }
  function save(map) {
    localStorage.setItem(LS, JSON.stringify(map));
  }
  function applySaved(list) {
    const s = load();
    return list.map((m) => {
      const sm = s[m.id] || {};
      return {
        ...m,
        checklist: m.checklist.map((c) => ({ ...c, done: !!(sm[c.id] ?? c.done) })),
      };
    });
  }
  function persist(list) {
    const map = {};
    list.forEach((m) => {
      map[m.id] = {};
      m.checklist.forEach((c) => {
        map[m.id][c.id] = c.done;
      });
    });
    save(map);
  }
  function sevColor(s) {
    if (s === "Critical") return "red";
    if (s === "High") return "yellow";
    return "green";
  }
  function destroy() {
    root = state = null;
  }
  function bindNav() {
    root?.querySelectorAll("[data-nav]").forEach((b) => {
      b.onclick = () => {
        const n = b.getAttribute("data-nav");
        if (n === "home") window.DOMINIUS?.navigateHome?.();
        if (n === "mod") window.DOMINIUS?.openModule?.("m26");
      };
    });
  }
  function openSide(html) {
    root.querySelector("#flSide")?.classList.remove("hidden");
    root.querySelector("#flBack")?.classList.remove("hidden");
    root.querySelector("#flSide").innerHTML = html;
    root.querySelector("#flClose")?.addEventListener("click", () => {
      root.querySelector("#flSide")?.classList.add("hidden");
      root.querySelector("#flBack")?.classList.add("hidden");
    });
  }

  function renderModuleHome(mainEl) {
    destroy();
    D = window.DOMINIUS_FAILURES_DATA;
    if (!D) return false;
    mainEl.classList.add("mgmt-main", "fl-main");
    const cards = Object.keys(D.SUBMODULE_META).map((id) => ({ id, ...D.SUBMODULE_META[id] }));
    mainEl.innerHTML = `<div class="main-inner"><div class="mgmt-header"><div class="title-with-icon">
      <span class="page-hero-icon" style="background:#2E7D32">${ico("failures")}</span>
      <div><h1 class="page-title">Failure Investigation</h1>
      <p class="page-subtitle">RCA, FMEA, FRACAS, troubleshooting trees, and technical report checklists by system area</p></div></div></div>
      <div class="module-grid">${cards
        .map(
          (c) => `<button type="button" class="module-card" data-go="${c.id}">
        <span class="num" style="background:${c.color}"><span class="num-ico">${ico(c.icon)}</span></span>
        <h3>${esc(c.title)}</h3><p>Methodology cards &amp; execution checklists</p>
        <div class="foot"><span>Open</span><span class="foot-go">${ico("arrowRight")}</span></div></button>`
        )
        .join("")}</div></div>`;
    mainEl.querySelectorAll("[data-go]").forEach((b) => {
      b.onclick = () => window.DOMINIUS?.openSubmodule("m26", b.getAttribute("data-go"));
    });
    return true;
  }

  function render(subId, mainEl) {
    D = window.DOMINIUS_FAILURES_DATA;
    if (!D?.SUBMODULE_META[subId]) return false;
    destroy();
    const meta = D.SUBMODULE_META[subId];
    const all = applySaved((D.METHODS || []).map((m) => ({ ...m, checklist: m.checklist.map((c) => ({ ...c })) })));
    const list = all.filter((m) => m.family === meta.family);
    mainEl.classList.add("mgmt-main", "fl-main");
    state = { meta, list, search: "", all };
    root = mainEl;
    paint();
    return true;
  }

  function paint() {
    const q = state.search.toLowerCase();
    const rows = state.list.filter(
      (m) => !q || `${m.id} ${m.title} ${m.area} ${m.focus}`.toLowerCase().includes(q)
    );
    // group by area
    const groups = {};
    rows.forEach((m) => {
      if (!groups[m.area]) groups[m.area] = [];
      groups[m.area].push(m);
    });
    root.innerHTML = `<div class="main-inner">
      <div class="breadcrumb"><button type="button" data-nav="home">${ico("home")} Dashboard</button><span class="sep">/</span>
      <button type="button" data-nav="mod">${ico("failures")} Failures</button><span class="sep">/</span><span>${esc(state.meta.title)}</span></div>
      <div class="rp-toolbar"><div class="title-with-icon"><span class="page-hero-icon" style="background:${state.meta.color}">${ico(state.meta.icon)}</span>
      <div><h1 class="page-title">${esc(state.meta.title)}</h1>
      <p class="page-subtitle">Select a methodology card — open checklist for field use when something fails</p></div></div>
      <div class="search-mini">${ico("search")}<input id="flQ" placeholder="Search methodology, area…"/></div></div>
      <div class="rp-kpis"><div class="kpi-chip"><span>Methods</span><strong>${rows.length}</strong></div>
      <div class="kpi-chip"><span>Areas</span><strong>${Object.keys(groups).length}</strong></div></div>
      <div class="qa-hier" id="flHier"></div>
      <div class="side-panel hidden" id="flSide"></div><div class="side-backdrop hidden" id="flBack"></div>
    </div>`;
    bindNav();
    root.querySelector("#flBack").onclick = () => {
      root.querySelector("#flSide")?.classList.add("hidden");
      root.querySelector("#flBack")?.classList.add("hidden");
    };
    root.querySelector("#flQ").value = state.search;
    root.querySelector("#flQ").oninput = (e) => {
      state.search = e.target.value;
      paint();
    };
    let html = "";
    Object.keys(groups).forEach((area) => {
      html += `<div class="qa-group"><div class="qa-group-head" style="cursor:default"><strong>${esc(area)}</strong>
        <span class="muted">${groups[area].length} method(s)</span></div>
        <div class="qa-group-body"><div class="lm-ts-list">
        ${groups[area]
          .map((m) => {
            const done = m.checklist.filter((c) => c.done).length;
            const pct = Math.round((done / Math.max(1, m.checklist.length)) * 100);
            return `<button type="button" class="lm-ts-card" data-id="${esc(m.id)}">
              <div class="lm-ts-top"><b>${esc(m.id)}</b><span class="sem-pill ${sevColor(m.severity)}">${esc(m.severity)}</span></div>
              <h3>${esc(m.title)}</h3>
              <p class="muted">${esc(m.family)} · ${esc(m.area)}</p>
              <p>${esc(m.focus)}</p>
              <div class="lm-prog"><i style="width:${pct}%"></i><span>${done}/${m.checklist.length} steps · ${pct}%</span></div>
            </button>`;
          })
          .join("")}
        </div></div></div>`;
    });
    root.querySelector("#flHier").innerHTML = html;
    root.querySelectorAll(".lm-ts-card").forEach((el) => {
      el.onclick = () => openMethod(el.getAttribute("data-id"));
    });
  }

  function openMethod(id) {
    const m = state.all.find((x) => x.id === id) || state.list.find((x) => x.id === id);
    if (!m) return;
    // ensure same object as in state.list if present
    const live = state.list.find((x) => x.id === id) || m;
    const done = live.checklist.filter((c) => c.done).length;
    openSide(`<div class="side-head"><h2>${esc(live.id)}</h2><button type="button" id="flClose" class="icon-btn">×</button></div>
      <div class="side-body">
        <h3 style="margin:0 0 8px">${esc(live.title)}</h3>
        <p class="muted">${esc(live.area)} · ${esc(live.family)}</p>
        <p style="margin:8px 0">${esc(live.focus)}</p>
        <p><b>Progress:</b> ${done}/${live.checklist.length}</p>
        <h3 style="margin:14px 0 8px">Methodology checklist</h3>
        <ul class="lm-check-list" id="flCheck">
          ${live.checklist
            .map(
              (c) => `<li><label class="lm-check">
            <input type="checkbox" data-cid="${esc(c.id)}" ${c.done ? "checked" : ""}/>
            <span>${esc(c.text)}</span></label></li>`
            )
            .join("")}
        </ul>
        <div style="margin-top:12px;display:flex;gap:8px">
          <button type="button" class="btn" id="flReset">Reset</button>
          <button type="button" class="btn btn-primary" id="flAll">Mark all done</button>
        </div>
      </div>`);
    root.querySelectorAll("#flCheck input").forEach((inp) => {
      inp.onchange = () => {
        const c = live.checklist.find((x) => x.id === inp.getAttribute("data-cid"));
        if (c) c.done = inp.checked;
        persist(state.all);
        paint();
        openMethod(id);
      };
    });
    root.querySelector("#flReset").onclick = () => {
      live.checklist.forEach((c) => (c.done = false));
      persist(state.all);
      paint();
      openMethod(id);
    };
    root.querySelector("#flAll").onclick = () => {
      live.checklist.forEach((c) => (c.done = true));
      persist(state.all);
      paint();
      openMethod(id);
      window.DOMINIUS?.toast?.("Checklist completed", "ok");
    };
  }

  window.DOMINIUS_FAILURES = { render, renderModuleHome, destroy };
})();
