/**
 * DOMINIUS — Safety Management System UI (m13)
 * Risk · Hazard · Incidents · Human Factors · Promotion · Assurance · English only
 */
(function () {
  "use strict";

  const LS = "dominius-sms-v1";
  let root, state, D;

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

  function loadSaved() {
    try {
      return JSON.parse(localStorage.getItem(LS) || "{}");
    } catch (_) {
      return {};
    }
  }
  function saveSaved(map) {
    localStorage.setItem(LS, JSON.stringify(map));
  }

  function applyMitigations(list) {
    const s = loadSaved().risks || {};
    return list.map((r) => {
      const sr = s[r.id] || {};
      return {
        ...r,
        mitigations: r.mitigations.map((m) => ({ ...m, done: !!(sr[m.id] ?? m.done) })),
      };
    });
  }
  function persistRisks(list) {
    const all = loadSaved();
    all.risks = {};
    list.forEach((r) => {
      all.risks[r.id] = {};
      r.mitigations.forEach((m) => {
        all.risks[r.id][m.id] = m.done;
      });
    });
    saveSaved(all);
  }

  function applyAssurance(list) {
    const s = loadSaved().assurance || {};
    return list.map((a) => {
      const sa = s[a.id] || {};
      return {
        ...a,
        checklist: a.checklist.map((c) => ({ ...c, done: !!(sa[c.id] ?? c.done) })),
      };
    });
  }
  function persistAssurance(list) {
    const all = loadSaved();
    all.assurance = {};
    list.forEach((a) => {
      all.assurance[a.id] = {};
      a.checklist.forEach((c) => {
        all.assurance[a.id][c.id] = c.done;
      });
    });
    saveSaved(all);
  }

  function sevColor(sev) {
    if (sev === "Critical") return "red";
    if (sev === "High") return "yellow";
    if (sev === "Low") return "green";
    return "yellow";
  }

  function destroy() {
    root = null;
    state = null;
  }

  function bindNav() {
    root?.querySelectorAll("[data-nav]").forEach((b) => {
      b.onclick = () => {
        const n = b.getAttribute("data-nav");
        if (n === "home") window.DOMINIUS?.navigateHome?.();
        if (n === "mod") window.DOMINIUS?.openModule?.("m13");
      };
    });
  }

  function openSide(html) {
    const side = root.querySelector("#smsSide");
    const back = root.querySelector("#smsBack");
    if (!side) return;
    side.classList.remove("hidden");
    back?.classList.remove("hidden");
    side.innerHTML = html;
    root.querySelector("#smsClose")?.addEventListener("click", closeSide);
  }
  function closeSide() {
    root?.querySelector("#smsSide")?.classList.add("hidden");
    root?.querySelector("#smsBack")?.classList.add("hidden");
  }

  function shell(meta, searchPh) {
    return `
      <div class="main-inner lm-root sms-root">
        <div class="breadcrumb">
          <button type="button" data-nav="home">${ico("home")} Dashboard</button>
          <span class="sep">/</span>
          <button type="button" data-nav="mod">${ico("sms")} SMS</button>
          <span class="sep">/</span>
          <span>${esc(meta.title)}</span>
        </div>
        <div class="rp-toolbar">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:${meta.color}">${ico(meta.icon)}</span>
            <div>
              <h1 class="page-title">${esc(meta.title)}</h1>
              <p class="page-subtitle">${esc(meta.subtitle)}</p>
            </div>
          </div>
          <div class="search-mini">${ico("search")}<input id="smsQ" type="search" placeholder="${esc(searchPh || "Search…")}" /></div>
        </div>
        <div class="rp-kpis" id="smsKpis"></div>
        <div id="smsBody"></div>
        <div class="side-panel hidden" id="smsSide"></div>
        <div class="side-backdrop hidden" id="smsBack"></div>
      </div>`;
  }

  function renderModuleHome(mainEl) {
    destroy();
    D = window.DOMINIUS_SMS_DATA;
    if (!D) return false;
    mainEl.classList.add("mgmt-main", "sms-main");
    const cards = Object.keys(D.SUBMODULE_META).map((id) => ({ id, ...D.SUBMODULE_META[id] }));
    mainEl.innerHTML = `
      <div class="main-inner">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#43A047">${ico("sms")}</span>
            <div>
              <h1 class="page-title">Safety Management System</h1>
              <p class="page-subtitle">Risk, hazard reporting, investigation, human factors, safety promotion, and safety assurance for maintenance operations</p>
            </div>
          </div>
        </div>
        <div class="module-grid">
          ${cards
            .map(
              (c) => `<button type="button" class="module-card" data-go="${c.id}">
              <span class="num" style="background:${c.color}"><span class="num-ico">${ico(c.icon)}</span></span>
              <h3>${esc(c.title)}</h3><p>${esc(c.subtitle)}</p>
              <div class="foot"><span>Open</span><span class="foot-go">${ico("arrowRight")}</span></div>
            </button>`
            )
            .join("")}
        </div>
      </div>`;
    mainEl.querySelectorAll("[data-go]").forEach((b) => {
      b.onclick = () => window.DOMINIUS?.openSubmodule("m13", b.getAttribute("data-go"));
    });
    return true;
  }

  function render(subId, mainEl) {
    D = window.DOMINIUS_SMS_DATA;
    if (!D || !D.SUBMODULE_META[subId]) return false;
    destroy();
    const meta = D.SUBMODULE_META[subId];
    mainEl.classList.remove(
      "fw-main",
      "insp-main",
      "rp-main",
      "pe-main",
      "prod-main",
      "lm-main",
      "bm-main",
      "pm-main",
      "cm-main",
      "pend-main",
      "qa-main"
    );
    mainEl.classList.add("mgmt-main", "sms-main");
    const map = {
      risks: renderRisks,
      hazards: renderHazards,
      incidents: renderIncidents,
      humanFactors: renderHF,
      promotion: renderPromotion,
      assurance: renderAssurance,
    };
    return (map[meta.mode] || (() => false))(meta, mainEl);
  }

  /* ---------- Risk Management ---------- */
  function renderRisks(meta, mainEl) {
    state = {
      mode: "risks",
      list: applyMitigations(D.cloneRisks()),
      search: "",
    };
    mainEl.innerHTML = shell(meta, "Search risk, area…");
    root = mainEl;
    bindNav();
    root.querySelector("#smsBack").onclick = closeSide;
    root.querySelector("#smsQ").oninput = () => {
      state.search = root.querySelector("#smsQ").value || "";
      paintRisks();
    };
    paintRisks();
    return true;
  }

  function paintRisks() {
    const q = state.search.toLowerCase();
    const rows = state.list.filter(
      (t) =>
        !q ||
        `${t.id} ${t.title} ${t.area} ${t.description} ${t.owner}`.toLowerCase().includes(q)
    );
    root.querySelector("#smsKpis").innerHTML = `
      <div class="kpi-chip"><span>Risks</span><strong>${rows.length}</strong></div>
      <div class="kpi-chip red"><span>Critical</span><strong>${rows.filter((r) => r.severity === "Critical").length}</strong></div>
      <div class="kpi-chip yellow"><span>High</span><strong>${rows.filter((r) => r.severity === "High").length}</strong></div>
      <div class="kpi-chip green"><span>Medium / Low</span><strong>${rows.filter((r) => r.severity === "Medium" || r.severity === "Low").length}</strong></div>`;

    root.querySelector("#smsBody").innerHTML = `<div class="lm-ts-list">${rows
      .map((t) => {
        const done = t.mitigations.filter((m) => m.done).length;
        const pct = Math.round((done / Math.max(1, t.mitigations.length)) * 100);
        const col = sevColor(t.severity);
        return `<button type="button" class="lm-ts-card" data-id="${esc(t.id)}">
          <div class="lm-ts-top"><b>${esc(t.id)}</b><span class="sem-pill ${col}">${esc(t.severity)}</span></div>
          <h3>${esc(t.title)}</h3>
          <p class="muted">${esc(t.area)} · Likelihood ${esc(t.likelihood)} · Residual ${esc(t.residual)}</p>
          <p>${esc(t.description)}</p>
          <div class="lm-prog"><i style="width:${pct}%"></i><span>Mitigations ${done}/${t.mitigations.length} · ${pct}%</span></div>
        </button>`;
      })
      .join("")}</div>`;

    root.querySelectorAll(".lm-ts-card").forEach((el) => {
      el.onclick = () => openRisk(el.getAttribute("data-id"));
    });
  }

  function openRisk(id) {
    const t = state.list.find((x) => x.id === id);
    if (!t) return;
    const done = t.mitigations.filter((m) => m.done).length;
    const col = sevColor(t.severity);
    openSide(`
      <div class="side-head"><h2>${esc(t.id)}</h2><button type="button" id="smsClose" class="icon-btn">×</button></div>
      <div class="side-body">
        <h3 style="margin:0 0 8px">${esc(t.title)}</h3>
        <p><span class="sem-pill ${col}">${esc(t.severity)}</span></p>
        <div class="detail-grid" style="margin-top:12px">
          <div><label>Area</label><p>${esc(t.area)}</p></div>
          <div><label>Owner</label><p>${esc(t.owner)}</p></div>
          <div><label>Likelihood</label><p>${esc(t.likelihood)}</p></div>
          <div><label>Residual risk</label><p>${esc(t.residual)}</p></div>
          <div><label>Description</label><p>${esc(t.description)}</p></div>
          <div><label>Mitigation progress</label><p>${done}/${t.mitigations.length}</p></div>
        </div>
        <h3 style="margin:14px 0 8px">Mitigation activities</h3>
        <ul class="lm-check-list" id="smsCheckList">
          ${t.mitigations
            .map(
              (m) => `<li><label class="lm-check">
              <input type="checkbox" data-cid="${esc(m.id)}" ${m.done ? "checked" : ""}/>
              <span>${esc(m.text)}</span>
            </label></li>`
            )
            .join("")}
        </ul>
        <div class="side-actions" style="margin-top:12px;display:flex;gap:8px">
          <button type="button" class="btn" id="smsReset">Reset</button>
          <button type="button" class="btn btn-primary" id="smsAll">Mark all done</button>
        </div>
      </div>`);
    root.querySelectorAll("#smsCheckList input").forEach((inp) => {
      inp.onchange = () => {
        const m = t.mitigations.find((x) => x.id === inp.getAttribute("data-cid"));
        if (m) m.done = inp.checked;
        persistRisks(state.list);
        paintRisks();
        openRisk(id);
      };
    });
    root.querySelector("#smsReset").onclick = () => {
      t.mitigations.forEach((m) => (m.done = false));
      persistRisks(state.list);
      paintRisks();
      openRisk(id);
    };
    root.querySelector("#smsAll").onclick = () => {
      t.mitigations.forEach((m) => (m.done = true));
      persistRisks(state.list);
      paintRisks();
      openRisk(id);
      window.DOMINIUS?.toast?.("Mitigations completed", "ok");
    };
  }

  /* ---------- Hazard Reporting ---------- */
  function renderHazards(meta, mainEl) {
    state = { mode: "hazards", list: D.HAZARDS.slice(), search: "" };
    mainEl.innerHTML = shell(meta, "Search report, location, reporter…");
    root = mainEl;
    bindNav();
    root.querySelector("#smsBack").onclick = closeSide;
    root.querySelector("#smsQ").oninput = () => {
      state.search = root.querySelector("#smsQ").value || "";
      paintHazards();
    };
    paintHazards();
    return true;
  }

  function paintHazards() {
    const q = state.search.toLowerCase();
    const rows = state.list.filter(
      (t) =>
        !q ||
        `${t.id} ${t.reporter} ${t.location} ${t.summary} ${t.category} ${t.status}`.toLowerCase().includes(q)
    );
    root.querySelector("#smsKpis").innerHTML = `
      <div class="kpi-chip"><span>Reports</span><strong>${rows.length}</strong></div>
      <div class="kpi-chip red"><span>Open</span><strong>${rows.filter((r) => r.status === "Open").length}</strong></div>
      <div class="kpi-chip yellow"><span>In progress</span><strong>${rows.filter((r) => r.status === "In progress").length}</strong></div>
      <div class="kpi-chip green"><span>Closed</span><strong>${rows.filter((r) => r.status === "Closed").length}</strong></div>`;

    root.querySelector("#smsBody").innerHTML = `<div class="lm-ts-list">${rows
      .map((t) => {
        const col = sevColor(t.severity);
        const st =
          t.status === "Closed" ? "green" : t.status === "Open" ? "red" : "yellow";
        return `<button type="button" class="lm-ts-card" data-id="${esc(t.id)}">
          <div class="lm-ts-top"><b>${esc(t.id)}</b><span class="sem-pill ${col}">${esc(t.severity)}</span></div>
          <h3>${esc(t.category)} · ${esc(t.location)}</h3>
          <p class="muted">${esc(t.date)} · ${esc(t.shift)} · ${esc(t.reporter)}</p>
          <p>${esc(t.summary)}</p>
          <p><span class="sem-pill ${st}">${esc(t.status)}</span></p>
        </button>`;
      })
      .join("")}</div>`;

    root.querySelectorAll(".lm-ts-card").forEach((el) => {
      el.onclick = () => {
        const t = state.list.find((x) => x.id === el.getAttribute("data-id"));
        if (!t) return;
        openSide(`
          <div class="side-head"><h2>${esc(t.id)}</h2><button type="button" id="smsClose" class="icon-btn">×</button></div>
          <div class="side-body">
            <p><span class="sem-pill ${sevColor(t.severity)}">${esc(t.severity)}</span>
              <span class="sem-pill ${t.status === "Closed" ? "green" : t.status === "Open" ? "red" : "yellow"}">${esc(t.status)}</span></p>
            <div class="detail-grid" style="margin-top:12px">
              <div><label>Date</label><p>${esc(t.date)}</p></div>
              <div><label>Shift</label><p>${esc(t.shift)}</p></div>
              <div><label>Reporter</label><p>${esc(t.reporter)}</p></div>
              <div><label>Location</label><p>${esc(t.location)}</p></div>
              <div><label>Category</label><p>${esc(t.category)}</p></div>
              <div><label>Summary</label><p>${esc(t.summary)}</p></div>
              <div><label>Actions taken / planned</label><p>${esc(t.actions)}</p></div>
            </div>
          </div>`);
      };
    });
  }

  /* ---------- Incident Investigation ---------- */
  function renderIncidents(meta, mainEl) {
    state = { mode: "incidents", list: D.INCIDENTS.slice(), search: "" };
    mainEl.innerHTML = shell(meta, "Search investigation…");
    root = mainEl;
    bindNav();
    root.querySelector("#smsBack").onclick = closeSide;
    root.querySelector("#smsQ").oninput = () => {
      state.search = root.querySelector("#smsQ").value || "";
      paintInc();
    };
    paintInc();
    return true;
  }

  function paintInc() {
    const q = state.search.toLowerCase();
    const rows = state.list.filter(
      (t) =>
        !q ||
        `${t.id} ${t.title} ${t.area} ${t.summary} ${t.date}`.toLowerCase().includes(q)
    );
    root.querySelector("#smsKpis").innerHTML = `
      <div class="kpi-chip"><span>Investigations</span><strong>${rows.length}</strong></div>
      <div class="kpi-chip red"><span>Critical</span><strong>${rows.filter((r) => r.severity === "Critical").length}</strong></div>
      <div class="kpi-chip yellow"><span>High</span><strong>${rows.filter((r) => r.severity === "High").length}</strong></div>`;

    root.querySelector("#smsBody").innerHTML = `<div class="lm-ts-list">${rows
      .map((t) => {
        const col = sevColor(t.severity);
        return `<button type="button" class="lm-ts-card" data-id="${esc(t.id)}">
          <div class="lm-ts-top"><b>${esc(t.id)}</b><span class="sem-pill ${col}">${esc(t.severity)}</span></div>
          <h3>${esc(t.title)}</h3>
          <p class="muted"><b>Date:</b> ${esc(t.date)} · <b>Area:</b> ${esc(t.area)}</p>
          <p>${esc(t.summary)}</p>
          <p class="muted">${t.recommendations.length} recommendation(s)</p>
        </button>`;
      })
      .join("")}</div>`;

    root.querySelectorAll(".lm-ts-card").forEach((el) => {
      el.onclick = () => {
        const t = state.list.find((x) => x.id === el.getAttribute("data-id"));
        if (!t) return;
        openSide(`
          <div class="side-head"><h2>${esc(t.id)}</h2><button type="button" id="smsClose" class="icon-btn">×</button></div>
          <div class="side-body">
            <h3 style="margin:0 0 8px">${esc(t.title)}</h3>
            <p><span class="sem-pill ${sevColor(t.severity)}">${esc(t.severity)}</span></p>
            <div class="detail-grid" style="margin-top:12px">
              <div><label>Date</label><p>${esc(t.date)}</p></div>
              <div><label>Area</label><p>${esc(t.area)}</p></div>
              <div><label>Summary</label><p>${esc(t.summary)}</p></div>
            </div>
            <h3 style="margin:14px 0 8px">Recommendations (prevent recurrence)</h3>
            <ol class="sms-rec-list">
              ${t.recommendations.map((r) => `<li>${esc(r)}</li>`).join("")}
            </ol>
          </div>`);
      };
    });
  }

  /* ---------- Human Factors ---------- */
  function renderHF(meta, mainEl) {
    state = { mode: "hf", list: D.HUMAN_FACTORS.slice(), search: "" };
    mainEl.innerHTML = shell(meta, "Search human factor…");
    root = mainEl;
    bindNav();
    root.querySelector("#smsBack").onclick = closeSide;
    root.querySelector("#smsQ").oninput = () => {
      state.search = root.querySelector("#smsQ").value || "";
      paintHF();
    };
    paintHF();
    return true;
  }

  function paintHF() {
    const q = state.search.toLowerCase();
    const rows = state.list.filter(
      (t) => !q || `${t.id} ${t.title} ${t.description}`.toLowerCase().includes(q)
    );
    root.querySelector("#smsKpis").innerHTML = `
      <div class="kpi-chip"><span>Factors</span><strong>${rows.length}</strong></div>
      <div class="kpi-chip red"><span>Critical</span><strong>${rows.filter((r) => r.severity === "Critical").length}</strong></div>
      <div class="kpi-chip yellow"><span>High / Medium</span><strong>${rows.filter((r) => r.severity !== "Critical").length}</strong></div>`;

    root.querySelector("#smsBody").innerHTML = `<div class="lm-ts-list">${rows
      .map((t) => {
        const col = sevColor(t.severity);
        return `<button type="button" class="lm-ts-card" data-id="${esc(t.id)}">
          <div class="lm-ts-top"><b>${esc(t.id)}</b><span class="sem-pill ${col}">${esc(t.severity)}</span></div>
          <h3>${esc(t.title)}</h3>
          <p>${esc(t.description)}</p>
          <p class="muted">${t.errorDrivers.length} error drivers · ${t.mitigations.length} mitigations</p>
        </button>`;
      })
      .join("")}</div>`;

    root.querySelectorAll(".lm-ts-card").forEach((el) => {
      el.onclick = () => {
        const t = state.list.find((x) => x.id === el.getAttribute("data-id"));
        if (!t) return;
        openSide(`
          <div class="side-head"><h2>${esc(t.id)} · ${esc(t.title)}</h2><button type="button" id="smsClose" class="icon-btn">×</button></div>
          <div class="side-body">
            <p><span class="sem-pill ${sevColor(t.severity)}">${esc(t.severity)}</span></p>
            <p style="margin:10px 0">${esc(t.description)}</p>
            <h3 style="margin:12px 0 8px">What can lead to this error</h3>
            <ul class="sms-rec-list">
              ${t.errorDrivers.map((x) => `<li>${esc(x)}</li>`).join("")}
            </ul>
            <h3 style="margin:14px 0 8px">What to do to mitigate</h3>
            <ul class="sms-rec-list sms-mit">
              ${t.mitigations.map((x) => `<li>${esc(x)}</li>`).join("")}
            </ul>
          </div>`);
      };
    });
  }

  /* ---------- Safety Promotion (training table) ---------- */
  function renderPromotion(meta, mainEl) {
    state = { mode: "promotion", list: D.PERSONNEL.slice(), search: "" };
    mainEl.innerHTML = shell(meta, "Search name, role, dept…");
    root = mainEl;
    bindNav();
    root.querySelector("#smsBack").onclick = closeSide;
    root.querySelector("#smsQ").oninput = () => {
      state.search = root.querySelector("#smsQ").value || "";
      paintPromo();
    };
    paintPromo();
    return true;
  }

  function yn(v) {
    return v
      ? `<span class="sem-pill green">Yes</span>`
      : `<span class="sem-pill red">No</span>`;
  }

  function paintPromo() {
    const q = state.search.toLowerCase();
    const courses = D.SMS_COURSES;
    const rows = state.list.filter(
      (t) => !q || `${t.name} ${t.role} ${t.dept}`.toLowerCase().includes(q)
    );
    const complete = rows.filter((p) => courses.every((c) => p[c.key])).length;
    root.querySelector("#smsKpis").innerHTML = `
      <div class="kpi-chip"><span>Personnel</span><strong>${rows.length}</strong></div>
      <div class="kpi-chip green"><span>All SMS courses</span><strong>${complete}</strong></div>
      <div class="kpi-chip yellow"><span>Gaps remaining</span><strong>${rows.length - complete}</strong></div>`;

    root.querySelector("#smsBody").innerHTML = `
      <div class="table-wrap" style="margin-top:12px">
        <table class="data-table" id="smsTrainTable">
          <thead>
            <tr>
              <th>Name</th><th>Role</th><th>Dept</th>
              ${courses.map((c) => `<th>${esc(c.label)}</th>`).join("")}
              <th>Last training</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map((p) => {
                const all = courses.every((c) => p[c.key]);
                return `<tr class="click-row" data-id="${esc(p.id)}">
                  <td><b>${esc(p.name)}</b></td>
                  <td>${esc(p.role)}</td>
                  <td>${esc(p.dept)}</td>
                  ${courses.map((c) => `<td>${yn(p[c.key])}</td>`).join("")}
                  <td>${esc(p.lastTraining)}</td>
                  <td><span class="sem-pill ${all ? "green" : "yellow"}">${all ? "Complete" : "Incomplete"}</span></td>
                </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>`;

    root.querySelectorAll("tr.click-row").forEach((tr) => {
      tr.onclick = () => {
        const p = state.list.find((x) => x.id === tr.getAttribute("data-id"));
        if (!p) return;
        openSide(`
          <div class="side-head"><h2>${esc(p.name)}</h2><button type="button" id="smsClose" class="icon-btn">×</button></div>
          <div class="side-body">
            <div class="detail-grid">
              <div><label>Role</label><p>${esc(p.role)}</p></div>
              <div><label>Department</label><p>${esc(p.dept)}</p></div>
              <div><label>Last training</label><p>${esc(p.lastTraining)}</p></div>
            </div>
            <h3 style="margin:14px 0 8px">SMS course status</h3>
            <ul class="sms-rec-list">
              ${courses
                .map(
                  (c) =>
                    `<li><b>${esc(c.label)}:</b> ${p[c.key] ? "Completed" : "Pending"}</li>`
                )
                .join("")}
            </ul>
          </div>`);
      };
    });
  }

  /* ---------- Safety Assurance ---------- */
  function renderAssurance(meta, mainEl) {
    state = {
      mode: "assurance",
      list: applyAssurance(D.cloneAssurance()),
      search: "",
    };
    mainEl.innerHTML = shell(meta, "Search assurance area…");
    root = mainEl;
    bindNav();
    root.querySelector("#smsBack").onclick = closeSide;
    root.querySelector("#smsQ").oninput = () => {
      state.search = root.querySelector("#smsQ").value || "";
      paintAss();
    };
    paintAss();
    return true;
  }

  function paintAss() {
    const q = state.search.toLowerCase();
    const rows = state.list.filter(
      (t) => !q || `${t.id} ${t.area} ${t.focus}`.toLowerCase().includes(q)
    );
    const doneAll = rows.filter((t) => t.checklist.every((c) => c.done)).length;
    root.querySelector("#smsKpis").innerHTML = `
      <div class="kpi-chip"><span>Assurance areas</span><strong>${rows.length}</strong></div>
      <div class="kpi-chip green"><span>Checklists complete</span><strong>${doneAll}</strong></div>
      <div class="kpi-chip red"><span>Critical areas</span><strong>${rows.filter((r) => r.severity === "Critical").length}</strong></div>`;

    root.querySelector("#smsBody").innerHTML = `<div class="lm-ts-list">${rows
      .map((t) => {
        const done = t.checklist.filter((c) => c.done).length;
        const pct = Math.round((done / Math.max(1, t.checklist.length)) * 100);
        const col = sevColor(t.severity);
        return `<button type="button" class="lm-ts-card" data-id="${esc(t.id)}">
          <div class="lm-ts-top"><b>${esc(t.id)}</b><span class="sem-pill ${col}">${esc(t.severity)}</span></div>
          <h3>${esc(t.area)}</h3>
          <p><b>Focus:</b> ${esc(t.focus)}</p>
          <div class="lm-prog"><i style="width:${pct}%"></i><span>${done}/${t.checklist.length} · ${pct}%</span></div>
        </button>`;
      })
      .join("")}</div>`;

    root.querySelectorAll(".lm-ts-card").forEach((el) => {
      el.onclick = () => openAss(el.getAttribute("data-id"));
    });
  }

  function openAss(id) {
    const t = state.list.find((x) => x.id === id);
    if (!t) return;
    const done = t.checklist.filter((c) => c.done).length;
    openSide(`
      <div class="side-head"><h2>${esc(t.id)}</h2><button type="button" id="smsClose" class="icon-btn">×</button></div>
      <div class="side-body">
        <h3 style="margin:0 0 8px">${esc(t.area)}</h3>
        <p><span class="sem-pill ${sevColor(t.severity)}">${esc(t.severity)}</span></p>
        <p class="muted" style="margin:8px 0">${esc(t.focus)}</p>
        <p><b>Progress:</b> ${done}/${t.checklist.length}</p>
        <h3 style="margin:14px 0 8px">Assurance checklist</h3>
        <ul class="lm-check-list" id="smsCheckList">
          ${t.checklist
            .map(
              (c) => `<li><label class="lm-check">
              <input type="checkbox" data-cid="${esc(c.id)}" ${c.done ? "checked" : ""}/>
              <span>${esc(c.text)}</span>
            </label></li>`
            )
            .join("")}
        </ul>
        <div class="side-actions" style="margin-top:12px;display:flex;gap:8px">
          <button type="button" class="btn" id="smsReset">Reset</button>
          <button type="button" class="btn btn-primary" id="smsAll">Mark all done</button>
        </div>
      </div>`);
    root.querySelectorAll("#smsCheckList input").forEach((inp) => {
      inp.onchange = () => {
        const c = t.checklist.find((x) => x.id === inp.getAttribute("data-cid"));
        if (c) c.done = inp.checked;
        persistAssurance(state.list);
        paintAss();
        openAss(id);
      };
    });
    root.querySelector("#smsReset").onclick = () => {
      t.checklist.forEach((c) => (c.done = false));
      persistAssurance(state.list);
      paintAss();
      openAss(id);
    };
    root.querySelector("#smsAll").onclick = () => {
      t.checklist.forEach((c) => (c.done = true));
      persistAssurance(state.list);
      paintAss();
      openAss(id);
      window.DOMINIUS?.toast?.("Assurance checklist completed", "ok");
    };
  }

  window.DOMINIUS_SMS = {
    render,
    renderModuleHome,
    destroy,
  };
})();
