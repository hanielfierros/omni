/**
 * DOMINIUS — Resource Planning UI
 * Gantt · Skills heatmap · Load · Forecast · What-if · English
 */
(function () {
  "use strict";

  const LS = "dominius-resource-plan-v1";
  let root, D, state;

  function ico(n) {
    return (window.DOMINIUS_ICONS && window.DOMINIUS_ICONS.get(n)) || "";
  }
  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function tech(id) {
    return D.technicians.find((t) => t.id === id);
  }
  function skillName(id) {
    return (D.skills.find((s) => s.id === id) || {}).name || id;
  }
  function utilColor(u) {
    if (u >= 90) return "red";
    if (u >= 75) return "yellow";
    return "green";
  }
  function critClass(c) {
    return c === "red" ? "red" : c === "yellow" ? "yellow" : "green";
  }

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(LS) || "{}");
    } catch {
      return {};
    }
  }
  function saveState() {
    localStorage.setItem(
      LS,
      JSON.stringify({
        assignments: D.assignments,
        pending: D.pending,
        whatIf: state.whatIf,
      })
    );
  }

  function render(mainEl) {
    D = window.DOMINIUS_RESOURCE_DATA;
    if (!D) {
      mainEl.innerHTML = `<div class="main-inner"><p>Resource data not loaded.</p></div>`;
      return true;
    }
    const persisted = loadState();
    if (persisted.assignments) D.assignments = persisted.assignments;
    if (persisted.pending) D.pending = persisted.pending;

    state = {
      tab: "dashboard",
      filter: { shift: "all", crew: "all", crit: "all", search: "" },
      selected: null,
      whatIf: persisted.whatIf || { otCap: 0, contractorHours: 0, freezeRed: true },
      ganttHours: 12, // window -2h to +10h visual via startH
    };

    mainEl.classList.add("mgmt-main", "rp-main");
    mainEl.innerHTML = `
      <div class="rp-root" id="rpRoot">
        <div class="rp-toolbar">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#2E7D32">${ico("layers")}</span>
            <div>
              <h1 class="page-title">Resource Planning</h1>
              <p class="page-subtitle">${esc(D.plant)} · People · Skills · Tools · Spares · Load leveling</p>
            </div>
          </div>
          <div class="rp-actions">
            <button type="button" class="btn btn-primary" id="rpAuto">${ico("spark")} Smart auto-assign</button>
            <button type="button" class="btn" id="rpLevel">${ico("reliability")} Load level</button>
            <button type="button" class="btn" id="rpWhatIf">${ico("predictive")} What-if</button>
          </div>
        </div>

        <div class="rp-kpis" id="rpKpis"></div>
        <div class="rp-alerts" id="rpAlerts"></div>

        <div class="swot-tabs scroll-tabs" id="rpTabs">
          <button type="button" data-tab="dashboard" class="active">${ico("grid")} Dashboard</button>
          <button type="button" data-tab="gantt">${ico("calendar")} Resource Gantt</button>
          <button type="button" data-tab="skills">${ico("training")} Skills matrix</button>
          <button type="button" data-tab="load">${ico("reliability")} Load balance</button>
          <button type="button" data-tab="forecast">${ico("predictive")} Forecast</button>
          <button type="button" data-tab="pending">${ico("corrective")} Pending pool</button>
          <button type="button" data-tab="tools">${ico("tools")} Tools & spares</button>
        </div>

        <div class="rp-filters">
          <div class="search-mini">${ico("search")}<input id="rpSearch" type="search" placeholder="Search tech, WO, asset, skill…" /></div>
          <select id="rpShift"><option value="all">Shift: All</option><option>Day</option><option>Swing</option><option>Night</option></select>
          <select id="rpCrew"><option value="all">Crew: All</option><option>Crew A</option><option>Crew B</option><option>Crew C</option><option>Crew D</option></select>
          <select id="rpCrit"><option value="all">Criticality: All</option><option value="red">Critical</option><option value="yellow">Moderate</option><option value="green">Standard</option></select>
        </div>

        <div class="rp-panel" id="rpPanel"></div>
      </div>
      <div class="side-panel hidden" id="rpSide"></div>
      <div class="side-backdrop hidden" id="rpBack"></div>
      <div class="rp-modal hidden" id="rpModal"></div>
    `;
    root = mainEl;
    bind();
    paint();
    return true;
  }

  function bind() {
    root.querySelector("#rpTabs").onclick = (e) => {
      const b = e.target.closest("button[data-tab]");
      if (!b) return;
      state.tab = b.getAttribute("data-tab");
      root.querySelectorAll("#rpTabs button").forEach((x) => x.classList.toggle("active", x === b));
      paintPanel();
    };
    root.querySelector("#rpSearch").oninput = (e) => {
      state.filter.search = e.target.value;
      paintPanel();
    };
    root.querySelector("#rpShift").onchange = (e) => {
      state.filter.shift = e.target.value;
      paintPanel();
    };
    root.querySelector("#rpCrew").onchange = (e) => {
      state.filter.crew = e.target.value;
      paintPanel();
    };
    root.querySelector("#rpCrit").onchange = (e) => {
      state.filter.crit = e.target.value;
      paintPanel();
    };
    root.querySelector("#rpAuto").onclick = smartAssign;
    root.querySelector("#rpLevel").onclick = loadLevel;
    root.querySelector("#rpWhatIf").onclick = openWhatIf;
    root.querySelector("#rpBack").onclick = closeSide;
  }

  function filteredTechs() {
    const f = state.filter;
    const q = (f.search || "").toLowerCase();
    return D.technicians.filter((t) => {
      if (f.shift !== "all" && t.shift !== f.shift) return false;
      if (f.crew !== "all" && t.crew !== f.crew) return false;
      if (q && !`${t.name} ${t.location} ${t.level}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function filteredAssignments() {
    const f = state.filter;
    const q = (f.search || "").toLowerCase();
    return D.assignments.filter((a) => {
      const t = tech(a.techId);
      if (f.shift !== "all" && t && t.shift !== f.shift) return false;
      if (f.crew !== "all" && t && t.crew !== f.crew) return false;
      if (f.crit !== "all" && a.crit !== f.crit) return false;
      if (q && !`${a.title} ${a.wo} ${a.asset} ${a.line} ${t ? t.name : ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function paint() {
    paintKpis();
    paintAlerts();
    paintPanel();
  }

  function paintKpis() {
    const techs = D.technicians;
    const avgUtil = Math.round(techs.reduce((s, t) => s + t.util, 0) / techs.length);
    const overloaded = techs.filter((t) => t.util >= 90).length;
    const available = techs.filter((t) => t.status === "available").length;
    const pending = D.pending.length;
    const partsBlock = D.assignments.filter((a) => !a.partsOk).length + D.pending.filter((p) => !p.partsOk).length;
    const ot = techs.reduce((s, t) => s + t.otHours, 0);
    root.querySelector("#rpKpis").innerHTML = `
      <div class="exec-card ${utilColor(avgUtil)}"><span class="exec-ico">${ico("reliability")}</span><span class="exec-val">${avgUtil}%</span><span class="exec-lbl">Avg utilization</span></div>
      <div class="exec-card green"><span class="exec-val">${available}/${techs.length}</span><span class="exec-lbl">Techs available</span></div>
      <div class="exec-card red"><span class="exec-val">${overloaded}</span><span class="exec-lbl">Overloaded (≥90%)</span></div>
      <div class="exec-card yellow"><span class="exec-val">${pending}</span><span class="exec-lbl">Unassigned jobs</span></div>
      <div class="exec-card red"><span class="exec-val">${partsBlock}</span><span class="exec-lbl">Parts-blocked jobs</span></div>
      <div class="exec-card yellow"><span class="exec-val">${ot}h</span><span class="exec-lbl">OT this week</span></div>
      <div class="exec-card"><span class="exec-val">${D.assignments.length}</span><span class="exec-lbl">Active assignments</span></div>
    `;
  }

  function paintAlerts() {
    const el = root.querySelector("#rpAlerts");
    el.innerHTML = D.alerts
      .map((a) => `<span class="fw-al ${a.severity}">${a.severity === "red" ? "▼" : a.severity === "yellow" ? "■" : "▲"} ${esc(a.text)}</span>`)
      .join("");
  }

  function paintPanel() {
    const host = root.querySelector("#rpPanel");
    const tab = state.tab;
    if (tab === "dashboard") host.innerHTML = viewDashboard();
    else if (tab === "gantt") host.innerHTML = viewGantt();
    else if (tab === "skills") host.innerHTML = viewSkills();
    else if (tab === "load") host.innerHTML = viewLoad();
    else if (tab === "forecast") host.innerHTML = viewForecast();
    else if (tab === "pending") host.innerHTML = viewPending();
    else if (tab === "tools") host.innerHTML = viewTools();
    wirePanel(host);
  }

  function viewDashboard() {
    return `
      <div class="rp-dash-grid">
        <div class="panel-card">
          <h3>${ico("calendar")} Resource Gantt (next window)</h3>
          <div class="rp-gantt mini">${ganttHtml(true)}</div>
        </div>
        <div class="panel-card">
          <h3>${ico("reliability")} Load by technician</h3>
          ${loadBarsHtml(filteredTechs())}
        </div>
        <div class="panel-card">
          <h3>${ico("training")} Skills heatmap (excerpt)</h3>
          <div class="rp-heat-wrap">${skillsTableHtml(filteredTechs().slice(0, 8))}</div>
        </div>
        <div class="panel-card">
          <h3>${ico("corrective")} Pending assignments</h3>
          <div class="rp-table-wrap">${pendingTableHtml(D.pending.slice(0, 5))}</div>
          <button type="button" class="btn" id="rpGoPending" style="margin-top:8px">Open full pool</button>
        </div>
      </div>`;
  }

  function viewGantt() {
    return `
      <div class="panel-card">
        <h3>${ico("calendar")} Resource Gantt · by technician</h3>
        <p class="muted">Bars: green running · blue planned · red critical/blocked · gray done. Click bar for detail.</p>
        <div class="rp-gantt">${ganttHtml(false)}</div>
      </div>
      <div class="panel-card" style="margin-top:12px">
        <h3>${ico("calendar")} Availability matrix (today)</h3>
        ${availMatrixHtml()}
      </div>`;
  }

  function ganttHtml(mini) {
    const techs = filteredTechs();
    const assigns = filteredAssignments();
    const hours = mini ? 8 : 12;
    const startOff = -2;
    let head = `<div class="rp-g-head"><span class="rp-g-lab">Technician</span><div class="rp-g-scale">`;
    for (let h = 0; h < hours; h++) {
      head += `<span>${startOff + h > 0 ? "+" : ""}${startOff + h}h</span>`;
    }
    head += `</div></div>`;
    let rows = "";
    techs.forEach((t) => {
      const my = assigns.filter((a) => a.techId === t.id);
      let bars = "";
      my.forEach((a) => {
        const left = ((a.startH - startOff) / hours) * 100;
        const width = Math.max(4, (a.durH / hours) * 100);
        if (left > 100 || left + width < 0) return;
        const col =
          a.status === "in_progress" ? "green" : !a.partsOk || a.crit === "red" ? "red" : a.status === "planned" ? "blue" : "gray";
        bars += `<div class="rp-gbar ${col}" data-asg="${esc(a.id)}" style="left:${Math.max(0, left)}%;width:${Math.min(width, 100 - Math.max(0, left))}%" title="${esc(a.title)}">
          <span>${esc(a.title)}</span>
        </div>`;
      });
      rows += `<div class="rp-g-row">
        <button type="button" class="rp-g-lab" data-tech="${esc(t.id)}"><i class="crit-pip ${utilColor(t.util)}"></i>${esc(t.name)}<small>${esc(t.shift)} · ${t.util}%</small></button>
        <div class="rp-g-track">${bars}</div>
      </div>`;
    });
    return head + rows;
  }

  function availMatrixHtml() {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    let html = `<table class="rp-matrix"><thead><tr><th>Tech</th>${days.map((d) => `<th>${d}</th>`).join("")}</tr></thead><tbody>`;
    filteredTechs().forEach((t, ti) => {
      html += `<tr><td>${esc(t.name)}</td>`;
      days.forEach((_, di) => {
        // pseudo availability: weekend lower for day crew
        let v = "green";
        if (di >= 5 && t.shift === "Day") v = "yellow";
        if (t.util >= 90 && di < 5) v = "red";
        if (t.status === "training" && di < 3) v = "yellow";
        if ((ti + di) % 11 === 0) v = "red";
        html += `<td><span class="rp-cell ${v}" title="${v}"></span></td>`;
      });
      html += `</tr>`;
    });
    return html + `</tbody></table>
      <div class="insp-legend-row" style="margin-top:8px">
        <span><i class="insp-dot ok"></i> Available</span>
        <span><i class="insp-dot observe"></i> Partial / training</span>
        <span><i class="insp-dot defect"></i> Off / overloaded</span>
      </div>`;
  }

  function viewSkills() {
    return `<div class="panel-card"><h3>${ico("training")} Skills matrix (1–5)</h3>
      <div class="rp-heat-wrap">${skillsTableHtml(filteredTechs())}</div>
      <p class="muted" style="margin-top:8px">Heat: stronger color = higher proficiency. Red cells in demand skills with low coverage trigger alerts.</p>
    </div>`;
  }

  function skillsTableHtml(techs) {
    let h = `<table class="rp-skills"><thead><tr><th>Technician</th>`;
    D.skills.forEach((s) => {
      h += `<th title="${esc(s.name)}">${esc(s.name.split(" ")[0])}</th>`;
    });
    h += `</tr></thead><tbody>`;
    techs.forEach((t) => {
      h += `<tr><td><button type="button" class="linkish" data-tech="${esc(t.id)}">${esc(t.name)}</button><small>${esc(t.level)}</small></td>`;
      D.skills.forEach((s) => {
        const v = t.skills[s.id] || 0;
        const heat = v >= 5 ? "h5" : v >= 4 ? "h4" : v >= 3 ? "h3" : v >= 1 ? "h2" : "h0";
        h += `<td class="heat ${heat}">${v || "·"}</td>`;
      });
      h += `</tr>`;
    });
    return h + `</tbody></table>`;
  }

  function viewLoad() {
    return `<div class="panel-card"><h3>${ico("reliability")} Load balancing</h3>
      ${loadBarsHtml(filteredTechs())}
      <p class="muted">Target band 70–85%. Red ≥90% overload · Yellow 75–89% watch · Green healthy.</p>
    </div>`;
  }

  function loadBarsHtml(techs) {
    return techs
      .slice()
      .sort((a, b) => b.util - a.util)
      .map((t) => {
        const c = utilColor(t.util);
        return `<div class="hbar-row rp-load">
          <button type="button" class="linkish" data-tech="${esc(t.id)}">${esc(t.name)}</button>
          <div class="hbar-track"><div class="bar-fill ${c}" style="width:${Math.min(100, t.util)}%"></div></div>
          <strong class="${c}-text">${t.util}%</strong>
          <span class="muted">${esc(t.shift)} · OT ${t.otHours}h</span>
        </div>`;
      })
      .join("");
  }

  function viewForecast() {
    let html = `<div class="panel-card"><h3>${ico("predictive")} Resource demand forecast (4–12 weeks)</h3>
      <div class="rp-forecast">`;
    D.forecast.forEach((w) => {
      const total = Object.values(w.demand).reduce((a, b) => a + b, 0);
      const ratio = Math.round((total / w.capacity) * 100);
      const c = utilColor(ratio);
      html += `<div class="rp-fwk">
        <div class="rp-fwk-h"><strong>${esc(w.label)}</strong><span class="${c}-text">${ratio}% capacity</span></div>
        <div class="bar-track">${bar(Math.min(100, ratio), c)}</div>
        <div class="rp-fwk-skills">`;
      Object.entries(w.demand)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .forEach(([sk, hrs]) => {
          html += `<span class="chip">${esc(skillName(sk))}: ${hrs}h</span>`;
        });
      html += `</div></div>`;
    });
    // what-if adjusted
    const adj = state.whatIf.contractorHours || 0;
    const ot = state.whatIf.otCap || 0;
    html += `</div>
      <p class="muted" style="margin-top:10px">What-if active: +${ot}h OT capacity, +${adj}h contractor. Freeze red assets: ${state.whatIf.freezeRed ? "ON" : "OFF"}.</p>
    </div>`;
    return html;
  }

  function bar(p, c) {
    return `<div class="bar-fill ${c}" style="width:${p}%"></div>`;
  }

  function viewPending() {
    return `<div class="panel-card"><h3>${ico("corrective")} Unassigned work pool</h3>
      <div class="rp-table-wrap">${pendingTableHtml(D.pending)}</div>
    </div>`;
  }

  function pendingTableHtml(list) {
    let h = `<table class="data-table rp-table"><thead><tr>
      <th>Crit</th><th>Title</th><th>WO</th><th>Asset</th><th>Skill</th><th>Dur</th><th>Parts</th><th></th>
    </tr></thead><tbody>`;
    list.forEach((p) => {
      h += `<tr>
        <td><i class="crit-pip ${critClass(p.crit)}"></i></td>
        <td class="cell-title">${esc(p.title)}</td>
        <td>${esc(p.wo)}</td>
        <td>${esc(p.asset)}</td>
        <td>${esc(skillName(p.skill))}</td>
        <td>${p.durH}h</td>
        <td>${p.partsOk ? '<span class="green-text">OK</span>' : '<span class="red-text">Blocked</span>'}</td>
        <td><button type="button" class="btn" data-assign="${esc(p.id)}">Assign</button></td>
      </tr>`;
    });
    return h + `</tbody></table>`;
  }

  function viewTools() {
    let h = `<div class="two-col">
      <div class="panel-card"><h3>${ico("tools")} Special tools</h3><div class="rp-table-wrap"><table class="data-table rp-table"><thead><tr><th>Tool</th><th>Type</th><th>Avail</th><th>Status</th></tr></thead><tbody>`;
    D.tools.forEach((t) => {
      const c = t.status === "out" ? "red" : t.status === "limited" ? "yellow" : "green";
      h += `<tr><td>${esc(t.name)}</td><td>${esc(t.type)}</td><td>${t.available}/${t.total}</td><td><span class="risk-badge ${c}">${esc(t.status)}</span></td></tr>`;
    });
    h += `</tbody></table></div></div>
      <div class="panel-card"><h3>${ico("warehouse")} Critical spares (assignment gate)</h3><div class="rp-table-wrap"><table class="data-table rp-table"><thead><tr><th>SKU</th><th>Name</th><th>Stock</th><th>Min</th><th>Lead</th></tr></thead><tbody>`;
    D.spares.forEach((s) => {
      h += `<tr><td>${esc(s.sku)}</td><td>${esc(s.name)}</td><td class="${s.stock < s.min ? "red-text" : "green-text"}">${s.stock}</td><td>${s.min}</td><td>${s.leadDays}d</td></tr>`;
    });
    h += `</tbody></table></div></div></div>`;
    return h;
  }

  function wirePanel(host) {
    host.querySelectorAll("[data-asg]").forEach((el) => {
      el.onclick = () => openAssignment(el.getAttribute("data-asg"));
    });
    host.querySelectorAll("[data-tech]").forEach((el) => {
      el.onclick = () => openTech(el.getAttribute("data-tech"));
    });
    host.querySelectorAll("[data-assign]").forEach((el) => {
      el.onclick = () => assignPending(el.getAttribute("data-assign"));
    });
    host.querySelector("#rpGoPending")?.addEventListener("click", () => {
      state.tab = "pending";
      root.querySelectorAll("#rpTabs button").forEach((b) => b.classList.toggle("active", b.getAttribute("data-tab") === "pending"));
      paintPanel();
    });
  }

  function bestTechFor(skillId, preferShift) {
    return D.technicians
      .filter((t) => (t.skills[skillId] || 0) >= 3 && t.status !== "training")
      .filter((t) => !preferShift || t.shift === preferShift || true)
      .sort((a, b) => {
        const sa = a.skills[skillId] || 0;
        const sb = b.skills[skillId] || 0;
        if (sb !== sa) return sb - sa;
        return a.util - b.util;
      })[0];
  }

  function smartAssign() {
    let n = 0;
    const still = [];
    D.pending.forEach((p) => {
      if (!p.partsOk && p.crit === "red") {
        still.push(p);
        return;
      }
      if (!p.partsOk) {
        still.push(p);
        return;
      }
      const t = bestTechFor(p.skill);
      if (!t || t.util >= 95) {
        still.push(p);
        return;
      }
      D.assignments.push({
        id: "AS-AUTO-" + Date.now() + "-" + n,
        techId: t.id,
        title: p.title,
        wo: p.wo,
        asset: p.asset,
        line: p.line,
        type: p.type,
        crit: p.crit,
        skill: p.skill,
        startH: 2 + n,
        durH: p.durH,
        status: "planned",
        partsOk: p.partsOk,
        inspLink: p.type === "Inspection" ? "insp" : null,
      });
      t.util = Math.min(100, t.util + Math.round(p.durH * 3));
      if (t.util >= 90) t.status = "overloaded";
      n++;
    });
    D.pending = still;
    saveState();
    window.DOMINIUS?.toast?.(`Smart assign: ${n} job(s) scheduled`);
    paint();
  }

  function loadLevel() {
    // move planned jobs from most loaded to least loaded same skill
    const planned = D.assignments.filter((a) => a.status === "planned");
    let moves = 0;
    planned.forEach((a) => {
      const cur = tech(a.techId);
      if (!cur || cur.util < 88) return;
      const better = bestTechFor(a.skill);
      if (better && better.id !== cur.id && better.util + 10 < cur.util) {
        const old = cur.util;
        cur.util = Math.max(40, cur.util - Math.round(a.durH * 3));
        better.util = Math.min(100, better.util + Math.round(a.durH * 3));
        a.techId = better.id;
        moves++;
      }
    });
    D.technicians.forEach((t) => {
      if (t.util < 90 && t.status === "overloaded") t.status = "available";
      if (t.util >= 90) t.status = "overloaded";
    });
    saveState();
    window.DOMINIUS?.toast?.(`Load leveling: ${moves} assignment(s) moved`);
    paint();
  }

  function assignPending(pid) {
    const p = D.pending.find((x) => x.id === pid);
    if (!p) return;
    if (!p.partsOk) {
      window.DOMINIUS?.toast?.("Cannot assign — critical parts blocked");
      return;
    }
    const t = bestTechFor(p.skill);
    if (!t) {
      window.DOMINIUS?.toast?.("No tech with required skill");
      return;
    }
    D.assignments.push({
      id: "AS-MAN-" + Date.now(),
      techId: t.id,
      title: p.title,
      wo: p.wo,
      asset: p.asset,
      line: p.line,
      type: p.type,
      crit: p.crit,
      skill: p.skill,
      startH: 3,
      durH: p.durH,
      status: "planned",
      partsOk: true,
      inspLink: null,
    });
    D.pending = D.pending.filter((x) => x.id !== pid);
    t.util = Math.min(100, t.util + Math.round(p.durH * 3));
    saveState();
    window.DOMINIUS?.toast?.(`Assigned to ${t.name}`);
    paint();
  }

  function openAssignment(id) {
    const a = D.assignments.find((x) => x.id === id);
    if (!a) return;
    const t = tech(a.techId);
    openSide(`
      <div class="side-head"><div><div class="side-code">${esc(a.wo)} · ${esc(a.type)}</div><h2>${esc(a.title)}</h2></div>
      <button type="button" class="icon-btn" id="rpCloseS">${ico("chevronRight")}</button></div>
      <div class="side-body">
        <span class="risk-badge ${critClass(a.crit)}">${esc(a.crit)} criticality</span>
        <div class="side-grid" style="margin-top:10px">
          <div class="side-stat"><span>Technician</span><strong>${esc(t ? t.name : "—")}</strong></div>
          <div class="side-stat"><span>Shift / Crew</span><strong>${esc(t ? t.shift + " / " + t.crew : "—")}</strong></div>
          <div class="side-stat"><span>Asset</span><strong>${esc(a.asset)}</strong></div>
          <div class="side-stat"><span>Line</span><strong>${esc(a.line)}</strong></div>
          <div class="side-stat"><span>Skill</span><strong>${esc(skillName(a.skill))}</strong></div>
          <div class="side-stat"><span>Duration</span><strong>${a.durH}h</strong></div>
          <div class="side-stat"><span>Status</span><strong>${esc(a.status)}</strong></div>
          <div class="side-stat"><span>Parts</span><strong class="${a.partsOk ? "green-text" : "red-text"}">${a.partsOk ? "Available" : "Blocked"}</strong></div>
        </div>
        <h3>Integrations</h3>
        <ul class="side-list">
          <li>Work Order: ${esc(a.wo)}</li>
          <li>Inspection link: ${a.inspLink ? "Linked to Inspection Scheduling" : "—"}</li>
          <li>KPI impact: utilization, MTTR, PM compliance</li>
          <li>SWOT priority: ${a.crit === "red" ? "aligns with critical weaknesses / threats" : "standard"}</li>
        </ul>
        <div class="side-actions">
          <button type="button" class="btn btn-primary" id="rpReassign">Reassign smart</button>
          <button type="button" class="btn" id="rpComplete">Mark complete</button>
        </div>
      </div>`);
    root.querySelector("#rpCloseS").onclick = closeSide;
    root.querySelector("#rpReassign").onclick = () => {
      const nt = bestTechFor(a.skill);
      if (nt) {
        a.techId = nt.id;
        saveState();
        window.DOMINIUS?.toast?.(`Reassigned to ${nt.name}`);
        paint();
        openAssignment(id);
      }
    };
    root.querySelector("#rpComplete").onclick = () => {
      a.status = "done";
      saveState();
      window.DOMINIUS?.toast?.("Assignment completed");
      paint();
      closeSide();
    };
  }

  function openTech(id) {
    const t = tech(id);
    if (!t) return;
    const jobs = D.assignments.filter((a) => a.techId === id);
    openSide(`
      <div class="side-head"><div><div class="side-code">${esc(t.level)} · ${esc(t.crew)}</div><h2>${esc(t.name)}</h2></div>
      <button type="button" class="icon-btn" id="rpCloseS">${ico("chevronRight")}</button></div>
      <div class="side-body">
        <div class="side-grid">
          <div class="side-stat"><span>Shift</span><strong>${esc(t.shift)}</strong></div>
          <div class="side-stat"><span>Utilization</span><strong class="${utilColor(t.util)}-text">${t.util}%</strong></div>
          <div class="side-stat"><span>OT hours</span><strong>${t.otHours}h</strong></div>
          <div class="side-stat"><span>Location</span><strong>${esc(t.location)}</strong></div>
          <div class="side-stat"><span>Status</span><strong>${esc(t.status)}</strong></div>
        </div>
        <h3>Skills</h3>
        <div class="chip-row">${Object.entries(t.skills)
          .map(([k, v]) => `<span class="chip accent">${esc(skillName(k))}: ${v}/5</span>`)
          .join("")}</div>
        <h3>Assignments (${jobs.length})</h3>
        <ul class="side-list">${jobs.map((j) => `<li><strong>${esc(j.wo)}</strong> — ${esc(j.title)} (${j.durH}h)</li>`).join("") || "<li>None</li>"}</ul>
      </div>`);
    root.querySelector("#rpCloseS").onclick = closeSide;
  }

  function openSide(html) {
    const side = root.querySelector("#rpSide");
    const back = root.querySelector("#rpBack");
    side.classList.remove("hidden");
    back.classList.remove("hidden");
    side.innerHTML = html;
  }
  function closeSide() {
    root.querySelector("#rpSide")?.classList.add("hidden");
    root.querySelector("#rpBack")?.classList.add("hidden");
  }

  function openWhatIf() {
    const m = root.querySelector("#rpModal");
    m.classList.remove("hidden");
    m.innerHTML = `
      <div class="rp-modal-card">
        <h2>${ico("predictive")} What-if scenario</h2>
        <p class="muted">Simulate capacity without changing live plan until applied.</p>
        <label class="rp-field">Extra OT capacity (hours/week)
          <input type="number" id="wiOt" value="${state.whatIf.otCap}" min="0" max="200" />
        </label>
        <label class="rp-field">Contractor hours
          <input type="number" id="wiCon" value="${state.whatIf.contractorHours}" min="0" max="500" />
        </label>
        <label class="rp-check"><input type="checkbox" id="wiFreeze" ${state.whatIf.freezeRed ? "checked" : ""}/> Prioritize / freeze critical (red) assets first</label>
        <div class="side-actions">
          <button type="button" class="btn btn-primary" id="wiApply">Apply scenario</button>
          <button type="button" class="btn" id="wiClose">Close</button>
        </div>
      </div>`;
    m.querySelector("#wiClose").onclick = () => m.classList.add("hidden");
    m.querySelector("#wiApply").onclick = () => {
      state.whatIf.otCap = +m.querySelector("#wiOt").value || 0;
      state.whatIf.contractorHours = +m.querySelector("#wiCon").value || 0;
      state.whatIf.freezeRed = m.querySelector("#wiFreeze").checked;
      saveState();
      m.classList.add("hidden");
      state.tab = "forecast";
      root.querySelectorAll("#rpTabs button").forEach((b) => b.classList.toggle("active", b.getAttribute("data-tab") === "forecast"));
      window.DOMINIUS?.toast?.("What-if scenario applied to forecast view");
      paint();
    };
  }

  function renderModuleHome(mainEl) {
    // enhance planning home with both submodules
    mainEl.classList.add("mgmt-main");
    mainEl.innerHTML = `
      <div class="main-inner">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#388E3C">${ico("calendar")}</span>
            <div>
              <h1 class="page-title">Maintenance Planning</h1>
              <p class="page-subtitle">Inspection Scheduling · Resource Planning · more submodules</p>
            </div>
          </div>
        </div>
        <div class="module-grid">
          <button type="button" class="module-card" id="goInsp2">
            <span class="num" style="background:#388E3C"><span class="num-ico">${ico("qc")}</span></span>
            <h3>Inspection Scheduling</h3>
            <p>Digital tree checklists for MRF assets</p>
            <div class="foot"><span>Checklists</span><span class="foot-go">Open ${ico("arrowRight")}</span></div>
          </button>
          <button type="button" class="module-card" id="goRp">
            <span class="num" style="background:#2E7D32"><span class="num-ico">${ico("layers")}</span></span>
            <h3>Resource Planning</h3>
            <p>Technicians, skills, tools, load leveling, forecast</p>
            <div class="foot"><span>Capacity</span><span class="foot-go">Open ${ico("arrowRight")}</span></div>
          </button>
        </div>
      </div>`;
    mainEl.querySelector("#goInsp2").onclick = () => window.DOMINIUS?.openSubmodule("m03", "m03-s01");
    mainEl.querySelector("#goRp").onclick = () => window.DOMINIUS?.openSubmodule("m03", "m03-s02");
    return true;
  }

  // Override inspection module home if both loaded — chain in app instead
  window.DOMINIUS_RESOURCE = {
    render: (subId, el) => {
      if (subId !== "m03-s02") return false;
      return render(el);
    },
    renderModuleHome,
  };
})();
