/**
 * DOMINIUS — Production Control UI (English)
 * m04-s01..s06 Work Tracking · Assignment · Progress · Release · Coordination · Priority
 */
(function () {
  "use strict";

  const LS = "dominius-production-v1";
  let root, P, state;

  function ico(n) {
    return (window.DOMINIUS_ICONS && window.DOMINIUS_ICONS.get(n)) || "";
  }
  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function tech(id) {
    return P.technicians.find((t) => t.id === id);
  }
  function wo(id) {
    return P.workOrders.find((w) => w.id === id);
  }
  function stColor(st) {
    if (st === "Completed") return "green";
    if (st === "In Progress") return "green";
    if (st === "Blocked" || st === "Cancelled") return "red";
    if (st === "Paused" || st === "Planned") return "yellow";
    return "gray";
  }
  function priColor(p) {
    if (p === "Critical") return "red";
    if (p === "High") return "yellow";
    if (p === "Medium") return "yellow";
    return "green";
  }
  function save() {
    localStorage.setItem(LS, JSON.stringify({ workOrders: P.workOrders, coordination: P.coordination }));
  }
  function load() {
    try {
      const x = JSON.parse(localStorage.getItem(LS) || "{}");
      if (x.workOrders) P.workOrders = x.workOrders;
      if (x.coordination) P.coordination = x.coordination;
    } catch (_) {}
  }

  function shell(title, sub, icon, body) {
    return `
      <div class="prod-root">
        <div class="rp-toolbar">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#43A047">${ico(icon)}</span>
            <div><h1 class="page-title">${esc(title)}</h1><p class="page-subtitle">${esc(sub)}</p></div>
          </div>
          <div class="rp-actions" id="prActions"></div>
        </div>
        <div class="rp-kpis" id="prKpis"></div>
        <div class="rp-alerts" id="prAlerts"></div>
        <div class="swot-tabs scroll-tabs" id="prTabs"></div>
        <div class="pe-filters" id="prFilters"></div>
        <div class="rp-panel" id="prPanel">${body || ""}</div>
      </div>
      <div class="side-panel hidden" id="prSide"></div>
      <div class="side-backdrop hidden" id="prBack"></div>`;
  }

  function openSide(html) {
    root.querySelector("#prSide").classList.remove("hidden");
    root.querySelector("#prBack").classList.remove("hidden");
    root.querySelector("#prSide").innerHTML = html;
    root.querySelector("#prClose")?.addEventListener("click", closeSide);
  }
  function closeSide() {
    root.querySelector("#prSide")?.classList.add("hidden");
    root.querySelector("#prBack")?.classList.add("hidden");
  }

  function kpisBase() {
    const w = P.workOrders;
    const open = w.filter((x) => !["Completed", "Cancelled"].includes(x.status)).length;
    const blocked = w.filter((x) => x.status === "Blocked").length;
    const prog = w.filter((x) => x.status === "In Progress").length;
    const crit = w.filter((x) => x.priority === "Critical" && x.status !== "Completed").length;
    const impact = w.filter((x) => x.status === "In Progress" || x.status === "Blocked").reduce((s, x) => s + x.impactTph, 0);
    const mttr = (
      w.filter((x) => x.status === "Completed" && x.actualH).reduce((s, x) => s + x.actualH, 0) /
      Math.max(1, w.filter((x) => x.status === "Completed").length)
    ).toFixed(1);
    return { open, blocked, prog, crit, impact, mttr, total: w.length };
  }

  function alertStrip(items) {
    return items.map((a) => `<span class="fw-al ${a.c}">${a.c === "red" ? "▼" : a.c === "yellow" ? "■" : "▲"} ${esc(a.t)}</span>`).join("");
  }

  function filterWOs(list) {
    const f = state.filter || {};
    const q = (f.search || "").toLowerCase();
    return list.filter((w) => {
      if (f.line && f.line !== "all" && w.line !== f.line) return false;
      if (f.status && f.status !== "all" && w.status !== f.status) return false;
      if (f.priority && f.priority !== "all" && w.priority !== f.priority) return false;
      if (q && !`${w.id} ${w.title} ${w.asset} ${w.line}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function filtersHtml(extra) {
    return `
      <div class="search-mini">${ico("search")}<input id="prSearch" placeholder="Search WO, asset, line…" value="${esc(state.filter?.search || "")}"/></div>
      <select id="prLine"><option value="all">All lines</option>${P.lines.map((l) => `<option ${state.filter?.line === l ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>
      <select id="prStatus"><option value="all">All statuses</option>${P.statusFlow.map((s) => `<option ${state.filter?.status === s ? "selected" : ""}>${esc(s)}</option>`).join("")}</select>
      <select id="prPri"><option value="all">All priorities</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select>
      ${extra || ""}`;
  }

  function bindFilters(paint) {
    const set = () => {
      state.filter = {
        search: root.querySelector("#prSearch")?.value || "",
        line: root.querySelector("#prLine")?.value || "all",
        status: root.querySelector("#prStatus")?.value || "all",
        priority: root.querySelector("#prPri")?.value || "all",
      };
      paint();
    };
    root.querySelector("#prSearch")?.addEventListener("input", set);
    root.querySelector("#prLine")?.addEventListener("change", set);
    root.querySelector("#prStatus")?.addEventListener("change", set);
    root.querySelector("#prPri")?.addEventListener("change", set);
  }

  function woSide(w) {
    const t = tech(w.techId);
    openSide(`
      <div class="side-head"><div><div class="side-code">${esc(w.type)} · ${esc(w.priority)}</div><h2>${esc(w.id)}</h2></div>
      <button type="button" class="icon-btn" id="prClose">${ico("chevronRight")}</button></div>
      <div class="side-body">
        <p><strong>${esc(w.title)}</strong></p>
        <div class="side-grid">
          <div class="side-stat"><span>Status</span><strong>${esc(w.status)}</strong></div>
          <div class="side-stat"><span>Progress</span><strong>${w.progress}%</strong></div>
          <div class="side-stat"><span>Asset</span><strong>${esc(w.asset)}</strong></div>
          <div class="side-stat"><span>Line</span><strong>${esc(w.line)}</strong></div>
          <div class="side-stat"><span>Technician</span><strong>${esc(t?.name || "Unassigned")}</strong></div>
          <div class="side-stat"><span>Phase</span><strong>${esc(w.phase)}</strong></div>
          <div class="side-stat"><span>Plan / Actual</span><strong>${w.plannedH}h / ${w.actualH}h</strong></div>
          <div class="side-stat"><span>Impact</span><strong>${w.impactTph} tph</strong></div>
          <div class="side-stat"><span>Materials</span><strong class="${w.materials ? "green-text" : "red-text"}">${w.materials ? "OK" : "Missing"}</strong></div>
          <div class="side-stat"><span>Tools</span><strong class="${w.tools ? "green-text" : "red-text"}">${w.tools ? "OK" : "Missing"}</strong></div>
          <div class="side-stat"><span>Safety</span><strong class="${w.safety ? "green-text" : "red-text"}">${w.safety ? "Cleared" : "Hold"}</strong></div>
          <div class="side-stat"><span>Release</span><strong>${esc(w.release)}</strong></div>
        </div>
        ${w.blockReason ? `<h3>Block reason</h3><p class="red-text">${esc(w.blockReason)}</p>` : ""}
        <h3>Notes</h3><p>${esc(w.notes || "—")}</p>
        <h3>Evidence / actions</h3>
        <div class="chip-row">
          <button type="button" class="btn" data-ev="photo">${ico("digital")} Photo</button>
          <button type="button" class="btn" data-ev="sign">${ico("license")} E-sign</button>
          <button type="button" class="btn" data-ev="chat">${ico("ops")} Note</button>
        </div>
        <div class="side-actions" id="prWoActs"></div>
      </div>`);
    root.querySelectorAll("[data-ev]").forEach((b) => (b.onclick = () => window.DOMINIUS?.toast?.(`${b.getAttribute("data-ev")} captured for ${w.id}`)));
  }

  /* ===== WORK TRACKING ===== */
  function renderTracking(el) {
    state = { tab: "kanban", filter: {} };
    el.classList.add("mgmt-main", "prod-main");
    el.innerHTML = shell("Work Tracking", P.plant + " · Live work-order floor control", "line", "");
    root = el;
    root.querySelector("#prBack").onclick = closeSide;
    const k = kpisBase();
    root.querySelector("#prKpis").innerHTML = `
      <div class="exec-card yellow"><span class="exec-val">${k.open}</span><span class="exec-lbl">Open WOs</span></div>
      <div class="exec-card green"><span class="exec-val">${k.prog}</span><span class="exec-lbl">In progress</span></div>
      <div class="exec-card red"><span class="exec-val">${k.blocked}</span><span class="exec-lbl">Blocked</span></div>
      <div class="exec-card red"><span class="exec-val">${k.crit}</span><span class="exec-lbl">Critical open</span></div>
      <div class="exec-card yellow"><span class="exec-val">${k.impact}</span><span class="exec-lbl">tph at risk</span></div>
      <div class="exec-card"><span class="exec-val">${k.mttr}h</span><span class="exec-lbl">MTTR (closed sample)</span></div>`;
    root.querySelector("#prAlerts").innerHTML = alertStrip([
      ...P.workOrders.filter((w) => w.status === "Blocked").map((w) => ({ c: "red", t: `${w.id} blocked — ${w.blockReason || "resource"}` })),
      ...P.workOrders.filter((w) => w.status === "In Progress" && w.actualH > w.plannedH).map((w) => ({ c: "yellow", t: `${w.id} over planned time` })),
      { c: "green", t: `${k.prog} jobs actively executing` },
    ]);
    root.querySelector("#prTabs").innerHTML = `
      <button data-t="kanban" class="active">${ico("grid")} Kanban</button>
      <button data-t="gantt">${ico("calendar")} Live Gantt</button>
      <button data-t="heat">${ico("ops")} Plant heatmap</button>
      <button data-t="list">${ico("records")} Critical list</button>`;
    root.querySelector("#prFilters").innerHTML = filtersHtml(`<button class="btn btn-primary" id="prTick">${ico("spark")} Simulate progress</button>`);

    const paint = () => {
      const list = filterWOs(P.workOrders);
      const panel = root.querySelector("#prPanel");
      if (state.tab === "kanban") {
        const cols = ["Planned", "In Progress", "Paused", "Blocked", "Completed"];
        panel.innerHTML = `<div class="prod-kanban">${cols
          .map((col) => {
            const items = list.filter((w) => w.status === col);
            return `<div class="prod-col"><div class="prod-col-h">${esc(col)} <span>${items.length}</span></div>
              ${items
                .map(
                  (w) => `<button type="button" class="prod-card crit-${w.crit}" data-wo="${w.id}">
                  <strong>${esc(w.id)}</strong>
                  <span>${esc(w.title)}</span>
                  <div class="prod-card-m"><i class="crit-pip ${priColor(w.priority)}"></i>${esc(w.priority)} · ${w.progress}%
                  <div class="hbar-track"><div class="bar-fill ${stColor(w.status)}" style="width:${w.progress}%"></div></div></div>
                  <small>${esc(w.line)} · ${esc(tech(w.techId)?.name || "Unassigned")}</small>
                </button>`
                )
                .join("")}</div>`;
          })
          .join("")}</div>`;
      } else if (state.tab === "gantt") {
        panel.innerHTML = `<div class="panel-card"><h3>In-flight work (progress bars)</h3>${list
          .filter((w) => ["In Progress", "Paused", "Blocked"].includes(w.status))
          .map(
            (w) => `<div class="pe-pvr" data-wo="${w.id}" style="cursor:pointer">
            <div><strong>${esc(w.id)}</strong> ${esc(w.title)} <span class="risk-badge ${stColor(w.status)}">${esc(w.status)}</span></div>
            <div class="hbar-track"><div class="bar-fill ${w.blocked ? "red" : "green"}" style="width:${w.progress}%"></div></div>
            <div class="muted">${w.progress}% · ${esc(w.phase)} · impact ${w.impactTph} tph</div></div>`
          )
          .join("")}</div>`;
      } else if (state.tab === "heat") {
        panel.innerHTML = `<div class="pe-bay-grid">${P.lines
          .map((line) => {
            const jobs = P.workOrders.filter((w) => w.line === line && !["Completed", "Cancelled"].includes(w.status));
            const blocked = jobs.some((j) => j.status === "Blocked" || j.crit === "red");
            const maint = jobs.some((j) => j.status === "In Progress");
            const c = blocked ? "red" : maint ? "yellow" : "green";
            return `<div class="pe-bay ${c}"><strong>${esc(line)}</strong>
              <span class="risk-badge ${c}">${c === "green" ? "OK" : c === "yellow" ? "Maintenance" : "At risk / stop risk"}</span>
              <small>${jobs.length} open WO(s)</small></div>`;
          })
          .join("")}</div>`;
      } else {
        panel.innerHTML = `<div class="panel-card"><table class="data-table rp-table"><thead><tr>
          <th>Pri</th><th>WO</th><th>Title</th><th>Line</th><th>Status</th><th>%</th><th>Impact</th></tr></thead><tbody>
          ${list
            .filter((w) => w.priority === "Critical" || w.priority === "High")
            .map(
              (w) => `<tr data-wo="${w.id}" class="pe-row"><td><i class="crit-pip ${priColor(w.priority)}"></i></td>
              <td><strong>${esc(w.id)}</strong></td><td>${esc(w.title)}</td><td>${esc(w.line)}</td>
              <td>${esc(w.status)}</td><td>${w.progress}%</td><td>${w.impactTph} tph</td></tr>`
            )
            .join("")}</tbody></table></div>`;
      }
      panel.querySelectorAll("[data-wo]").forEach((el) => {
        el.onclick = () => {
          const w = wo(el.getAttribute("data-wo"));
          if (!w) return;
          woSide(w);
          const acts = root.querySelector("#prWoActs");
          if (!acts) return;
          acts.innerHTML = `
            <button class="btn btn-primary" data-st="In Progress">Start / Resume</button>
            <button class="btn" data-st="Paused">Pause</button>
            <button class="btn" data-st="Blocked">Mark blocked</button>
            <button class="btn" data-st="Completed">Complete</button>
            <button class="btn" data-prog="+10">+10% progress</button>`;
          acts.querySelectorAll("[data-st]").forEach((b) => {
            b.onclick = () => {
              w.status = b.getAttribute("data-st");
              if (w.status === "Completed") w.progress = 100;
              if (w.status === "In Progress" && w.progress === 0) w.progress = 10;
              w.blocked = w.status === "Blocked";
              save();
              window.DOMINIUS?.toast?.(`${w.id} → ${w.status}`);
              paint();
              woSide(w);
            };
          });
          acts.querySelector("[data-prog]").onclick = () => {
            w.progress = Math.min(100, w.progress + 10);
            w.actualH = +(w.actualH + 0.3).toFixed(1);
            if (w.progress >= 100) w.status = "Completed";
            save();
            paint();
            woSide(w);
          };
        };
      });
    };

    root.querySelector("#prTabs").onclick = (e) => {
      const b = e.target.closest("[data-t]");
      if (!b) return;
      state.tab = b.getAttribute("data-t");
      root.querySelectorAll("#prTabs button").forEach((x) => x.classList.toggle("active", x === b));
      paint();
    };
    bindFilters(paint);
    root.querySelector("#prTick").onclick = () => {
      P.workOrders.forEach((w) => {
        if (w.status === "In Progress") {
          w.progress = Math.min(99, w.progress + 5);
          w.actualH = +(w.actualH + 0.2).toFixed(1);
        }
      });
      save();
      window.DOMINIUS?.toast?.("Progress tick applied");
      paint();
      const k = kpisBase();
      // refresh kpis
      root.querySelector("#prKpis").innerHTML = root.querySelector("#prKpis").innerHTML; // keep; repaint full
      renderTracking(el);
    };
    paint();
    return true;
  }

  /* ===== TECHNICIAN ASSIGNMENT ===== */
  function renderAssign(el) {
    state = { tab: "board", filter: {} };
    el.classList.add("mgmt-main", "prod-main");
    el.innerHTML = shell("Technician Assignment", P.plant + " · Smart matching, crews, load balance", "training", "");
    root = el;
    root.querySelector("#prBack").onclick = closeSide;
    const un = P.workOrders.filter((w) => !w.techId && w.status !== "Completed").length;
    const ov = P.technicians.filter((t) => t.load >= 90).length;
    root.querySelector("#prKpis").innerHTML = `
      <div class="exec-card yellow"><span class="exec-val">${un}</span><span class="exec-lbl">Unassigned open WOs</span></div>
      <div class="exec-card red"><span class="exec-val">${ov}</span><span class="exec-lbl">Overloaded techs</span></div>
      <div class="exec-card"><span class="exec-val">${P.technicians.length}</span><span class="exec-lbl">Technicians</span></div>
      <div class="exec-card green"><span class="exec-val">${P.matches.length}</span><span class="exec-lbl">Match suggestions</span></div>`;
    root.querySelector("#prAlerts").innerHTML = alertStrip([
      { c: "red", t: "R. Diaz at 95% load — avoid new CM" },
      { c: "yellow", t: "WO-6207 unassigned critical ECS protection" },
      { c: "yellow", t: "Optical skill scarce on Night shift" },
      { c: "green", t: "C. Reed best match for optical valve work" },
    ]);
    root.querySelector("#prTabs").innerHTML = `
      <button data-t="board" class="active">${ico("grid")} Assign board</button>
      <button data-t="match">${ico("spark")} Smart matcher</button>
      <button data-t="load">${ico("reliability")} Load heatmap</button>
      <button data-t="gantt">${ico("calendar")} Assignment Gantt</button>`;
    root.querySelector("#prFilters").innerHTML = filtersHtml(`<button class="btn btn-primary" id="prAutoA">${ico("spark")} Auto-assign all ready</button>`);

    const paint = () => {
      const list = filterWOs(P.workOrders.filter((w) => w.status !== "Completed" && w.status !== "Cancelled"));
      const panel = root.querySelector("#prPanel");
      if (state.tab === "board") {
        panel.innerHTML = `<div class="two-col">
          <div class="panel-card"><h3>Pending / assignable WOs</h3>
            <table class="data-table rp-table"><thead><tr><th>WO</th><th>Title</th><th>Pri</th><th>Tech</th><th></th></tr></thead><tbody>
            ${list
              .map(
                (w) => `<tr><td><strong>${esc(w.id)}</strong></td><td>${esc(w.title)}</td>
              <td><i class="crit-pip ${priColor(w.priority)}"></i></td>
              <td>${esc(tech(w.techId)?.name || "—")}</td>
              <td><button class="btn" data-assign="${w.id}">Assign</button></td></tr>`
              )
              .join("")}</tbody></table></div>
          <div class="panel-card"><h3>Technicians</h3>${P.technicians
            .map(
              (t) => `<div class="hbar-row"><button class="linkish" data-tech="${t.id}">${esc(t.name)}</button>
              <div class="hbar-track"><div class="bar-fill ${t.load >= 90 ? "red" : t.load >= 75 ? "yellow" : "green"}" style="width:${t.load}%"></div></div>
              <strong>${t.load}%</strong></div>`
            )
            .join("")}</div></div>`;
      } else if (state.tab === "match") {
        panel.innerHTML = `<div class="panel-card"><h3>Matching scores</h3>
          ${P.matches
            .map((m) => {
              const w = wo(m.woId);
              const t = tech(m.techId);
              return `<div class="prod-match">
                <div><strong>${esc(m.woId)}</strong> → <strong>${esc(t?.name)}</strong>
                <span class="risk-badge ${m.score >= 85 ? "green" : m.score >= 70 ? "yellow" : "red"}">${m.score}</span></div>
                <div class="muted">${esc(w?.title || "")}</div>
                <div class="chip-row">${m.reasons.map((r) => `<span class="chip">${esc(r)}</span>`).join("")}</div>
                <button class="btn btn-primary" data-apply="${m.woId}|${m.techId}">Apply match</button>
              </div>`;
            })
            .join("")}</div>`;
      } else if (state.tab === "load") {
        panel.innerHTML = `<div class="panel-card"><h3>Utilization heatmap</h3>${P.technicians
          .map(
            (t) => `<div class="hbar-row"><span>${esc(t.name)} <small>${esc(t.skills.join(", "))}</small></span>
            <div class="hbar-track"><div class="bar-fill ${t.load >= 90 ? "red" : t.load >= 75 ? "yellow" : "green"}" style="width:${t.load}%"></div></div>
            <strong class="${t.load >= 90 ? "red" : t.load >= 75 ? "yellow" : "green"}-text">${t.load}%</strong></div>`
          )
          .join("")}</div>`;
      } else {
        panel.innerHTML = `<div class="panel-card"><h3>Assignments by technician</h3>${P.technicians
          .map((t) => {
            const jobs = P.workOrders.filter((w) => w.techId === t.id && w.status !== "Completed");
            return `<div class="prod-asg-row"><strong>${esc(t.name)}</strong>
              <div class="chip-row">${jobs.map((j) => `<span class="chip accent" data-wo="${j.id}">${esc(j.id)}</span>`).join("") || '<span class="muted">No open jobs</span>'}</div></div>`;
          })
          .join("")}</div>`;
      }
      panel.querySelectorAll("[data-assign]").forEach((b) => {
        b.onclick = () => openAssignModal(b.getAttribute("data-assign"));
      });
      panel.querySelectorAll("[data-apply]").forEach((b) => {
        b.onclick = () => {
          const [wid, tid] = b.getAttribute("data-apply").split("|");
          const w = wo(wid);
          if (w) {
            w.techId = tid;
            if (w.status === "Planned") w.status = "Planned";
            save();
            window.DOMINIUS?.toast?.(`${wid} assigned to ${tech(tid)?.name}`);
            paint();
          }
        };
      });
      panel.querySelectorAll("[data-tech]").forEach((b) => {
        b.onclick = () => {
          const t = tech(b.getAttribute("data-tech"));
          openSide(`<div class="side-head"><div><div class="side-code">${esc(t.shift)}</div><h2>${esc(t.name)}</h2></div>
            <button class="icon-btn" id="prClose">${ico("chevronRight")}</button></div>
            <div class="side-body"><div class="chip-row">${t.skills.map((s) => `<span class="chip accent">${esc(s)}</span>`).join("")}</div>
            <p>Load ${t.load}% · Match base score ${t.scoreBase}</p>
            <h3>Open jobs</h3><ul class="side-list">${P.workOrders
              .filter((w) => w.techId === t.id && w.status !== "Completed")
              .map((w) => `<li>${esc(w.id)} — ${esc(w.title)}</li>`)
              .join("") || "<li>None</li>"}</ul></div>`);
        };
      });
      panel.querySelectorAll("[data-wo]").forEach((el) => {
        el.onclick = () => {
          const w = wo(el.getAttribute("data-wo"));
          if (w) woSide(w);
        };
      });
    };

    function openAssignModal(wid) {
      const w = wo(wid);
      const ranked = P.technicians
        .map((t) => {
          let score = t.scoreBase - t.load * 0.3;
          if (w.line === "Optical" && t.skills.includes("Optical")) score += 15;
          if (w.line === "Baling" && t.skills.includes("Hydraulics")) score += 12;
          if (w.type === "PdM" && t.skills.includes("PdM")) score += 10;
          if (t.load >= 90) score -= 20;
          return { t, score: Math.round(score) };
        })
        .sort((a, b) => b.score - a.score);
      openSide(`<div class="side-head"><div><div class="side-code">${esc(wid)}</div><h2>Assign technician</h2></div>
        <button class="icon-btn" id="prClose">${ico("chevronRight")}</button></div>
        <div class="side-body"><p>${esc(w.title)}</p>
        ${ranked
          .map(
            (r) => `<div class="prod-match"><div><strong>${esc(r.t.name)}</strong>
            <span class="risk-badge ${r.score >= 80 ? "green" : r.score >= 65 ? "yellow" : "red"}">${r.score}</span></div>
            <div class="muted">Load ${r.t.load}% · ${esc(r.t.skills.join(", "))}</div>
            <button class="btn" data-pick="${r.t.id}">Select</button></div>`
          )
          .join("")}</div>`);
      root.querySelectorAll("[data-pick]").forEach((b) => {
        b.onclick = () => {
          w.techId = b.getAttribute("data-pick");
          save();
          window.DOMINIUS?.toast?.(`${wid} → ${tech(w.techId)?.name}`);
          closeSide();
          paint();
        };
      });
    }

    root.querySelector("#prTabs").onclick = (e) => {
      const b = e.target.closest("[data-t]");
      if (!b) return;
      state.tab = b.getAttribute("data-t");
      root.querySelectorAll("#prTabs button").forEach((x) => x.classList.toggle("active", x === b));
      paint();
    };
    bindFilters(paint);
    root.querySelector("#prAutoA").onclick = () => {
      let n = 0;
      P.workOrders.forEach((w) => {
        if (!w.techId && w.status === "Planned" && w.materials && w.release !== "hold") {
          const best = P.technicians.filter((t) => t.load < 92).sort((a, b) => a.load - b.load)[0];
          if (best) {
            w.techId = best.id;
            best.load = Math.min(100, best.load + 5);
            n++;
          }
        }
      });
      save();
      window.DOMINIUS?.toast?.(`Auto-assigned ${n} WO(s)`);
      paint();
    };
    paint();
    return true;
  }

  /* ===== PROGRESS MONITORING ===== */
  function renderProgress(el) {
    state = { tab: "dash", filter: {} };
    el.classList.add("mgmt-main", "prod-main");
    el.innerHTML = shell("Progress Monitoring", P.plant + " · Plan vs real · production impact", "reliability", "");
    root = el;
    root.querySelector("#prBack").onclick = closeSide;
    const k = kpisBase();
    const avgProg = Math.round(
      P.workOrders.filter((w) => w.status === "In Progress").reduce((s, w) => s + w.progress, 0) /
        Math.max(1, P.workOrders.filter((w) => w.status === "In Progress").length)
    );
    root.querySelector("#prKpis").innerHTML = `
      <div class="exec-card green"><span class="exec-val">${avgProg || 0}%</span><span class="exec-lbl">Avg in-progress</span></div>
      <div class="exec-card red"><span class="exec-val">${k.impact}</span><span class="exec-lbl">tph impacted</span></div>
      <div class="exec-card yellow"><span class="exec-val">${Math.round(k.impact * 1.2)}</span><span class="exec-lbl">Est. lost tons / shift</span></div>
      <div class="exec-card yellow"><span class="exec-val">${(k.impact * 0.02).toFixed(1)}</span><span class="exec-lbl">OEE pts at risk</span></div>
      <div class="exec-card red"><span class="exec-val">${k.blocked}</span><span class="exec-lbl">Bottlenecks</span></div>`;
    root.querySelector("#prAlerts").innerHTML = alertStrip([
      { c: "red", t: "Optical line: parts-blocked valve bank — purity/OEE risk" },
      { c: "red", t: "Infeed belt repair delayed — feed rate reduced" },
      { c: "yellow", t: "Baling HPU job 55% — watch window overrun" },
      { c: "green", t: "LOTO audit Optical zone completed" },
    ]);
    root.querySelector("#prTabs").innerHTML = `
      <button data-t="dash" class="active">${ico("grid")} Impact dashboard</button>
      <button data-t="lines">${ico("ops")} Progress by line</button>
      <button data-t="table">${ico("records")} In-progress table</button>
      <button data-t="windows">${ico("calendar")} Maintenance windows</button>`;
    root.querySelector("#prFilters").innerHTML = filtersHtml();

    const paint = () => {
      const list = filterWOs(P.workOrders);
      const panel = root.querySelector("#prPanel");
      if (state.tab === "dash") {
        panel.innerHTML = `<div class="two-col">
          <div class="panel-card"><h3>Plan vs actual (active)</h3>${list
            .filter((w) => ["In Progress", "Paused", "Blocked"].includes(w.status))
            .map((w) => {
              const max = Math.max(w.plannedH, w.actualH, 0.1);
              return `<div class="pe-pvr"><strong>${esc(w.id)}</strong>
                <div class="pe-pvr-row"><span>Plan</span><div class="hbar-track"><div class="bar-fill blue" style="width:${(w.plannedH / max) * 100}%"></div></div><strong>${w.plannedH}h</strong></div>
                <div class="pe-pvr-row"><span>Actual</span><div class="hbar-track"><div class="bar-fill ${w.actualH > w.plannedH ? "red" : "green"}" style="width:${(w.actualH / max) * 100}%"></div></div><strong>${w.actualH}h</strong></div>
                <div class="muted">Progress ${w.progress}% · Impact ${w.impactTph} tph</div></div>`;
            })
            .join("")}</div>
          <div class="panel-card"><h3>Production impact ranking</h3><ol class="rank-ol">${list
            .filter((w) => w.status !== "Completed")
            .sort((a, b) => b.impactTph - a.impactTph)
            .slice(0, 8)
            .map((w, i) => `<li><span class="rank-n">${i + 1}</span><span class="rank-name">${esc(w.id)} ${esc(w.line)}</span><span class="rank-val">${w.impactTph} tph</span></li>`)
            .join("")}</ol></div></div>`;
      } else if (state.tab === "lines") {
        panel.innerHTML = `<div class="pe-bay-grid">${P.lines
          .map((line) => {
            const jobs = list.filter((w) => w.line === line && w.status !== "Completed");
            const avg = jobs.length ? Math.round(jobs.reduce((s, w) => s + w.progress, 0) / jobs.length) : 100;
            const late = jobs.some((w) => w.actualH > w.plannedH || w.status === "Blocked");
            const c = late ? "red" : avg < 50 && jobs.length ? "yellow" : "green";
            return `<div class="pe-bay ${c}"><strong>${esc(line)}</strong>
              <span>${avg}% avg progress</span>
              <div class="hbar-track"><div class="bar-fill ${c}" style="width:${avg}%"></div></div>
              <small>${jobs.length} open · impact ${jobs.reduce((s, w) => s + w.impactTph, 0)} tph</small></div>`;
          })
          .join("")}</div>`;
      } else if (state.tab === "table") {
        panel.innerHTML = `<div class="panel-card"><table class="data-table rp-table"><thead><tr>
          <th>WO</th><th>Status</th><th>%</th><th>Phase</th><th>Plan</th><th>Actual</th><th>Impact</th></tr></thead><tbody>
          ${list
            .filter((w) => w.status !== "Completed")
            .map(
              (w) => `<tr data-wo="${w.id}" class="pe-row"><td><strong>${esc(w.id)}</strong></td><td>${esc(w.status)}</td>
              <td>${w.progress}%</td><td>${esc(w.phase)}</td><td>${w.plannedH}h</td><td>${w.actualH}h</td><td>${w.impactTph}</td></tr>`
            )
            .join("")}</tbody></table></div>`;
      } else {
        panel.innerHTML = `<div class="panel-card"><h3>Maintenance windows vs production</h3>
          <ul class="side-list">
            <li><strong>Optical</strong> — ASAP quality window (valve bank) · status blocked on parts</li>
            <li><strong>Primary</strong> — Wed 06:00–10:00 Trommel PdM · coordinating with Ops</li>
            <li><strong>Infeed</strong> — rolling repair · line at reduced rate</li>
            <li><strong>Baling</strong> — HPU service in progress · watch shipping buffer</li>
            <li><strong>Metal</strong> — ECS protection PM on hold (spares)</li>
          </ul>
          <p class="muted">Linked to Area Coordination for gate approvals.</p></div>`;
      }
      panel.querySelectorAll("[data-wo]").forEach((el) => {
        el.onclick = () => {
          const w = wo(el.getAttribute("data-wo"));
          if (w) woSide(w);
        };
      });
    };
    root.querySelector("#prTabs").onclick = (e) => {
      const b = e.target.closest("[data-t]");
      if (!b) return;
      state.tab = b.getAttribute("data-t");
      root.querySelectorAll("#prTabs button").forEach((x) => x.classList.toggle("active", x === b));
      paint();
    };
    bindFilters(paint);
    paint();
    return true;
  }

  /* ===== WORK RELEASE ===== */
  function renderRelease(el) {
    state = { tab: "queue", filter: {} };
    el.classList.add("mgmt-main", "prod-main");
    el.innerHTML = shell("Work Release", P.plant + " · Controlled release with prerequisites", "qc", "");
    root = el;
    root.querySelector("#prBack").onclick = closeSide;
    const ready = P.workOrders.filter((w) => w.release === "ready").length;
    const hold = P.workOrders.filter((w) => w.release === "hold").length;
    const rel = P.workOrders.filter((w) => w.release === "released").length;
    root.querySelector("#prKpis").innerHTML = `
      <div class="exec-card yellow"><span class="exec-val">${ready}</span><span class="exec-lbl">Ready to release</span></div>
      <div class="exec-card red"><span class="exec-val">${hold}</span><span class="exec-lbl">On hold</span></div>
      <div class="exec-card green"><span class="exec-val">${rel}</span><span class="exec-lbl">Released</span></div>
      <div class="exec-card"><span class="exec-val">${P.workOrders.filter((w) => w.release === "draft").length}</span><span class="exec-lbl">Draft</span></div>`;
    root.querySelector("#prAlerts").innerHTML = alertStrip([
      { c: "red", t: "WO-6207 hold — critical spare missing" },
      { c: "yellow", t: "WO-6211 draft — hot-work permit incomplete" },
      { c: "green", t: "WO-6204 ready for release (Trommel PdM)" },
    ]);
    root.querySelector("#prTabs").innerHTML = `
      <button data-t="queue" class="active">${ico("qc")} Release queue</button>
      <button data-t="checks">${ico("safety")} Prerequisites</button>`;
    root.querySelector("#prFilters").innerHTML = filtersHtml();

    const paint = () => {
      const list = filterWOs(P.workOrders);
      const panel = root.querySelector("#prPanel");
      if (state.tab === "queue") {
        panel.innerHTML = `<div class="panel-card"><table class="data-table rp-table"><thead><tr>
          <th>WO</th><th>Title</th><th>Release</th><th>Mat</th><th>Tools</th><th>Safety</th><th>Tech</th><th></th></tr></thead><tbody>
          ${list
            .map((w) => {
              const ok = w.materials && w.tools && w.safety && w.techId;
              return `<tr><td><strong>${esc(w.id)}</strong></td><td>${esc(w.title)}</td>
              <td><span class="risk-badge ${w.release === "released" || w.release === "closed" ? "green" : w.release === "hold" ? "red" : "yellow"}">${esc(w.release)}</span></td>
              <td class="${w.materials ? "green-text" : "red-text"}">${w.materials ? "OK" : "NO"}</td>
              <td class="${w.tools ? "green-text" : "red-text"}">${w.tools ? "OK" : "NO"}</td>
              <td class="${w.safety ? "green-text" : "red-text"}">${w.safety ? "OK" : "NO"}</td>
              <td>${esc(tech(w.techId)?.name || "—")}</td>
              <td>${
                w.release === "ready" || w.release === "draft"
                  ? `<button class="btn btn-primary" data-rel="${w.id}" ${ok ? "" : "disabled"}>Release</button>`
                  : w.release === "hold"
                    ? `<button class="btn" data-hold="${w.id}">Review</button>`
                    : "—"
              }</td></tr>`;
            })
            .join("")}</tbody></table>
          <p class="muted">Release requires materials + tools + safety + assignee (configurable gates).</p></div>`;
      } else {
        panel.innerHTML = `<div class="panel-card"><h3>Prerequisite matrix</h3>
          <ul class="side-list">
            <li><strong>Materials</strong> — Material Planning reservation confirmed</li>
            <li><strong>Tools</strong> — Tools Planning kit reserved / calibrated</li>
            <li><strong>Labor</strong> — Technician Assignment complete</li>
            <li><strong>Safety</strong> — LOTO / permits / Area Coordination gate</li>
            <li><strong>Bay</strong> — Hangar/Work Bay booked if heavy work</li>
          </ul>
          <table class="data-table rp-table"><thead><tr><th>WO</th><th>All gates</th></tr></thead><tbody>
          ${list
            .map((w) => {
              const ok = w.materials && w.tools && w.safety && !!w.techId;
              return `<tr><td>${esc(w.id)}</td><td class="${ok ? "green-text" : "red-text"}">${ok ? "PASS" : "FAIL"}</td></tr>`;
            })
            .join("")}</tbody></table></div>`;
      }
      panel.querySelectorAll("[data-rel]").forEach((b) => {
        b.onclick = () => {
          const w = wo(b.getAttribute("data-rel"));
          if (!w) return;
          if (!(w.materials && w.tools && w.safety && w.techId)) {
            window.DOMINIUS?.toast?.("Cannot release — prerequisites incomplete");
            return;
          }
          w.release = "released";
          if (w.status === "Planned") w.status = "In Progress";
          save();
          window.DOMINIUS?.toast?.(`${w.id} released to floor`);
          paint();
        };
      });
      panel.querySelectorAll("[data-hold]").forEach((b) => {
        b.onclick = () => {
          const w = wo(b.getAttribute("data-hold"));
          if (w) {
            woSide(w);
            window.DOMINIUS?.toast?.("Resolve hold reasons in Materials/Tools before release");
          }
        };
      });
    };
    root.querySelector("#prTabs").onclick = (e) => {
      const b = e.target.closest("[data-t]");
      if (!b) return;
      state.tab = b.getAttribute("data-t");
      root.querySelectorAll("#prTabs button").forEach((x) => x.classList.toggle("active", x === b));
      paint();
    };
    bindFilters(paint);
    paint();
    return true;
  }

  /* ===== AREA COORDINATION ===== */
  function renderCoord(el) {
    state = { tab: "areas" };
    el.classList.add("mgmt-main", "prod-main");
    el.innerHTML = shell("Area Coordination", P.plant + " · Ops ↔ Maintenance windows & gates", "ops", "");
    root = el;
    root.querySelector("#prBack").onclick = closeSide;
    root.querySelector("#prKpis").innerHTML = `
      <div class="exec-card"><span class="exec-val">${P.areas.length}</span><span class="exec-lbl">Areas</span></div>
      <div class="exec-card red"><span class="exec-val">${P.areas.filter((a) => a.status === "red").length}</span><span class="exec-lbl">Critical areas</span></div>
      <div class="exec-card yellow"><span class="exec-val">${P.coordination.filter((c) => c.status === "pending").length}</span><span class="exec-lbl">Pending requests</span></div>
      <div class="exec-card green"><span class="exec-val">${P.areas.filter((a) => a.gateOpen).length}</span><span class="exec-lbl">Gates open</span></div>`;
    root.querySelector("#prAlerts").innerHTML = alertStrip([
      { c: "red", t: "Optical gate closed — quality maintenance priority" },
      { c: "yellow", t: "Infeed coordination: production requested belt priority" },
      { c: "green", t: "Primary gate open for Trommel window Wed" },
    ]);
    root.querySelector("#prTabs").innerHTML = `
      <button data-t="areas" class="active">${ico("ops")} Area board</button>
      <button data-t="req">${ico("records")} Coordination requests</button>`;
    root.querySelector("#prFilters").innerHTML = `<button class="btn btn-primary" id="prNewReq">${ico("spark")} New request</button>`;

    const paint = () => {
      const panel = root.querySelector("#prPanel");
      if (state.tab === "areas") {
        panel.innerHTML = `<div class="pe-bay-grid">${P.areas
          .map(
            (a) => `<button type="button" class="pe-bay ${a.status}" data-area="${a.id}">
            <strong>${esc(a.name)}</strong>
            <span class="risk-badge ${a.status}">${a.gateOpen ? "Gate OPEN" : "Gate CLOSED"}</span>
            <small>Ops: ${esc(a.owner)} · Mx: ${esc(a.maintContact)}</small>
            <small>Active WOs: ${a.activeWOs}</small>
            <small>Window: ${esc(a.nextWindow)}</small>
            <div class="muted">${esc(a.note)}</div>
          </button>`
          )
          .join("")}</div>`;
      } else {
        panel.innerHTML = `<div class="panel-card"><table class="data-table rp-table"><thead><tr>
          <th>ID</th><th>From→To</th><th>Area</th><th>Request</th><th>When</th><th>Status</th><th></th></tr></thead><tbody>
          ${P.coordination
            .map(
              (c) => `<tr><td>${esc(c.id)}</td><td>${esc(c.from)}→${esc(c.to)}</td><td>${esc(c.area)}</td>
              <td>${esc(c.title)}</td><td>${esc(c.when)}</td>
              <td><span class="risk-badge ${c.status === "approved" ? "green" : c.status === "pending" ? "yellow" : "red"}">${esc(c.status)}</span></td>
              <td>${c.status === "pending" ? `<button class="btn" data-ap="${c.id}">Approve</button>` : "—"}</td></tr>`
            )
            .join("")}</tbody></table></div>`;
      }
      panel.querySelectorAll("[data-area]").forEach((b) => {
        b.onclick = () => {
          const a = P.areas.find((x) => x.id === b.getAttribute("data-area"));
          openSide(`<div class="side-head"><div><div class="side-code">Area coordination</div><h2>${esc(a.name)}</h2></div>
            <button class="icon-btn" id="prClose">${ico("chevronRight")}</button></div>
            <div class="side-body">
              <div class="side-grid">
                <div class="side-stat"><span>Gate</span><strong>${a.gateOpen ? "OPEN" : "CLOSED"}</strong></div>
                <div class="side-stat"><span>Status</span><strong>${esc(a.status)}</strong></div>
                <div class="side-stat"><span>Ops owner</span><strong>${esc(a.owner)}</strong></div>
                <div class="side-stat"><span>Mx contact</span><strong>${esc(a.maintContact)}</strong></div>
              </div>
              <p>${esc(a.note)}</p>
              <p class="muted">Next window: ${esc(a.nextWindow)}</p>
              <div class="side-actions">
                <button class="btn btn-primary" id="prGate">${a.gateOpen ? "Close gate" : "Open gate"}</button>
              </div>
            </div>`);
          root.querySelector("#prGate").onclick = () => {
            a.gateOpen = !a.gateOpen;
            save();
            window.DOMINIUS?.toast?.(`${a.name} gate ${a.gateOpen ? "OPEN" : "CLOSED"}`);
            paint();
            closeSide();
          };
        };
      });
      panel.querySelectorAll("[data-ap]").forEach((b) => {
        b.onclick = () => {
          const c = P.coordination.find((x) => x.id === b.getAttribute("data-ap"));
          if (c) {
            c.status = "approved";
            save();
            window.DOMINIUS?.toast?.(`${c.id} approved`);
            paint();
          }
        };
      });
    };
    root.querySelector("#prTabs").onclick = (e) => {
      const b = e.target.closest("[data-t]");
      if (!b) return;
      state.tab = b.getAttribute("data-t");
      root.querySelectorAll("#prTabs button").forEach((x) => x.classList.toggle("active", x === b));
      paint();
    };
    root.querySelector("#prNewReq").onclick = () => window.DOMINIUS?.toast?.("Coordination request draft created");
    paint();
    return true;
  }

  /* ===== PRIORITY MANAGEMENT ===== */
  function scoreWO(w) {
    let s = 0;
    if (w.priority === "Critical" || w.crit === "red") s += 40;
    if (w.priority === "High") s += 25;
    if (w.priority === "Medium") s += 10;
    s += Math.min(30, w.impactTph / 4);
    if (w.blocked) s += 15;
    if (!w.materials || !w.tools) s -= 10;
    if (w.type === "INSP" && w.crit === "red") s += 10;
    if (w.release === "hold") s += 5;
    return Math.round(s);
  }

  function renderPriority(el) {
    state = { tab: "backlog", filter: {}, whatIf: 0 };
    el.classList.add("mgmt-main", "prod-main");
    el.innerHTML = shell("Priority Management", P.plant + " · Multi-criteria backlog & risk matrix", "bolt", "");
    root = el;
    root.querySelector("#prBack").onclick = closeSide;
    const open = P.workOrders.filter((w) => w.status !== "Completed");
    root.querySelector("#prKpis").innerHTML = `
      <div class="exec-card red"><span class="exec-val">${open.filter((w) => w.priority === "Critical").length}</span><span class="exec-lbl">Critical backlog</span></div>
      <div class="exec-card yellow"><span class="exec-val">${open.filter((w) => w.priority === "High").length}</span><span class="exec-lbl">High priority</span></div>
      <div class="exec-card"><span class="exec-val">${open.length}</span><span class="exec-lbl">Open backlog</span></div>
      <div class="exec-card green"><span class="exec-val">${P.priorityRules.length}</span><span class="exec-lbl">Active rules</span></div>`;
    root.querySelector("#prAlerts").innerHTML = alertStrip([
      { c: "red", t: "Critical optical job blocked — protect purity KPIs" },
      { c: "yellow", t: "Medium welding job may starve if not slotted" },
      { c: "green", t: "Safety inspections locked at top priority" },
    ]);
    root.querySelector("#prTabs").innerHTML = `
      <button data-t="backlog" class="active">${ico("bolt")} Prioritized backlog</button>
      <button data-t="matrix">${ico("grid")} Risk × impact matrix</button>
      <button data-t="rules">${ico("strategy")} Priority rules</button>
      <button data-t="whatif">${ico("predictive")} What-if</button>`;
    root.querySelector("#prFilters").innerHTML = filtersHtml(`<button class="btn btn-primary" id="prRescore">${ico("spark")} Re-score all</button>`);

    const paint = () => {
      const list = filterWOs(P.workOrders.filter((w) => w.status !== "Completed"))
        .map((w) => ({ w, score: scoreWO(w) + (state.whatIf && w.line === "Optical" ? state.whatIf : 0) }))
        .sort((a, b) => b.score - a.score);
      const panel = root.querySelector("#prPanel");
      if (state.tab === "backlog") {
        panel.innerHTML = `<div class="panel-card"><table class="data-table rp-table"><thead><tr>
          <th>#</th><th>Score</th><th>Pri</th><th>WO</th><th>Title</th><th>Line</th><th>Impact</th><th></th></tr></thead><tbody>
          ${list
            .map(
              (x, i) => `<tr><td>${i + 1}</td>
              <td><strong class="${x.score >= 70 ? "red-text" : x.score >= 40 ? "yellow-text" : "green-text"}">${x.score}</strong></td>
              <td><select data-pri="${x.w.id}">
                ${["Critical", "High", "Medium", "Low"].map((p) => `<option ${x.w.priority === p ? "selected" : ""}>${p}</option>`).join("")}
              </select></td>
              <td><strong>${esc(x.w.id)}</strong></td><td>${esc(x.w.title)}</td><td>${esc(x.w.line)}</td>
              <td>${x.w.impactTph}</td>
              <td><button class="btn" data-wo="${x.w.id}">Detail</button></td></tr>`
            )
            .join("")}</tbody></table></div>`;
      } else if (state.tab === "matrix") {
        // simple 3x3 buckets
        const cell = (risk, impact) =>
          list.filter((x) => {
            const r = x.w.crit === "red" ? "H" : x.w.crit === "yellow" ? "M" : "L";
            const im = x.w.impactTph >= 50 ? "H" : x.w.impactTph >= 20 ? "M" : "L";
            return r === risk && im === impact;
          });
        const bucket = (risk, impact, color) => {
          const items = cell(risk, impact);
          return `<div class="prod-mx ${color}"><div class="prod-mx-h">Risk ${risk} · Impact ${impact}</div>
            ${items.map((x) => `<div class="chip" data-wo="${x.w.id}">${esc(x.w.id)}</div>`).join("") || "<span class='muted'>—</span>"}</div>`;
        };
        panel.innerHTML = `<div class="panel-card"><h3>Risk vs production impact</h3>
          <div class="prod-matrix">
            ${bucket("H", "H", "red")}${bucket("H", "M", "red")}${bucket("H", "L", "yellow")}
            ${bucket("M", "H", "red")}${bucket("M", "M", "yellow")}${bucket("M", "L", "yellow")}
            ${bucket("L", "H", "yellow")}${bucket("L", "M", "green")}${bucket("L", "L", "green")}
          </div></div>`;
      } else if (state.tab === "rules") {
        panel.innerHTML = `<div class="panel-card"><h3>Scoring rules (RCM-aligned)</h3>
          <table class="data-table rp-table"><thead><tr><th>Rule</th><th>Weight</th><th>Locked</th></tr></thead><tbody>
          ${P.priorityRules.map((r) => `<tr><td>${esc(r.name)}</td><td>${r.weight}</td><td>${r.locked ? "Yes" : "No"}</td></tr>`).join("")}
          </tbody></table>
          <p class="muted">Safety locks cannot be downgraded. Optical/Baler/Trommel/ECS inherit high asset criticality.</p></div>`;
      } else {
        panel.innerHTML = `<div class="panel-card"><h3>What-if: boost Optical priority</h3>
          <label class="rp-field">Extra score for Optical line WOs
            <input type="range" id="prWi" min="0" max="40" value="${state.whatIf || 0}" />
          </label>
          <p>Current boost: <strong id="prWiVal">${state.whatIf || 0}</strong></p>
          <p class="muted">Simulate elevating optical backlog without saving until you re-score and adjust priorities manually.</p>
          <ol class="rank-ol">${list
            .slice(0, 8)
            .map((x, i) => `<li><span class="rank-n">${i + 1}</span><span class="rank-name">${esc(x.w.id)} ${esc(x.w.line)}</span><span class="rank-val">${x.score}</span></li>`)
            .join("")}</ol></div>`;
        root.querySelector("#prWi")?.addEventListener("input", (e) => {
          state.whatIf = +e.target.value;
          root.querySelector("#prWiVal").textContent = state.whatIf;
          paint();
        });
      }
      panel.querySelectorAll("[data-pri]").forEach((sel) => {
        sel.onchange = () => {
          const w = wo(sel.getAttribute("data-pri"));
          if (w) {
            w.priority = sel.value;
            save();
            window.DOMINIUS?.toast?.(`${w.id} priority → ${w.priority}`);
            paint();
          }
        };
      });
      panel.querySelectorAll("[data-wo]").forEach((b) => {
        b.onclick = () => {
          const w = wo(b.getAttribute("data-wo"));
          if (!w) return;
          const sc = scoreWO(w);
          woSide(w);
          const body = root.querySelector(".side-body");
          if (body) {
            const div = document.createElement("div");
            div.innerHTML = `<h3>Priority justification</h3><p>Score <strong>${sc}</strong> from criticality, tph impact (${w.impactTph}), SLA/block state, readiness.</p>`;
            body.appendChild(div);
          }
        };
      });
    };
    root.querySelector("#prTabs").onclick = (e) => {
      const b = e.target.closest("[data-t]");
      if (!b) return;
      state.tab = b.getAttribute("data-t");
      root.querySelectorAll("#prTabs button").forEach((x) => x.classList.toggle("active", x === b));
      paint();
    };
    bindFilters(paint);
    root.querySelector("#prRescore").onclick = () => {
      window.DOMINIUS?.toast?.("Backlog re-scored with current rules");
      paint();
    };
    paint();
    return true;
  }

  /* ===== ROUTER ===== */
  const MAP = {
    "m04-s01": renderTracking,
    "m04-s02": renderAssign,
    "m04-s03": renderProgress,
    "m04-s04": renderRelease,
    "m04-s05": renderCoord,
    "m04-s06": renderPriority,
  };

  function render(subId, el) {
    P = window.DOMINIUS_PRODUCTION;
    if (!P || !MAP[subId]) return false;
    load();
    return MAP[subId](el);
  }

  function renderModuleHome(mainEl) {
    mainEl.classList.add("mgmt-main");
    const cards = [
      { id: "m04-s01", name: "Work Tracking", desc: "Kanban, live Gantt, plant heatmap", icon: "line", color: "#43A047" },
      { id: "m04-s02", name: "Technician Assignment", desc: "Smart match, load, crews", icon: "training", color: "#1565C0" },
      { id: "m04-s03", name: "Progress Monitoring", desc: "Plan vs real, tph / OEE impact", icon: "reliability", color: "#2E7D32" },
      { id: "m04-s04", name: "Work Release", desc: "Prerequisite gates & release queue", icon: "qc", color: "#6A1B9A" },
      { id: "m04-s05", name: "Area Coordination", desc: "Ops↔Mx windows and gates", icon: "ops", color: "#00838F" },
      { id: "m04-s06", name: "Priority Management", desc: "Scored backlog & risk matrix", icon: "bolt", color: "#C62828" },
    ];
    mainEl.innerHTML = `
      <div class="main-inner">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#43A047">${ico("production")}</span>
            <div>
              <h1 class="page-title">Production Control</h1>
              <p class="page-subtitle">Work floor control — tracking, assignment, progress, release, coordination, priority</p>
            </div>
          </div>
        </div>
        <div class="module-grid">
          ${cards
            .map(
              (c) => `<button type="button" class="module-card" data-go="${c.id}">
              <span class="num" style="background:${c.color}"><span class="num-ico">${ico(c.icon)}</span></span>
              <h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p>
              <div class="foot"><span>Open</span><span class="foot-go">${ico("arrowRight")}</span></div>
            </button>`
            )
            .join("")}
        </div>
      </div>`;
    mainEl.querySelectorAll("[data-go]").forEach((b) => {
      b.onclick = () => window.DOMINIUS?.openSubmodule("m04", b.getAttribute("data-go"));
    });
    return true;
  }

  window.DOMINIUS_PRODUCTION_UI = { render, renderModuleHome };
})();
