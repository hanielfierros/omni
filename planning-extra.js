/**
 * DOMINIUS — Planning extra UIs (English)
 * m03-s03 Labor · m03-s04 Materials · m03-s05 Tools · m03-s06 Hangar · m03-s07 Time Control
 */
(function () {
  "use strict";

  const MAP = {
    "m03-s03": "labor",
    "m03-s04": "materials",
    "m03-s05": "tools",
    "m03-s06": "hangar",
    "m03-s07": "timeControl",
  };

  let root, D, key, state;

  function ico(n) {
    return (window.DOMINIUS_ICONS && window.DOMINIUS_ICONS.get(n)) || "";
  }
  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function utilC(u) {
    return u >= 90 ? "red" : u >= 75 ? "yellow" : "green";
  }
  function bar(p, c) {
    return `<div class="bar-track"><div class="bar-fill ${c}" style="width:${Math.min(100, p)}%"></div></div>`;
  }
  function alerts(list) {
    return (list || [])
      .map((a) => `<span class="fw-al ${a.s}">${a.s === "red" ? "▼" : a.s === "yellow" ? "■" : "▲"} ${esc(a.t)}</span>`)
      .join("");
  }
  function skillName(id) {
    return (D.skills.find((s) => s.id === id) || {}).name || id;
  }
  function tech(id) {
    return D.labor.technicians.find((t) => t.id === id);
  }

  function shell(title, sub, icon, body) {
    return `
      <div class="pe-root">
        <div class="rp-toolbar">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#2E7D32">${ico(icon)}</span>
            <div>
              <h1 class="page-title">${esc(title)}</h1>
              <p class="page-subtitle">${esc(sub)}</p>
            </div>
          </div>
          <div class="rp-actions" id="peActions"></div>
        </div>
        <div class="rp-kpis" id="peKpis"></div>
        <div class="rp-alerts" id="peAlerts"></div>
        <div class="swot-tabs scroll-tabs" id="peTabs"></div>
        <div class="pe-filters" id="peFilters"></div>
        <div class="rp-panel" id="pePanel">${body || ""}</div>
      </div>
      <div class="side-panel hidden" id="peSide"></div>
      <div class="side-backdrop hidden" id="peBack"></div>`;
  }

  function openSide(html) {
    const s = root.querySelector("#peSide");
    const b = root.querySelector("#peBack");
    s.classList.remove("hidden");
    b.classList.remove("hidden");
    s.innerHTML = html;
    root.querySelector("#peClose")?.addEventListener("click", closeSide);
  }
  function closeSide() {
    root.querySelector("#peSide")?.classList.add("hidden");
    root.querySelector("#peBack")?.classList.add("hidden");
  }

  /* ========== LABOR ========== */
  function renderLabor(el) {
    key = "labor";
    const L = D.labor;
    state = { tab: "gantt", shift: "all", search: "" };
    el.classList.add("mgmt-main", "pe-main");
    el.innerHTML = shell("Labor Planning", D.plant + " · Workforce capacity, shifts, skills & OT", "training", "");
    root = el;
    root.querySelector("#peBack").onclick = closeSide;

    const avg = Math.round(L.technicians.reduce((s, t) => s + t.util, 0) / L.technicians.length);
    const ot = L.technicians.reduce((s, t) => s + t.otPending, 0);
    const ov = L.technicians.filter((t) => t.util >= 90).length;
    root.querySelector("#peKpis").innerHTML = `
      <div class="exec-card ${utilC(avg)}"><span class="exec-val">${avg}%</span><span class="exec-lbl">Avg labor util</span></div>
      <div class="exec-card red"><span class="exec-val">${ov}</span><span class="exec-lbl">Overloaded</span></div>
      <div class="exec-card yellow"><span class="exec-val">${ot}h</span><span class="exec-lbl">OT pending approval</span></div>
      <div class="exec-card"><span class="exec-val">${L.assignments.length}</span><span class="exec-lbl">Week assignments</span></div>
      <div class="exec-card green"><span class="exec-val">${L.technicians.filter((t) => t.status === "available").length}</span><span class="exec-lbl">Available now</span></div>`;
    root.querySelector("#peAlerts").innerHTML = alerts(L.alerts);
    root.querySelector("#peTabs").innerHTML = `
      <button data-t="gantt" class="active">${ico("calendar")} Labor Gantt</button>
      <button data-t="skills">${ico("training")} Skills / certs</button>
      <button data-t="capacity">${ico("reliability")} Capacity calendar</button>
      <button data-t="forecast">${ico("predictive")} HH forecast</button>
      <button data-t="ot">${ico("clock")} OT approvals</button>`;
    root.querySelector("#peFilters").innerHTML = `
      <div class="search-mini">${ico("search")}<input id="peSearch" placeholder="Search technician, WO…" /></div>
      <select id="peShift"><option value="all">All shifts</option><option>Day</option><option>Swing</option><option>Night</option></select>
      <button type="button" class="btn btn-primary" id="peAuto">${ico("spark")} Suggest assignments</button>
      <button type="button" class="btn" id="peLevel">${ico("reliability")} Level load</button>`;

    const paint = () => {
      const techs = L.technicians.filter((t) => (state.shift === "all" || t.shift === state.shift) && (!state.search || t.name.toLowerCase().includes(state.search)));
      const panel = root.querySelector("#pePanel");
      if (state.tab === "gantt") {
        const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
        let html = `<div class="panel-card"><h3>Weekly labor Gantt</h3><div class="pe-gantt">`;
        techs.forEach((t) => {
          html += `<div class="pe-grow"><button class="linkish" data-tech="${t.id}">${esc(t.name)} <small>${t.shift} · ${t.util}%</small></button><div class="pe-gtrack">`;
          days.forEach((d, di) => {
            const jobs = L.assignments.filter((a) => a.techId === t.id && a.day === d);
            html += `<div class="pe-gday" title="${d}">`;
            jobs.forEach((j) => {
              html += `<div class="pe-gbar ${j.crit}" data-job="${j.id}" style="top:${(j.start % 12) * 4}px;height:${(j.end - j.start) * 4}px">${esc(j.title)}</div>`;
            });
            if (t.vac.includes(d)) html += `<div class="pe-gvac">OFF</div>`;
            html += `</div>`;
          });
          html += `</div></div>`;
        });
        html += `</div><div class="pe-gdays">${days.map((d) => `<span>${d}</span>`).join("")}</div></div>`;
        panel.innerHTML = html;
      } else if (state.tab === "skills") {
        let h = `<div class="panel-card"><h3>Certification matrix (level 1–5)</h3><div class="rp-heat-wrap"><table class="rp-skills"><thead><tr><th>Tech</th>`;
        D.skills.forEach((s) => (h += `<th>${esc(s.name.split(" ")[0])}</th>`));
        h += `</tr></thead><tbody>`;
        techs.forEach((t) => {
          h += `<tr><td><button class="linkish" data-tech="${t.id}">${esc(t.name)}</button></td>`;
          D.skills.forEach((s) => {
            const v = t.cert[s.id] || 0;
            h += `<td class="heat h${v >= 5 ? 5 : v >= 4 ? 4 : v >= 3 ? 3 : v ? 2 : 0}">${v || "·"}</td>`;
          });
          h += `</tr>`;
        });
        panel.innerHTML = h + `</tbody></table></div></div>`;
      } else if (state.tab === "capacity") {
        panel.innerHTML = `<div class="panel-card"><h3>Utilization by technician</h3>${techs
          .slice()
          .sort((a, b) => b.util - a.util)
          .map(
            (t) => `<div class="hbar-row"><button class="linkish" data-tech="${t.id}">${esc(t.name)}</button>
            <div class="hbar-track">${bar(t.util, utilC(t.util)).replace('<div class="bar-track">', "").replace("</div></div>", "</div>")}</div>
            <strong class="${utilC(t.util)}-text">${t.util}%</strong><span class="muted">Prod ${t.prod}% · OT pend ${t.otPending}h</span></div>`
          )
          .join("")}</div>`;
        // fix bar helper usage - simplify
        panel.innerHTML = `<div class="panel-card"><h3>Utilization by technician</h3>${techs
          .slice()
          .sort((a, b) => b.util - a.util)
          .map(
            (t) => `<div class="hbar-row rp-load"><button class="linkish" data-tech="${t.id}">${esc(t.name)}</button>
          <div class="hbar-track"><div class="bar-fill ${utilC(t.util)}" style="width:${t.util}%"></div></div>
          <strong class="${utilC(t.util)}-text">${t.util}%</strong><span class="muted">${esc(t.shift)} · prod ${t.prod}%</span></div>`
          )
          .join("")}</div>`;
      } else if (state.tab === "forecast") {
        panel.innerHTML = `<div class="panel-card"><h3>Man-hours required vs available</h3>${L.forecast
          .map((w) => {
            const r = Math.round((w.required / w.available) * 100);
            return `<div class="rp-fwk"><div class="rp-fwk-h"><strong>${esc(w.week)}</strong><span class="${utilC(r)}-text">${r}% · OT need ${w.ot}h</span></div>
              <div class="hbar-track"><div class="bar-fill ${utilC(r)}" style="width:${Math.min(100, r)}%"></div></div>
              <div class="muted">Required ${w.required}h · Available ${w.available}h</div></div>`;
          })
          .join("")}</div>`;
      } else {
        panel.innerHTML = `<div class="panel-card"><h3>Overtime approvals</h3><table class="data-table rp-table"><thead><tr><th>Tech</th><th>OT pending</th><th>Util</th><th></th></tr></thead><tbody>
          ${techs
            .filter((t) => t.otPending > 0)
            .map(
              (t) => `<tr><td>${esc(t.name)}</td><td>${t.otPending}h</td><td class="${utilC(t.util)}-text">${t.util}%</td>
            <td><button class="btn" data-ot="${t.id}">Approve</button></td></tr>`
            )
            .join("")}</tbody></table></div>`;
      }
      panel.querySelectorAll("[data-tech]").forEach((b) => (b.onclick = () => openTech(b.getAttribute("data-tech"))));
      panel.querySelectorAll("[data-ot]").forEach((b) => {
        b.onclick = () => {
          const t = tech(b.getAttribute("data-ot"));
          if (t) {
            t.otPending = 0;
            window.DOMINIUS?.toast?.(`OT approved for ${t.name}`);
            paint();
          }
        };
      });
      panel.querySelectorAll("[data-job]").forEach((b) => {
        b.onclick = () => {
          const j = L.assignments.find((x) => x.id === b.getAttribute("data-job"));
          if (!j) return;
          const t = tech(j.techId);
          openSide(`<div class="side-head"><div><div class="side-code">${esc(j.wo)}</div><h2>${esc(j.title)}</h2></div>
            <button class="icon-btn" id="peClose">${ico("chevronRight")}</button></div>
            <div class="side-body"><div class="side-grid">
              <div class="side-stat"><span>Tech</span><strong>${esc(t?.name)}</strong></div>
              <div class="side-stat"><span>Day</span><strong>${esc(j.day)}</strong></div>
              <div class="side-stat"><span>Window</span><strong>${j.start}:00–${j.end}:00</strong></div>
              <div class="side-stat"><span>Type</span><strong>${esc(j.type)}</strong></div>
            </div>
            <p class="muted">Linked to Labor Plan · Resource Planning tools/parts gate · Inspections when type=INSP</p></div>`);
        };
      });
    };

    function openTech(id) {
      const t = tech(id);
      if (!t) return;
      openSide(`<div class="side-head"><div><div class="side-code">${esc(t.level || t.crew)} crew ${esc(t.crew)}</div><h2>${esc(t.name)}</h2></div>
        <button class="icon-btn" id="peClose">${ico("chevronRight")}</button></div>
        <div class="side-body">
          <div class="side-grid">
            <div class="side-stat"><span>Shift</span><strong>${esc(t.shift)}</strong></div>
            <div class="side-stat"><span>Utilization</span><strong class="${utilC(t.util)}-text">${t.util}%</strong></div>
            <div class="side-stat"><span>Productivity</span><strong>${t.prod}%</strong></div>
            <div class="side-stat"><span>Status</span><strong>${esc(t.status)}</strong></div>
          </div>
          <h3>Certifications</h3>
          <div class="chip-row">${Object.entries(t.cert)
            .map(([k, v]) => `<span class="chip accent">${esc(skillName(k))}: ${v}/5</span>`)
            .join("")}</div>
          <h3>Time-off</h3><p>${t.vac.length ? t.vac.join(", ") : "None this week"}</p>
        </div>`);
    }

    root.querySelector("#peTabs").onclick = (e) => {
      const b = e.target.closest("button[data-t]");
      if (!b) return;
      state.tab = b.getAttribute("data-t");
      root.querySelectorAll("#peTabs button").forEach((x) => x.classList.toggle("active", x === b));
      paint();
    };
    root.querySelector("#peSearch").oninput = (e) => {
      state.search = e.target.value.toLowerCase();
      paint();
    };
    root.querySelector("#peShift").onchange = (e) => {
      state.shift = e.target.value;
      paint();
    };
    root.querySelector("#peAuto").onclick = () => window.DOMINIUS?.toast?.("Labor suggestions applied from skills + load rules");
    root.querySelector("#peLevel").onclick = () => {
      L.technicians.forEach((t) => {
        if (t.util > 92) t.util = 85;
      });
      window.DOMINIUS?.toast?.("Load leveled on overloaded technicians");
      paint();
    };
    paint();
    return true;
  }

  /* ========== MATERIALS ========== */
  function renderMaterials(el) {
    const M = D.materials;
    state = { tab: "stock", search: "", crit: "all" };
    el.classList.add("mgmt-main", "pe-main");
    el.innerHTML = shell("Materials Planning", D.plant + " · Spares forecast, reservations, kitting, reorder", "warehouse", "");
    root = el;
    root.querySelector("#peBack").onclick = closeSide;

    const below = M.items.filter((i) => i.stock < i.min).length;
    const zero = M.items.filter((i) => i.stock === 0).length;
    const reserved = M.reservations.length;
    root.querySelector("#peKpis").innerHTML = `
      <div class="exec-card"><span class="exec-val">${M.items.length}</span><span class="exec-lbl">Tracked SKUs</span></div>
      <div class="exec-card red"><span class="exec-val">${zero}</span><span class="exec-lbl">Stockouts</span></div>
      <div class="exec-card yellow"><span class="exec-val">${below}</span><span class="exec-lbl">Below minimum</span></div>
      <div class="exec-card yellow"><span class="exec-val">${reserved}</span><span class="exec-lbl">Open reservations</span></div>
      <div class="exec-card green"><span class="exec-val">${M.kits.filter((k) => k.ready).length}/${M.kits.length}</span><span class="exec-lbl">Kits ready</span></div>`;
    root.querySelector("#peAlerts").innerHTML = alerts(M.alerts);
    root.querySelector("#peTabs").innerHTML = `
      <button data-t="stock" class="active">${ico("warehouse")} Stock heatmap</button>
      <button data-t="forecast">${ico("predictive")} Demand forecast</button>
      <button data-t="res">${ico("calendar")} Reservations</button>
      <button data-t="kits">${ico("components")} Kitting</button>
      <button data-t="rank">${ico("star")} Top consume / cost</button>`;
    root.querySelector("#peFilters").innerHTML = `
      <div class="search-mini">${ico("search")}<input id="peSearch" placeholder="SKU, name, asset…" /></div>
      <select id="peCrit"><option value="all">All criticality</option><option value="red">Critical</option><option value="yellow">Moderate</option><option value="green">Standard</option></select>
      <button class="btn btn-primary" id="peReorder">${ico("purchase")} Generate reorder list</button>`;

    const paint = () => {
      const items = M.items.filter((i) => {
        if (state.crit !== "all" && i.crit !== state.crit) return false;
        if (state.search && !`${i.sku} ${i.name} ${i.asset}`.toLowerCase().includes(state.search)) return false;
        return true;
      });
      const p = root.querySelector("#pePanel");
      if (state.tab === "stock") {
        p.innerHTML = `<div class="panel-card"><h3>Stock status</h3><div class="rp-table-wrap"><table class="data-table rp-table"><thead><tr>
          <th>Crit</th><th>SKU</th><th>Name</th><th>Stock</th><th>Min/Max</th><th>ABC/VED</th><th>Lead</th><th>ROP</th><th>Heat</th></tr></thead><tbody>
          ${items
            .map((i) => {
              const heat = i.stock === 0 ? "red" : i.stock < i.min ? "yellow" : i.stock > i.max * 0.9 ? "blue" : "green";
              return `<tr data-sku="${esc(i.sku)}" class="pe-row">
              <td><i class="crit-pip ${i.crit}"></i></td><td><strong>${esc(i.sku)}</strong></td><td>${esc(i.name)}</td>
              <td class="${i.stock < i.min ? "red-text" : "green-text"}">${i.stock}</td>
              <td>${i.min}/${i.max}</td><td>${i.abc}/${i.ved}</td><td>${i.lead}d</td><td>${i.reorder}</td>
              <td><span class="rp-cell ${heat}"></span></td></tr>`;
            })
            .join("")}</tbody></table></div>
            <p class="muted">Blue heat = over max risk · Red = stockout · Yellow = below min</p></div>`;
      } else if (state.tab === "forecast") {
        p.innerHTML = `<div class="panel-card"><h3>Material demand forecast</h3>${M.forecast
          .map((w) => {
            const c = w.stockoutRisk >= 3 ? "red" : w.stockoutRisk >= 2 ? "yellow" : "green";
            return `<div class="rp-fwk"><div class="rp-fwk-h"><strong>${esc(w.week)}</strong><span class="${c}-text">$${w.demandCost.toLocaleString()} · risk SKUs ${w.stockoutRisk}</span></div>
            <div class="hbar-track"><div class="bar-fill ${c}" style="width:${Math.min(100, w.demandCost / 250)}%"></div></div></div>`;
          })
          .join("")}
          <h3 style="margin-top:14px">Weekly usage leaders</h3>
          ${items
            .slice()
            .sort((a, b) => b.weeklyUse - a.weeklyUse)
            .slice(0, 6)
            .map((i) => `<div class="hbar-row"><span>${esc(i.sku)}</span><div class="hbar-track"><div class="bar-fill yellow" style="width:${Math.min(100, i.weeklyUse * 6)}%"></div></div><strong>${i.weeklyUse}/wk</strong></div>`)
            .join("")}</div>`;
      } else if (state.tab === "res") {
        p.innerHTML = `<div class="panel-card"><h3>Material reservations</h3><table class="data-table rp-table"><thead><tr><th>SKU</th><th>Qty</th><th>WO</th><th>When</th><th>Status</th></tr></thead><tbody>
          ${M.reservations
            .map((r) => `<tr><td>${esc(r.sku)}</td><td>${r.qty}</td><td>${esc(r.wo)}</td><td>${esc(r.when)}</td>
            <td><span class="risk-badge ${r.status === "blocked" ? "red" : r.status === "partial" ? "yellow" : "green"}">${esc(r.status)}</span></td></tr>`)
            .join("")}</tbody></table></div>`;
      } else if (state.tab === "kits") {
        p.innerHTML = `<div class="panel-card"><h3>Maintenance kits</h3><div class="pe-kit-grid">${M.kits
          .map(
            (k) => `<div class="pe-kit ${k.ready ? "ok" : "bad"}">
            <strong>${esc(k.name)}</strong><div class="muted">${esc(k.jobs)}</div>
            <div class="chip-row">${k.items.map((i) => `<span class="chip">${esc(i)}</span>`).join("")}</div>
            <span class="risk-badge ${k.ready ? "green" : "red"}">${k.ready ? "Ready" : "Incomplete stock"}</span>
          </div>`
          )
          .join("")}</div></div>`;
      } else {
        const byCost = items.slice().sort((a, b) => b.unitCost * b.weeklyUse - a.unitCost * a.weeklyUse);
        p.innerHTML = `<div class="two-col"><div class="panel-card"><h3>Highest weekly cost</h3><ol class="rank-ol">${byCost
          .slice(0, 8)
          .map((i, n) => `<li><span class="rank-n">${n + 1}</span><span class="rank-name">${esc(i.sku)}</span><span class="rank-val">$${(i.unitCost * i.weeklyUse).toFixed(0)}</span></li>`)
          .join("")}</ol></div>
          <div class="panel-card"><h3>Highest unit cost</h3><ol class="rank-ol">${items
            .slice()
            .sort((a, b) => b.unitCost - a.unitCost)
            .slice(0, 8)
            .map((i, n) => `<li><span class="rank-n">${n + 1}</span><span class="rank-name">${esc(i.name)}</span><span class="rank-val">$${i.unitCost}</span></li>`)
            .join("")}</ol></div></div>`;
      }
      p.querySelectorAll("[data-sku]").forEach((row) => {
        row.onclick = () => {
          const i = M.items.find((x) => x.sku === row.getAttribute("data-sku"));
          if (!i) return;
          openSide(`<div class="side-head"><div><div class="side-code">${esc(i.cat)} · ${i.abc}/${i.ved}</div><h2>${esc(i.name)}</h2></div>
            <button class="icon-btn" id="peClose">${ico("chevronRight")}</button></div>
            <div class="side-body"><div class="side-grid">
              <div class="side-stat"><span>SKU</span><strong>${esc(i.sku)}</strong></div>
              <div class="side-stat"><span>Stock / Min / Max</span><strong>${i.stock} / ${i.min} / ${i.max}</strong></div>
              <div class="side-stat"><span>Reorder point</span><strong>${i.reorder}</strong></div>
              <div class="side-stat"><span>Lead time</span><strong>${i.lead} days</strong></div>
              <div class="side-stat"><span>Weekly use</span><strong>${i.weeklyUse}</strong></div>
              <div class="side-stat"><span>Reserved</span><strong>${i.reserved}</strong></div>
              <div class="side-stat"><span>Location</span><strong>${esc(i.location)}</strong></div>
              <div class="side-stat"><span>Asset focus</span><strong>${esc(i.asset)}</strong></div>
            </div>
            <p class="muted">EOQ/ROP use lead time + criticality. Auto-reserve on WO release from Labor/Resource plans.</p>
            <div class="side-actions"><button class="btn btn-primary" id="pePR">Create purchase req</button></div></div>`);
          root.querySelector("#pePR").onclick = () => window.DOMINIUS?.toast?.(`PR draft for ${i.sku} qty ${Math.max(i.reorder, i.min - i.stock)}`);
        };
      });
    };

    root.querySelector("#peTabs").onclick = (e) => {
      const b = e.target.closest("[data-t]");
      if (!b) return;
      state.tab = b.getAttribute("data-t");
      root.querySelectorAll("#peTabs button").forEach((x) => x.classList.toggle("active", x === b));
      paint();
    };
    root.querySelector("#peSearch").oninput = (e) => {
      state.search = e.target.value.toLowerCase();
      paint();
    };
    root.querySelector("#peCrit").onchange = (e) => {
      state.crit = e.target.value;
      paint();
    };
    root.querySelector("#peReorder").onclick = () => {
      const n = M.items.filter((i) => i.stock < i.min).length;
      window.DOMINIUS?.toast?.(`Reorder list: ${n} SKU(s) below minimum`);
    };
    paint();
    return true;
  }

  /* ========== TOOLS ========== */
  function renderTools(el) {
    const T = D.tools;
    state = { tab: "inv", search: "" };
    el.classList.add("mgmt-main", "pe-main");
    el.innerHTML = shell("Tools Planning", D.plant + " · Tool crib, reservations, calibration, kits", "tools", "");
    root = el;
    root.querySelector("#peBack").onclick = closeSide;

    const avail = T.items.filter((t) => t.status === "available").length;
    const cal = T.items.filter((t) => t.status === "cal_due").length;
    const use = T.items.filter((t) => t.status === "in_use").length;
    root.querySelector("#peKpis").innerHTML = `
      <div class="exec-card green"><span class="exec-val">${avail}</span><span class="exec-lbl">Available</span></div>
      <div class="exec-card yellow"><span class="exec-val">${use}</span><span class="exec-lbl">In use</span></div>
      <div class="exec-card red"><span class="exec-val">${cal}</span><span class="exec-lbl">Calibration due</span></div>
      <div class="exec-card"><span class="exec-val">${T.reservations.length}</span><span class="exec-lbl">Reservations</span></div>
      <div class="exec-card"><span class="exec-val">${T.kits.length}</span><span class="exec-lbl">Tool kits</span></div>`;
    root.querySelector("#peAlerts").innerHTML = alerts(T.alerts);
    root.querySelector("#peTabs").innerHTML = `
      <button data-t="inv" class="active">${ico("tools")} Inventory</button>
      <button data-t="gantt">${ico("calendar")} Reservation Gantt</button>
      <button data-t="cal">${ico("qc")} Calibration</button>
      <button data-t="kits">${ico("components")} Kit recommender</button>`;
    root.querySelector("#peFilters").innerHTML = `<div class="search-mini">${ico("search")}<input id="peSearch" placeholder="Tool, type, location…" /></div>
      <button class="btn btn-primary" id="peBook">${ico("calendar")} Quick reserve</button>`;

    const paint = () => {
      const items = T.items.filter((t) => !state.search || `${t.name} ${t.type} ${t.loc}`.toLowerCase().includes(state.search));
      const p = root.querySelector("#pePanel");
      if (state.tab === "inv") {
        p.innerHTML = `<div class="panel-card"><div class="rp-table-wrap"><table class="data-table rp-table"><thead><tr>
          <th>Tool</th><th>Type</th><th>Status</th><th>Loc</th><th>Util</th><th>Assigned</th><th>Cal due</th></tr></thead><tbody>
          ${items
            .map((t) => {
              const c = t.status === "cal_due" ? "red" : t.status === "in_use" ? "yellow" : "green";
              return `<tr data-tool="${t.id}" class="pe-row"><td><strong>${esc(t.name)}</strong></td><td>${esc(t.type)}</td>
              <td><span class="risk-badge ${c}">${esc(t.status)}</span></td><td>${esc(t.loc)}</td>
              <td><div class="hbar-track" style="min-width:60px"><div class="bar-fill ${utilC(t.util)}" style="width:${t.util}%"></div></div></td>
              <td>${esc(t.assigned || "—")}</td><td>${esc(t.calDue)}</td></tr>`;
            })
            .join("")}</tbody></table></div></div>`;
      } else if (state.tab === "gantt") {
        const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
        let h = `<div class="panel-card"><h3>Tool reservation board</h3><div class="pe-gantt">`;
        T.items.forEach((t) => {
          h += `<div class="pe-grow"><span class="pe-glab">${esc(t.id)}</span><div class="pe-gtrack">`;
          days.forEach((d) => {
            const rs = T.reservations.filter((r) => r.toolId === t.id && r.day === d);
            h += `<div class="pe-gday">`;
            rs.forEach((r) => {
              h += `<div class="pe-gbar yellow" title="${esc(r.wo)}">${esc(r.wo)}</div>`;
            });
            h += `</div>`;
          });
          h += `</div></div>`;
        });
        p.innerHTML = h + `</div><div class="pe-gdays">${days.map((d) => `<span>${d}</span>`).join("")}</div></div>`;
      } else if (state.tab === "cal") {
        p.innerHTML = `<div class="panel-card"><h3>Calibration & tool PM</h3><table class="data-table rp-table"><thead><tr><th>Tool</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>
          ${T.items
            .filter((t) => t.calDue !== "N/A")
            .map(
              (t) => `<tr><td>${esc(t.name)}</td><td>${esc(t.calDue)}</td>
            <td><span class="risk-badge ${t.status === "cal_due" ? "red" : "green"}">${esc(t.status === "cal_due" ? "OVERDUE" : "OK")}</span></td>
            <td><button class="btn" data-cal="${t.id}">Create cal WO</button></td></tr>`
            )
            .join("")}</tbody></table></div>`;
      } else {
        p.innerHTML = `<div class="pe-kit-grid">${T.kits
          .map(
            (k) => `<div class="pe-kit ok"><strong>${esc(k.name)}</strong><div class="muted">${esc(k.job)}</div>
            <div class="chip-row">${k.tools.map((id) => `<span class="chip">${esc(id)}</span>`).join("")}</div>
            <button class="btn" data-kit="${k.id}">Reserve kit</button></div>`
          )
          .join("")}</div>`;
      }
      p.querySelectorAll("[data-tool]").forEach((row) => {
        row.onclick = () => {
          const t = T.items.find((x) => x.id === row.getAttribute("data-tool"));
          if (!t) return;
          openSide(`<div class="side-head"><div><div class="side-code">${esc(t.type)}</div><h2>${esc(t.name)}</h2></div>
            <button class="icon-btn" id="peClose">${ico("chevronRight")}</button></div>
            <div class="side-body"><div class="side-grid">
              <div class="side-stat"><span>Status</span><strong>${esc(t.status)}</strong></div>
              <div class="side-stat"><span>Location</span><strong>${esc(t.loc)}</strong></div>
              <div class="side-stat"><span>Assigned</span><strong>${esc(t.assigned || "—")}</strong></div>
              <div class="side-stat"><span>Calibration</span><strong>${esc(t.calDue)}</strong></div>
              <div class="side-stat"><span>Utilization</span><strong>${t.util}%</strong></div>
            </div>
            <p class="muted">QR/RFID checkout supported in field app. Conflicts blocked when double-booked.</p>
            <div class="side-actions"><button class="btn btn-primary" id="peCO">Check out</button>
            <button class="btn" id="peCI">Check in</button></div></div>`);
          root.querySelector("#peCO").onclick = () => {
            t.status = "in_use";
            window.DOMINIUS?.toast?.(`${t.id} checked out`);
            paint();
            closeSide();
          };
          root.querySelector("#peCI").onclick = () => {
            t.status = "available";
            t.assigned = null;
            window.DOMINIUS?.toast?.(`${t.id} checked in`);
            paint();
            closeSide();
          };
        };
      });
      p.querySelectorAll("[data-cal]").forEach((b) => (b.onclick = () => window.DOMINIUS?.toast?.(`Calibration WO for ${b.getAttribute("data-cal")}`)));
      p.querySelectorAll("[data-kit]").forEach((b) => (b.onclick = () => window.DOMINIUS?.toast?.(`Kit ${b.getAttribute("data-kit")} reserved`)));
    };

    root.querySelector("#peTabs").onclick = (e) => {
      const b = e.target.closest("[data-t]");
      if (!b) return;
      state.tab = b.getAttribute("data-t");
      root.querySelectorAll("#peTabs button").forEach((x) => x.classList.toggle("active", x === b));
      paint();
    };
    root.querySelector("#peSearch").oninput = (e) => {
      state.search = e.target.value.toLowerCase();
      paint();
    };
    root.querySelector("#peBook").onclick = () => window.DOMINIUS?.toast?.("Select a tool row to reserve or use kit recommender");
    paint();
    return true;
  }

  /* ========== HANGAR / WORK BAYS ========== */
  function renderHangar(el) {
    const H = D.hangar;
    state = { tab: "board" };
    el.classList.add("mgmt-main", "pe-main");
    el.innerHTML = shell("Hangar / Work Bay Planning", D.plant + " · Bays, staging pads, booking conflicts", "base", "");
    root = el;
    root.querySelector("#peBack").onclick = closeSide;

    const free = H.bays.filter((b) => b.status === "available").length;
    root.querySelector("#peKpis").innerHTML = `
      <div class="exec-card"><span class="exec-val">${H.bays.length}</span><span class="exec-lbl">Work spaces</span></div>
      <div class="exec-card green"><span class="exec-val">${free}</span><span class="exec-lbl">Available now</span></div>
      <div class="exec-card yellow"><span class="exec-val">${H.bays.filter((b) => b.status === "reserved").length}</span><span class="exec-lbl">Reserved</span></div>
      <div class="exec-card red"><span class="exec-val">${H.bays.filter((b) => b.status === "occupied").length}</span><span class="exec-lbl">Occupied</span></div>
      <div class="exec-card"><span class="exec-val">${H.bookings.length}</span><span class="exec-lbl">Bookings</span></div>`;
    root.querySelector("#peAlerts").innerHTML = alerts(H.alerts);
    root.querySelector("#peTabs").innerHTML = `
      <button data-t="board" class="active">${ico("grid")} Bay board</button>
      <button data-t="gantt">${ico("calendar")} Booking Gantt</button>
      <button data-t="conflict">${ico("failures")} Conflicts</button>`;
    root.querySelector("#peFilters").innerHTML = `<button class="btn btn-primary" id="peBookBay">${ico("spark")} Book available bay</button>`;

    const paint = () => {
      const p = root.querySelector("#pePanel");
      if (state.tab === "board") {
        p.innerHTML = `<div class="pe-bay-grid">${H.bays
          .map((b) => {
            const c = b.status === "occupied" ? "red" : b.status === "reserved" ? "yellow" : "green";
            return `<button type="button" class="pe-bay ${c}" data-bay="${b.id}">
              <strong>${esc(b.name)}</strong>
              <span class="muted">${esc(b.capacity)}</span>
              <span class="risk-badge ${c}">${esc(b.status)}</span>
              <div class="hbar-track"><div class="bar-fill ${utilC(b.util)}" style="width:${b.util}%"></div></div>
              <small>${b.util}% util</small>
            </button>`;
          })
          .join("")}</div>`;
      } else if (state.tab === "gantt") {
        const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
        let h = `<div class="panel-card"><div class="pe-gantt">`;
        H.bays.forEach((b) => {
          h += `<div class="pe-grow"><span class="pe-glab">${esc(b.id)}</span><div class="pe-gtrack">`;
          days.forEach((d) => {
            const bs = H.bookings.filter((x) => x.bayId === b.id && x.day === d);
            h += `<div class="pe-gday">`;
            bs.forEach((x) => {
              h += `<div class="pe-gbar ${x.crit}">${esc(x.title)}</div>`;
            });
            h += `</div>`;
          });
          h += `</div></div>`;
        });
        p.innerHTML = h + `</div><div class="pe-gdays">${days.map((d) => `<span>${d}</span>`).join("")}</div></div>`;
      } else {
        // conflicts: same bay same day overlapping
        const conflicts = [];
        H.bookings.forEach((a, i) => {
          H.bookings.slice(i + 1).forEach((b) => {
            if (a.bayId === b.bayId && a.day === b.day && a.start < b.end && b.start < a.end) {
              conflicts.push({ a, b });
            }
          });
        });
        p.innerHTML = `<div class="panel-card"><h3>Booking conflicts</h3>
          ${
            conflicts.length
              ? conflicts
                  .map(
                    (c) => `<div class="alert-row red"><div><strong>${esc(c.a.bayId)} ${esc(c.a.day)}</strong><br/>
            ${esc(c.a.title)} (${c.a.start}-${c.a.end}) vs ${esc(c.b.title)} (${c.b.start}-${c.b.end})</div></div>`
                  )
                  .join("")
              : `<p class="green-text">No overlapping bookings detected.</p>`
          }</div>`;
      }
      p.querySelectorAll("[data-bay]").forEach((btn) => {
        btn.onclick = () => {
          const b = H.bays.find((x) => x.id === btn.getAttribute("data-bay"));
          const books = H.bookings.filter((x) => x.bayId === b.id);
          openSide(`<div class="side-head"><div><div class="side-code">${esc(b.capacity)}</div><h2>${esc(b.name)}</h2></div>
            <button class="icon-btn" id="peClose">${ico("chevronRight")}</button></div>
            <div class="side-body">
              <div class="side-grid">
                <div class="side-stat"><span>Status</span><strong>${esc(b.status)}</strong></div>
                <div class="side-stat"><span>Utilization</span><strong>${b.util}%</strong></div>
              </div>
              <h3>Bookings</h3>
              <ul class="side-list">${books.map((x) => `<li>${esc(x.day)} ${x.start}-${x.end}: ${esc(x.title)} (${esc(x.wo)})</li>`).join("") || "<li>None</li>"}</ul>
              <p class="muted">Integrates with Labor (crew), Tools, Materials kitting, and heavy asset jobs (Baler, Optical modules).</p>
            </div>`);
        };
      });
    };

    root.querySelector("#peTabs").onclick = (e) => {
      const b = e.target.closest("[data-t]");
      if (!b) return;
      state.tab = b.getAttribute("data-t");
      root.querySelectorAll("#peTabs button").forEach((x) => x.classList.toggle("active", x === b));
      paint();
    };
    root.querySelector("#peBookBay").onclick = () => {
      const free = H.bays.find((b) => b.status === "available");
      if (free) {
        free.status = "reserved";
        window.DOMINIUS?.toast?.(`Reserved ${free.id}`);
        paint();
      } else window.DOMINIUS?.toast?.("No free bay");
    };
    paint();
    return true;
  }

  /* ========== TIME CONTROL ========== */
  function renderTime(el) {
    const T = D.timeControl;
    state = { tab: "live" };
    el.classList.add("mgmt-main", "pe-main");
    el.innerHTML = shell("Maintenance Time Control", D.plant + " · Plan vs actual, MTTR drivers, productivity", "clock", "");
    root = el;
    root.querySelector("#peBack").onclick = closeSide;

    const entries = T.entries;
    const plan = entries.reduce((s, e) => s + e.planned, 0);
    const act = entries.reduce((s, e) => s + e.actual, 0);
    const wait = entries.reduce((s, e) => s + (e.cats.wait_parts || 0) + (e.cats.wait_tools || 0), 0);
    const pend = entries.filter((e) => e.status === "pending_approval").length;
    const eff = Math.round((plan / Math.max(act, 0.1)) * 100);
    root.querySelector("#peKpis").innerHTML = `
      <div class="exec-card ${utilC(100 - (eff - 100) * 2)}"><span class="exec-val">${eff}%</span><span class="exec-lbl">Plan efficiency</span></div>
      <div class="exec-card"><span class="exec-val">${plan.toFixed(1)}h</span><span class="exec-lbl">Planned</span></div>
      <div class="exec-card yellow"><span class="exec-val">${act.toFixed(1)}h</span><span class="exec-lbl">Actual</span></div>
      <div class="exec-card red"><span class="exec-val">${wait.toFixed(1)}h</span><span class="exec-lbl">Wait parts/tools</span></div>
      <div class="exec-card yellow"><span class="exec-val">${pend}</span><span class="exec-lbl">Pending approval</span></div>
      <div class="exec-card green"><span class="exec-val">${entries.filter((e) => e.running).length}</span><span class="exec-lbl">Timers running</span></div>`;
    root.querySelector("#peAlerts").innerHTML = alerts(T.alerts);
    root.querySelector("#peTabs").innerHTML = `
      <button data-t="live" class="active">${ico("clock")} Live tracking</button>
      <button data-t="pvr">${ico("reliability")} Plan vs real</button>
      <button data-t="pareto">${ico("failures")} Time loss Pareto</button>
      <button data-t="heat">${ico("training")} Productivity heatmap</button>
      <button data-t="approve">${ico("qc")} Approvals</button>`;

    const paint = () => {
      const p = root.querySelector("#pePanel");
      if (state.tab === "live") {
        p.innerHTML = `<div class="panel-card"><h3>Active & recent time entries</h3>
          <div class="rp-table-wrap"><table class="data-table rp-table"><thead><tr>
            <th>Tech</th><th>WO</th><th>Asset</th><th>Plan</th><th>Actual</th><th>Status</th><th></th></tr></thead><tbody>
            ${entries
              .map((e) => {
                const t = tech(e.techId);
                const over = e.actual > e.planned * 1.15;
                return `<tr data-te="${e.id}" class="pe-row">
                  <td>${esc(t?.name || e.techId)}</td><td>${esc(e.wo)}</td><td>${esc(e.asset)}</td>
                  <td>${e.planned}h</td><td class="${over ? "red-text" : "green-text"}">${e.actual}h ${e.running ? "●" : ""}</td>
                  <td>${esc(e.status)}</td>
                  <td>${e.running ? `<button class="btn" data-stop="${e.id}">Stop</button>` : `<button class="btn" data-start="${e.id}">Resume</button>`}</td></tr>`;
              })
              .join("")}</tbody></table></div></div>`;
      } else if (state.tab === "pvr") {
        p.innerHTML = `<div class="panel-card"><h3>Planned vs actual hours</h3>${entries
          .map((e) => {
            const max = Math.max(e.planned, e.actual, 1);
            return `<div class="pe-pvr">
              <div><strong>${esc(e.wo)}</strong> <span class="muted">${esc(e.asset)}</span></div>
              <div class="pe-pvr-bars">
                <div class="pe-pvr-row"><span>Plan</span><div class="hbar-track"><div class="bar-fill blue" style="width:${(e.planned / max) * 100}%"></div></div><strong>${e.planned}h</strong></div>
                <div class="pe-pvr-row"><span>Actual</span><div class="hbar-track"><div class="bar-fill ${e.actual > e.planned ? "red" : "green"}" style="width:${(e.actual / max) * 100}%"></div></div><strong>${e.actual}h</strong></div>
              </div></div>`;
          })
          .join("")}</div>`;
      } else if (state.tab === "pareto") {
        const totals = {};
        T.categories.forEach((c) => (totals[c.id] = 0));
        entries.forEach((e) => {
          Object.entries(e.cats).forEach(([k, v]) => {
            totals[k] = (totals[k] || 0) + v;
          });
        });
        const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
        const max = sorted[0]?.[1] || 1;
        p.innerHTML = `<div class="panel-card"><h3>Pareto — time loss categories</h3>${sorted
          .map(([id, v]) => {
            const cat = T.categories.find((c) => c.id === id);
            return `<div class="hbar-row"><span>${esc(cat?.name || id)}</span>
              <div class="hbar-track"><div class="bar-fill ${id.includes("wait") ? "red" : "yellow"}" style="width:${(v / max) * 100}%"></div></div>
              <strong>${v.toFixed(1)}h</strong></div>`;
          })
          .join("")}</div>`;
      } else if (state.tab === "heat") {
        p.innerHTML = `<div class="panel-card"><h3>Productivity by technician</h3>${D.labor.technicians
          .map((t) => {
            const c = t.prod >= 90 ? "green" : t.prod >= 80 ? "yellow" : "red";
            return `<div class="hbar-row"><span>${esc(t.name)}</span><div class="hbar-track"><div class="bar-fill ${c}" style="width:${t.prod}%"></div></div>
              <strong class="${c}-text">${t.prod}%</strong></div>`;
          })
          .join("")}</div>`;
      } else {
        p.innerHTML = `<div class="panel-card"><h3>Time card approvals</h3><table class="data-table rp-table"><thead><tr><th>WO</th><th>Tech</th><th>Actual</th><th></th></tr></thead><tbody>
          ${entries
            .filter((e) => e.status === "pending_approval")
            .map((e) => {
              const t = tech(e.techId);
              return `<tr><td>${esc(e.wo)}</td><td>${esc(t?.name)}</td><td>${e.actual}h</td>
              <td><button class="btn btn-primary" data-ap="${e.id}">Approve</button></td></tr>`;
            })
            .join("")}</tbody></table></div>`;
      }
      p.querySelectorAll("[data-te]").forEach((row) => {
        row.onclick = (ev) => {
          if (ev.target.closest("button")) return;
          const e = entries.find((x) => x.id === row.getAttribute("data-te"));
          if (!e) return;
          const t = tech(e.techId);
          openSide(`<div class="side-head"><div><div class="side-code">${esc(e.wo)}</div><h2>${esc(t?.name)} time breakdown</h2></div>
            <button class="icon-btn" id="peClose">${ico("chevronRight")}</button></div>
            <div class="side-body">
              <div class="side-grid">
                <div class="side-stat"><span>Planned</span><strong>${e.planned}h</strong></div>
                <div class="side-stat"><span>Actual</span><strong>${e.actual}h</strong></div>
                <div class="side-stat"><span>Asset</span><strong>${esc(e.asset)}</strong></div>
                <div class="side-stat"><span>Status</span><strong>${esc(e.status)}</strong></div>
              </div>
              <h3>Categories</h3>
              ${Object.entries(e.cats)
                .map(([k, v]) => {
                  const cat = T.categories.find((c) => c.id === k);
                  return `<div class="hbar-row"><span>${esc(cat?.name || k)}</span><div class="hbar-track"><div class="bar-fill blue" style="width:${(v / e.actual) * 100}%"></div></div><strong>${v}h</strong></div>`;
                })
                .join("")}
              <p class="muted">Feeds MTTR, productivity KPIs, and wait-time analysis for Materials/Tools modules.</p>
            </div>`);
        };
      });
      p.querySelectorAll("[data-stop]").forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          const te = entries.find((x) => x.id === b.getAttribute("data-stop"));
          if (te) {
            te.running = false;
            window.DOMINIUS?.toast?.("Timer stopped");
            paint();
          }
        };
      });
      p.querySelectorAll("[data-start]").forEach((b) => {
        b.onclick = (e) => {
          e.stopPropagation();
          const te = entries.find((x) => x.id === b.getAttribute("data-start"));
          if (te) {
            te.running = true;
            window.DOMINIUS?.toast?.("Timer running");
            paint();
          }
        };
      });
      p.querySelectorAll("[data-ap]").forEach((b) => {
        b.onclick = () => {
          const te = entries.find((x) => x.id === b.getAttribute("data-ap"));
          if (te) {
            te.status = "approved";
            window.DOMINIUS?.toast?.(`${te.wo} time approved`);
            paint();
          }
        };
      });
    };

    root.querySelector("#peTabs").onclick = (e) => {
      const b = e.target.closest("[data-t]");
      if (!b) return;
      state.tab = b.getAttribute("data-t");
      root.querySelectorAll("#peTabs button").forEach((x) => x.classList.toggle("active", x === b));
      paint();
    };
    paint();
    return true;
  }

  /* ========== ROUTER + HOME ========== */
  function render(subId, el) {
    D = window.DOMINIUS_PLANNING_EXTRA;
    if (!D) return false;
    const k = MAP[subId];
    if (!k) return false;
    if (k === "labor") return renderLabor(el);
    if (k === "materials") return renderMaterials(el);
    if (k === "tools") return renderTools(el);
    if (k === "hangar") return renderHangar(el);
    if (k === "timeControl") return renderTime(el);
    return false;
  }

  function renderModuleHome(mainEl) {
    mainEl.classList.add("mgmt-main");
    const cards = [
      { id: "m03-s01", name: "Inspection Scheduling", desc: "Tree checklists from asset manual", icon: "qc", color: "#388E3C" },
      { id: "m03-s02", name: "Resource Planning", desc: "People, skills, tools gate, load", icon: "layers", color: "#2E7D32" },
      { id: "m03-s03", name: "Labor Planning", desc: "Shifts, Gantt, certs, OT, capacity", icon: "training", color: "#1565C0" },
      { id: "m03-s04", name: "Materials Planning", desc: "Spares, ROP, kits, forecast", icon: "warehouse", color: "#6A1B9A" },
      { id: "m03-s05", name: "Tools Planning", desc: "Crib, calibration, reservations", icon: "tools", color: "#EF6C00" },
      { id: "m03-s06", name: "Hangar Planning", desc: "Work bays & staging spaces", icon: "base", color: "#00838F" },
      { id: "m03-s07", name: "Maintenance Time Control", desc: "Plan vs actual, Pareto, approvals", icon: "clock", color: "#C62828" },
    ];
    mainEl.innerHTML = `
      <div class="main-inner">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#388E3C">${ico("calendar")}</span>
            <div>
              <h1 class="page-title">Maintenance Planning</h1>
              <p class="page-subtitle">Full planning suite — inspections, resources, labor, materials, tools, bays, time</p>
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
      b.onclick = () => window.DOMINIUS?.openSubmodule("m03", b.getAttribute("data-go"));
    });
    return true;
  }

  window.DOMINIUS_PLANNING_EXTRA_UI = { render, renderModuleHome };
})();
