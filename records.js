/**
 * DOMINIUS — Technical Records (m21) life-limit component control
 */
(function () {
  "use strict";
  let root, state, D;
  function ico(n) {
    return (window.DOMINIUS_ICONS && window.DOMINIUS_ICONS.get(n)) || "";
  }
  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function lifeColor(st) {
    if (st === "Critical") return "red";
    if (st === "Watch") return "yellow";
    if (st === "OK") return "green";
    return "yellow";
  }
  function destroy() {
    root = state = null;
  }
  function bindNav() {
    root?.querySelectorAll("[data-nav]").forEach((b) => {
      b.onclick = () => {
        const n = b.getAttribute("data-nav");
        if (n === "home") window.DOMINIUS?.navigateHome?.();
        if (n === "mod") window.DOMINIUS?.openModule?.("m21");
      };
    });
  }
  function openSide(html) {
    root.querySelector("#rcSide")?.classList.remove("hidden");
    root.querySelector("#rcBack")?.classList.remove("hidden");
    root.querySelector("#rcSide").innerHTML = html;
    root.querySelector("#rcClose")?.addEventListener("click", closeSide);
  }
  function closeSide() {
    root.querySelector("#rcSide")?.classList.add("hidden");
    root.querySelector("#rcBack")?.classList.add("hidden");
  }

  function renderModuleHome(mainEl) {
    destroy();
    D = window.DOMINIUS_RECORDS_DATA;
    if (!D) return false;
    mainEl.classList.add("mgmt-main", "rc-main");
    const cards = Object.keys(D.SUBMODULE_META).map((id) => ({ id, ...D.SUBMODULE_META[id] }));
    mainEl.innerHTML = `<div class="main-inner"><div class="mgmt-header"><div class="title-with-icon">
      <span class="page-hero-icon" style="background:#66BB6A">${ico("records")}</span>
      <div><h1 class="page-title">Technical Records</h1>
      <p class="page-subtitle">Life-limit control for critical components — hours, cycles, history, logs, work cards</p></div></div></div>
      <div class="module-grid">${cards
        .map(
          (c) => `<button type="button" class="module-card" data-go="${c.id}">
        <span class="num" style="background:${c.color}"><span class="num-ico">${ico(c.icon)}</span></span>
        <h3>${esc(c.title)}</h3><p>${(D.COMPONENTS || []).length} critical components</p>
        <div class="foot"><span>Open</span><span class="foot-go">${ico("arrowRight")}</span></div></button>`
        )
        .join("")}</div></div>`;
    mainEl.querySelectorAll("[data-go]").forEach((b) => {
      b.onclick = () => window.DOMINIUS?.openSubmodule("m21", b.getAttribute("data-go"));
    });
    return true;
  }

  function render(subId, mainEl) {
    D = window.DOMINIUS_RECORDS_DATA;
    if (!D?.SUBMODULE_META[subId]) return false;
    destroy();
    const meta = D.SUBMODULE_META[subId];
    mainEl.classList.add("mgmt-main", "rc-main");
    state = {
      meta,
      view: meta.view,
      search: "",
      expanded: new Set(),
      list: D.COMPONENTS || [],
    };
    // expand first few areas
    state.list.forEach((c) => state.expanded.add(c.area));
    root = mainEl;
    paint();
    return true;
  }

  function groupByArea(list) {
    const g = {};
    list.forEach((c) => {
      if (!g[c.area]) g[c.area] = [];
      g[c.area].push(c);
    });
    return g;
  }

  function paint() {
    const q = state.search.toLowerCase();
    const rows = state.list.filter(
      (c) =>
        !q ||
        `${c.id} ${c.name} ${c.area} ${c.asset} ${c.serial} ${c.system}`.toLowerCase().includes(q)
    );
    const groups = groupByArea(rows);
    const crit = rows.filter((c) => c.lifeStatus === "Critical").length;
    const watch = rows.filter((c) => c.lifeStatus === "Watch").length;

    root.innerHTML = `<div class="main-inner">
      <div class="breadcrumb"><button type="button" data-nav="home">${ico("home")} Dashboard</button><span class="sep">/</span>
      <button type="button" data-nav="mod">${ico("records")} Records</button><span class="sep">/</span><span>${esc(state.meta.title)}</span></div>
      <div class="rp-toolbar"><div class="title-with-icon"><span class="page-hero-icon" style="background:${state.meta.color}">${ico(state.meta.icon)}</span>
      <div><h1 class="page-title">${esc(state.meta.title)}</h1>
      <p class="page-subtitle">Critical component life tracking — N/A when limit type does not apply</p></div></div>
      <div class="search-mini">${ico("search")}<input id="rcQ" placeholder="Search component, asset, serial…"/></div></div>
      <div class="rp-kpis">
        <div class="kpi-chip"><span>Components</span><strong>${rows.length}</strong></div>
        <div class="kpi-chip red"><span>Life critical</span><strong>${crit}</strong></div>
        <div class="kpi-chip yellow"><span>Watch</span><strong>${watch}</strong></div>
        <div class="kpi-chip"><span>Areas</span><strong>${Object.keys(groups).length}</strong></div>
      </div>
      <div class="qa-hier" id="rcHier"></div>
      <div class="side-panel hidden" id="rcSide"></div><div class="side-backdrop hidden" id="rcBack"></div>
    </div>`;
    bindNav();
    root.querySelector("#rcBack").onclick = closeSide;
    root.querySelector("#rcQ").value = state.search;
    root.querySelector("#rcQ").oninput = (e) => {
      state.search = e.target.value;
      paint();
    };

    let html = "";
    Object.keys(groups)
      .sort()
      .forEach((area) => {
        const open = state.expanded.has(area);
        const items = groups[area];
        html += `<div class="qa-group">
        <button type="button" class="qa-group-head" data-area="${esc(area)}">
          <span class="qa-chev">${open ? "▼" : "▶"}</span>
          <strong>${esc(area)}</strong>
          <span class="muted">${items.length} component(s)</span>
        </button>
        <div class="qa-group-body ${open ? "" : "hidden"}">
          <div class="table-wrap"><table class="data-table"><thead><tr>
            ${headersForView(state.view)}
          </tr></thead><tbody>
          ${items.map((c) => rowForView(c, state.view)).join("")}
          </tbody></table></div>
        </div></div>`;
      });
    root.querySelector("#rcHier").innerHTML = html;
    root.querySelectorAll(".qa-group-head").forEach((btn) => {
      btn.onclick = () => {
        const a = btn.getAttribute("data-area");
        if (state.expanded.has(a)) state.expanded.delete(a);
        else state.expanded.add(a);
        paint();
      };
    });
    root.querySelectorAll("tr.click-row").forEach((tr) => {
      tr.onclick = () => openComp(tr.getAttribute("data-id"));
    });
  }

  function headersForView(view) {
    const base = "<th>ID</th><th>Component</th><th>Asset</th>";
    if (view === "hours")
      return base + "<th>Limit (h)</th><th>Accum (h)</th><th>Remaining (h)</th><th>% Used</th><th>Status</th>";
    if (view === "cycles")
      return base + "<th>Limit (cyc)</th><th>Accum (cyc)</th><th>Remaining</th><th>% Used</th><th>Status</th>";
    if (view === "life")
      return base + "<th>Hours limit</th><th>Cycles limit</th><th>Life status</th><th>Serial</th>";
    if (view === "history") return base + "<th>Serial</th><th>Installed</th><th>Last service</th><th>History</th>";
    if (view === "cards") return base + "<th>Work card</th><th>System</th><th>Assembly</th><th>Status</th>";
    // logs
    return base + "<th>Serial</th><th>Last log note</th><th>Last service</th><th>Status</th>";
  }

  function cell(v) {
    return v === "N/A" || v == null ? "N/A" : v;
  }

  function rowForView(c, view) {
    const st = `<span class="sem-pill ${lifeColor(c.lifeStatus)}">${esc(c.lifeStatus)}</span>`;
    const open = `class="click-row" data-id="${esc(c.id)}"`;
    if (view === "hours")
      return `<tr ${open}><td><b>${esc(c.id)}</b></td><td>${esc(c.name)}</td><td>${esc(c.asset)}</td>
        <td>${cell(c.hoursLimit)}</td><td>${cell(c.hoursAccum)}</td><td>${cell(c.hoursRemaining)}</td>
        <td>${cell(c.hoursPct)}${c.hoursPct !== "N/A" ? "%" : ""}</td><td>${st}</td></tr>`;
    if (view === "cycles")
      return `<tr ${open}><td><b>${esc(c.id)}</b></td><td>${esc(c.name)}</td><td>${esc(c.asset)}</td>
        <td>${cell(c.cyclesLimit)}</td><td>${cell(c.cyclesAccum)}</td><td>${cell(c.cyclesRemaining)}</td>
        <td>${cell(c.cyclesPct)}${c.cyclesPct !== "N/A" ? "%" : ""}</td><td>${st}</td></tr>`;
    if (view === "life")
      return `<tr ${open}><td><b>${esc(c.id)}</b></td><td>${esc(c.name)}</td><td>${esc(c.asset)}</td>
        <td>${cell(c.hoursLimit)}</td><td>${cell(c.cyclesLimit)}</td><td>${st}</td><td>${esc(c.serial)}</td></tr>`;
    if (view === "history")
      return `<tr ${open}><td><b>${esc(c.id)}</b></td><td>${esc(c.name)}</td><td>${esc(c.asset)}</td>
        <td>${esc(c.serial)}</td><td>${esc(c.installDate)}</td><td>${esc(c.lastService)}</td><td>${esc(c.history)}</td></tr>`;
    if (view === "cards")
      return `<tr ${open}><td><b>${esc(c.id)}</b></td><td>${esc(c.name)}</td><td>${esc(c.asset)}</td>
        <td>${esc(c.workCard)}</td><td>${esc(c.system)}</td><td>${esc(c.assembly)}</td><td>${st}</td></tr>`;
    return `<tr ${open}><td><b>${esc(c.id)}</b></td><td>${esc(c.name)}</td><td>${esc(c.asset)}</td>
      <td>${esc(c.serial)}</td><td>${esc(c.logNote)}</td><td>${esc(c.lastService)}</td><td>${st}</td></tr>`;
  }

  function openComp(id) {
    const c = state.list.find((x) => x.id === id);
    if (!c) return;
    openSide(`<div class="side-head"><h2>${esc(c.id)}</h2><button type="button" id="rcClose" class="icon-btn">×</button></div>
      <div class="side-body"><h3>${esc(c.name)}</h3>
      <p class="muted">${esc(c.area)} · ${esc(c.asset)} · ${esc(c.system)}</p>
      <div class="detail-grid" style="margin-top:12px">
        <div><label>Serial</label><p>${esc(c.serial)}</p></div>
        <div><label>Assembly</label><p>${esc(c.assembly)}</p></div>
        <div><label>Install date</label><p>${esc(c.installDate)}</p></div>
        <div><label>Last service</label><p>${esc(c.lastService)}</p></div>
        <div><label>Hours limit / accum / remaining</label><p>${cell(c.hoursLimit)} / ${cell(c.hoursAccum)} / ${cell(c.hoursRemaining)}</p></div>
        <div><label>Cycles limit / accum / remaining</label><p>${cell(c.cyclesLimit)} / ${cell(c.cyclesAccum)} / ${cell(c.cyclesRemaining)}</p></div>
        <div><label>Life status</label><p><span class="sem-pill ${lifeColor(c.lifeStatus)}">${esc(c.lifeStatus)}</span></p></div>
        <div><label>Work card</label><p>${esc(c.workCard)}</p></div>
        <div><label>Log</label><p>${esc(c.logNote)}</p></div>
        <div><label>History</label><p>${esc(c.history)}</p></div>
      </div></div>`);
  }

  window.DOMINIUS_RECORDS = { render, renderModuleHome, destroy };
})();
