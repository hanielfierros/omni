/**
 * DOMINIUS — Management Module UI (SWOT · KPI · Strategic Objectives)
 * Interactive executive dashboards — English UI
 */
(function () {
  "use strict";

  const ICO = () => window.DOMINIUS_ICONS || { get: () => "" };
  const DATA = () => window.DOMINIUS_MGMT;

  const state = {
    swot: { tab: "all", search: "", priority: "all", equipment: "all", line: "all", maintType: "all", owner: "all", status: "all", selectedId: null },
    kpi: { section: "summary", search: "" },
    obj: { search: "", priority: "all", category: "all", status: "all", owner: "all", selectedId: null },
  };

  function icon(name) {
    return ICO().get(name);
  }

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function prioDot(p) {
    const c = p === "red" ? "red" : p === "yellow" ? "yellow" : "green";
    return `<span class="sem-dot ${c}" title="${c}"></span>`;
  }

  function sortByPriority(items) {
    const order = { red: 0, yellow: 1, green: 2 };
    return items.slice().sort((a, b) => (order[a.priority] ?? 9) - (order[b.priority] ?? 9) || a.code.localeCompare(b.code));
  }

  function progressBar(val, max, colorClass) {
    const pct = Math.max(0, Math.min(100, (val / max) * 100));
    return `<div class="bar-track"><div class="bar-fill ${colorClass}" style="width:${pct}%"></div></div>`;
  }

  function gauge(value, max, label, colorClass) {
    const pct = Math.max(0, Math.min(100, (value / max) * 100));
    const deg = pct * 1.8; // 180 deg semicircle feel via conic
    return `
      <div class="gauge-card ${colorClass}">
        <div class="gauge-ring" style="--p:${pct}">
          <span class="gauge-val">${typeof value === "number" && value % 1 ? value.toFixed(1) : value}</span>
        </div>
        <div class="gauge-label">${esc(label)}</div>
      </div>`;
  }

  function kpiColor(value, target, higherIsBetter) {
    if (target == null) return "yellow";
    if (higherIsBetter) {
      if (value >= target) return "green";
      if (value >= target * 0.95) return "yellow";
      return "red";
    }
    if (value <= target) return "green";
    if (value <= target * 1.1) return "yellow";
    return "red";
  }

  function formatMoney(n) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
  }

  /* ===================== SWOT ===================== */
  function allSwotItems() {
    const s = DATA().swot;
    return [...s.strengths, ...s.weaknesses, ...s.opportunities, ...s.threats];
  }

  function filterSwot(items) {
    const f = state.swot;
    return items.filter((it) => {
      if (f.priority !== "all" && it.priority !== f.priority) return false;
      if (f.status !== "all" && it.status !== f.status) return false;
      if (f.owner !== "all" && it.owner !== f.owner) return false;
      if (f.line !== "all" && it.line !== f.line) return false;
      if (f.maintType !== "all" && it.maintType !== f.maintType) return false;
      if (f.equipment !== "all" && !(it.equipment || []).some((e) => e === f.equipment)) return false;
      if (f.search) {
        const q = f.search.toLowerCase();
        const blob = `${it.code} ${it.title} ${it.description} ${it.owner}`.toLowerCase();
        if (!blob.includes(q)) return false;
      }
      return true;
    });
  }

  function renderSWOT(container) {
    const s = DATA().swot;
    const counts = {
      F: s.strengths.length,
      D: s.weaknesses.length,
      O: s.opportunities.length,
      A: s.threats.length,
      critical: allSwotItems().filter((x) => x.priority === "red" && x.category !== "Strength").length,
      pendingActions: allSwotItems().reduce((n, x) => n + (x.actions?.filter((a) => a.priority !== "green").length || 0), 0),
      doneLike: allSwotItems().filter((x) => /Mitigated|Completed|Closed/i.test(x.status)).length,
    };

    const equipmentOpts = [...new Set(allSwotItems().flatMap((x) => x.equipment || []))].sort();
    const lineOpts = [...new Set(allSwotItems().map((x) => x.line))].sort();
    const ownerOpts = [...new Set(allSwotItems().map((x) => x.owner))].sort();
    const typeOpts = [...new Set(allSwotItems().map((x) => x.maintType))].sort();
    const statusOpts = [...new Set(allSwotItems().map((x) => x.status))].sort();

    container.innerHTML = `
      <div class="mgmt-wrap" id="swotRoot">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#1B5E20">${icon("strategy")}</span>
            <div>
              <h1 class="page-title">SWOT — Industrial Maintenance</h1>
              <p class="page-subtitle">Executive reliability dashboard · MTBF / MTTR / OEE / Availability impact focus · MRF</p>
            </div>
          </div>
          <span class="pill">${icon("layers")} ${counts.F + counts.D + counts.O + counts.A} items</span>
        </div>

        <div class="exec-cards" id="swotCards">
          ${sumCard("Strengths", counts.F, "green", "F", "preventive")}
          ${sumCard("Weaknesses", counts.D, "yellow", "D", "failures")}
          ${sumCard("Opportunities", counts.O, "yellow", "O", "spark")}
          ${sumCard("Threats", counts.A, "red", "A", "sms")}
          ${sumCard("Critical Risks", counts.critical, "red", "critical", "failures")}
          ${sumCard("Pending Actions", counts.pendingActions, "yellow", "pending", "calendar")}
          ${sumCard("Mitigated / Closed", counts.doneLike, "green", "done", "qc")}
        </div>

        <div class="filter-bar">
          <div class="search-mini">
            ${icon("search")}
            <input type="search" id="swotSearch" placeholder="Search code, element, description, owner…" value="${esc(state.swot.search)}" />
          </div>
          <select id="swotPrio"><option value="all">Priority: All</option><option value="red">🔴 Critical</option><option value="yellow">🟡 Watch</option><option value="green">🟢 Controlled</option></select>
          <select id="swotEquip"><option value="all">Equipment: All</option>${equipmentOpts.map((e) => `<option value="${esc(e)}">${esc(e)}</option>`).join("")}</select>
          <select id="swotLine"><option value="all">Line: All</option>${lineOpts.map((e) => `<option value="${esc(e)}">${esc(e)}</option>`).join("")}</select>
          <select id="swotType"><option value="all">Maint. type: All</option>${typeOpts.map((e) => `<option value="${esc(e)}">${esc(e)}</option>`).join("")}</select>
          <select id="swotOwner"><option value="all">Owner: All</option>${ownerOpts.map((e) => `<option value="${esc(e)}">${esc(e)}</option>`).join("")}</select>
          <select id="swotStatus"><option value="all">Status: All</option>${statusOpts.map((e) => `<option value="${esc(e)}">${esc(e)}</option>`).join("")}</select>
        </div>

        <div class="swot-tabs" id="swotTabs">
          <button type="button" data-tab="all" class="${state.swot.tab === "all" ? "active" : ""}">All</button>
          <button type="button" data-tab="Strength" class="${state.swot.tab === "Strength" ? "active" : ""}">Strengths</button>
          <button type="button" data-tab="Weakness" class="${state.swot.tab === "Weakness" ? "active" : ""}">Weaknesses</button>
          <button type="button" data-tab="Opportunity" class="${state.swot.tab === "Opportunity" ? "active" : ""}">Opportunities</button>
          <button type="button" data-tab="Threat" class="${state.swot.tab === "Threat" ? "active" : ""}">Threats</button>
        </div>

        <div id="swotTables"></div>
      </div>
      <div class="side-panel hidden" id="swotPanel"></div>
      <div class="side-backdrop hidden" id="swotBackdrop"></div>
    `;

    // restore select values
    const setSel = (id, val) => {
      const el = container.querySelector("#" + id);
      if (el) el.value = val;
    };
    setSel("swotPrio", state.swot.priority);
    setSel("swotEquip", state.swot.equipment);
    setSel("swotLine", state.swot.line);
    setSel("swotType", state.swot.maintType);
    setSel("swotOwner", state.swot.owner);
    setSel("swotStatus", state.swot.status);

    paintSwotTables(container);
    bindSwot(container);
  }

  function sumCard(label, value, color, key, ico) {
    return `
      <button type="button" class="exec-card ${color}" data-sum="${key}">
        <span class="exec-ico">${icon(ico)}</span>
        <span class="exec-val">${value}</span>
        <span class="exec-lbl">${label}</span>
      </button>`;
  }

  function paintSwotTables(container) {
    const host = container.querySelector("#swotTables");
    if (!host) return;
    const map = {
      Strength: DATA().swot.strengths,
      Weakness: DATA().swot.weaknesses,
      Opportunity: DATA().swot.opportunities,
      Threat: DATA().swot.threats,
    };
    const cats =
      state.swot.tab === "all"
        ? ["Strength", "Weakness", "Opportunity", "Threat"]
        : [state.swot.tab];

    host.innerHTML = cats
      .map((cat) => {
        const items = sortByPriority(filterSwot(map[cat]));
        return `
          <section class="swot-section cat-${cat.toLowerCase()}">
            <h2 class="section-title">
              <span class="sec-ico">${icon(cat === "Strength" ? "preventive" : cat === "Weakness" ? "failures" : cat === "Opportunity" ? "spark" : "sms")}</span>
              ${cat.toUpperCase()}S
              <span class="count-chip">${items.length}</span>
            </h2>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Priority</th>
                    <th>Code</th>
                    <th>Element</th>
                    <th>Description / Impact</th>
                    <th>Impact</th>
                    <th>Probability</th>
                    <th>Risk</th>
                    <th>Owner</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    items.length
                      ? items
                          .map(
                            (it) => `
                    <tr class="row-prio-${it.priority}" data-code="${esc(it.code)}" tabindex="0">
                      <td>${prioDot(it.priority)}</td>
                      <td><strong>${esc(it.code)}</strong></td>
                      <td class="cell-title">${esc(it.title)}</td>
                      <td class="cell-desc">${esc(it.description)}</td>
                      <td>
                        <div class="mini-metric">${esc(it.impactLabel)} (${it.impact}/5)</div>
                        ${progressBar(it.impact, 5, it.impact >= 4 ? "red" : it.impact >= 3 ? "yellow" : "green")}
                      </td>
                      <td>
                        <div class="mini-metric">${esc(it.probabilityLabel)} (${it.probability}/5)</div>
                        ${progressBar(it.probability, 5, it.probability >= 4 ? "red" : it.probability >= 3 ? "yellow" : "green")}
                      </td>
                      <td>
                        <span class="risk-badge ${it.priority}">${esc(it.riskLevel)} (${it.riskScore})</span>
                        ${progressBar(it.riskScore, 25, it.priority)}
                      </td>
                      <td>${esc(it.owner)}</td>
                      <td><span class="status-badge">${esc(it.status)}</span></td>
                    </tr>`
                          )
                          .join("")
                      : `<tr><td colspan="9" class="empty-row">No items match the current filters.</td></tr>`
                  }
                </tbody>
              </table>
            </div>
          </section>`;
      })
      .join("");

    host.querySelectorAll("tr[data-code]").forEach((row) => {
      row.addEventListener("click", () => openSwotDetail(row.getAttribute("data-code")));
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter") openSwotDetail(row.getAttribute("data-code"));
      });
    });
  }

  function bindSwot(container) {
    container.querySelector("#swotSearch")?.addEventListener("input", (e) => {
      state.swot.search = e.target.value;
      paintSwotTables(container);
    });
    const bindSel = (id, key) => {
      container.querySelector("#" + id)?.addEventListener("change", (e) => {
        state.swot[key] = e.target.value;
        paintSwotTables(container);
      });
    };
    bindSel("swotPrio", "priority");
    bindSel("swotEquip", "equipment");
    bindSel("swotLine", "line");
    bindSel("swotType", "maintType");
    bindSel("swotOwner", "owner");
    bindSel("swotStatus", "status");

    container.querySelector("#swotTabs")?.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-tab]");
      if (!btn) return;
      state.swot.tab = btn.getAttribute("data-tab");
      container.querySelectorAll("#swotTabs button").forEach((b) => b.classList.toggle("active", b === btn));
      paintSwotTables(container);
    });

    container.querySelector("#swotCards")?.addEventListener("click", (e) => {
      const card = e.target.closest("[data-sum]");
      if (!card) return;
      const k = card.getAttribute("data-sum");
      if (k === "F") state.swot.tab = "Strength";
      else if (k === "D") state.swot.tab = "Weakness";
      else if (k === "O") state.swot.tab = "Opportunity";
      else if (k === "A") state.swot.tab = "Threat";
      else if (k === "critical") {
        state.swot.tab = "all";
        state.swot.priority = "red";
        const sel = container.querySelector("#swotPrio");
        if (sel) sel.value = "red";
      }
      container.querySelectorAll("#swotTabs button").forEach((b) =>
        b.classList.toggle("active", b.getAttribute("data-tab") === state.swot.tab)
      );
      paintSwotTables(container);
    });

    container.querySelector("#swotBackdrop")?.addEventListener("click", closeSwotPanel);
  }

  function openSwotDetail(code) {
    const it = allSwotItems().find((x) => x.code === code);
    if (!it) return;
    state.swot.selectedId = code;
    const panel = document.getElementById("swotPanel");
    const backdrop = document.getElementById("swotBackdrop");
    if (!panel) return;
    panel.classList.remove("hidden");
    backdrop?.classList.remove("hidden");
    panel.innerHTML = `
      <div class="side-head">
        <div>
          <div class="side-code">${prioDot(it.priority)} <strong>${esc(it.code)}</strong> · ${esc(it.category)}</div>
          <h2>${esc(it.title)}</h2>
        </div>
        <button type="button" class="icon-btn" id="closeSwotPanel" aria-label="Close">${icon("chevronRight")}</button>
      </div>
      <div class="side-body">
        <p class="side-desc">${esc(it.description)}</p>

        <div class="side-grid">
          <div class="side-stat"><span>Impact</span><strong>${esc(it.impactLabel)} (${it.impact}/5)</strong>${progressBar(it.impact, 5, it.priority)}</div>
          <div class="side-stat"><span>Probability</span><strong>${esc(it.probabilityLabel)} (${it.probability}/5)</strong>${progressBar(it.probability, 5, it.priority)}</div>
          <div class="side-stat"><span>Risk score</span><strong>${esc(it.riskLevel)} (${it.riskScore})</strong>${progressBar(it.riskScore, 25, it.priority)}</div>
          <div class="side-stat"><span>Status</span><strong>${esc(it.status)}</strong></div>
        </div>

        <h3>${icon("reliability")} Quantified impact</h3>
        <ul class="side-list">
          <li><strong>MTBF:</strong> ${esc(it.mtbfImpact)}</li>
          <li><strong>MTTR:</strong> ${esc(it.mttrImpact)}</li>
          <li><strong>OEE:</strong> ${esc(it.oeeImpact)}</li>
          <li><strong>Cost of inaction:</strong> ${esc(it.costOfInaction)}</li>
        </ul>

        <h3>${icon("engineering")} Assets / lines</h3>
        <div class="chip-row">${(it.equipment || []).map((e) => `<span class="chip">${esc(e)}</span>`).join("")}
          <span class="chip accent">${esc(it.line)}</span>
          <span class="chip">${esc(it.maintType)}</span>
        </div>

        <h3>${icon("ndt")} Probable root cause</h3>
        <p>${esc(it.rootCause)}</p>

        <h3>${icon("training")} Owner</h3>
        <p>${esc(it.owner)}</p>

        <h3>${icon("bolt")} Strategic recommended actions</h3>
        <div class="action-list">
          ${(it.actions && it.actions.length
            ? it.actions
                .map(
                  (a) => `
            <div class="action-card">
              ${prioDot(a.priority)}
              <div>
                <strong>${esc(a.title)}</strong>
                <div class="muted">${esc(a.owner)} · Due ${esc(a.due)}</div>
              </div>
            </div>`
                )
                .join("")
            : `<p class="muted">No actions defined yet — create a project or work order.</p>`)}
        </div>

        <h3>${icon("clock")} Change history</h3>
        <ul class="side-list">
          ${(it.history || []).map((h) => `<li><strong>${esc(h.date)}</strong> — ${esc(h.event)} <span class="muted">(${esc(h.user)})</span></li>`).join("")}
        </ul>

        <div class="side-actions">
          <button type="button" class="btn btn-primary" data-act="project">${icon("spark")} Create Improvement Project</button>
          <button type="button" class="btn" data-act="wo">${icon("corrective")} Generate Work Order</button>
          <button type="button" class="btn" data-act="plan">${icon("strategy")} Link to Strategic Plan</button>
          <button type="button" class="btn" data-act="mitigate">${icon("qc")} Mark as Mitigated</button>
        </div>
      </div>
    `;
    panel.querySelector("#closeSwotPanel")?.addEventListener("click", closeSwotPanel);
    panel.querySelectorAll("[data-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.getAttribute("data-act");
        const messages = {
          project: `Improvement project draft created from ${it.code}`,
          wo: `Work order draft linked to ${it.code}`,
          plan: `${it.code} linked to strategic plan`,
          mitigate: `${it.code} marked as Mitigated (local session)`,
        };
        if (act === "mitigate") {
          it.status = "Mitigated";
          it.priority = "green";
        }
        window.DOMINIUS?.toast?.(messages[act] || "Action registered");
        if (act === "mitigate") {
          closeSwotPanel();
          const root = document.getElementById("swotRoot")?.parentElement;
          if (root) renderSWOT(document.getElementById("mainContent"));
        }
      });
    });
  }

  function closeSwotPanel() {
    document.getElementById("swotPanel")?.classList.add("hidden");
    document.getElementById("swotBackdrop")?.classList.add("hidden");
  }

  /* ===================== KPI ===================== */
  function renderKPI(container) {
    const k = DATA().kpi;
    const e = k.executive;
    const sections = [
      ["summary", "Executive Summary", "grid"],
      ["availability", "Availability", "ops"],
      ["reliability", "Reliability", "reliability"],
      ["maintainability", "Maintainability", "corrective"],
      ["preventive", "Preventive", "preventive"],
      ["corrective", "Corrective", "corrective"],
      ["predictive", "Predictive", "predictive"],
      ["spares", "Spares", "warehouse"],
      ["costs", "Costs", "purchase"],
      ["labor", "Labor", "training"],
      ["safety", "Safety", "safety"],
      ["production", "Production / OEE", "production"],
      ["quality", "Mx Quality", "qc"],
      ["alerts", "Smart Alerts", "sms"],
      ["rankings", "Rankings", "star"],
    ];

    container.innerHTML = `
      <div class="mgmt-wrap" id="kpiRoot">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#2E7D32">${icon("reliability")}</span>
            <div>
              <h1 class="page-title">Maintenance KPI Dashboard</h1>
              <p class="page-subtitle">${esc(k.plant)} · Live executive view · Updated ${esc(k.updatedAt)}</p>
            </div>
          </div>
          <span class="pill"><span class="status-dot"></span> Control center</span>
        </div>

        <div class="exec-cards dense" id="kpiExec">
          ${kpiCard("Availability", e.availability.value + e.availability.unit, e.availability.target + "% tgt", kpiColor(e.availability.value, e.availability.target, true), "ops", "availability")}
          ${kpiCard("MTBF", e.mtbf.value + " h", "tgt " + e.mtbf.target + " h", kpiColor(e.mtbf.value, e.mtbf.target, true), "reliability", "reliability")}
          ${kpiCard("MTTR", e.mttr.value + " h", "tgt " + e.mttr.target + " h", kpiColor(e.mttr.value, e.mttr.target, false), "corrective", "maintainability")}
          ${kpiCard("OEE", e.oee.value + "%", "tgt " + e.oee.target + "%", kpiColor(e.oee.value, e.oee.target, true), "production", "production")}
          ${kpiCard("Open WOs", e.openWOs.value, "tgt ≤" + e.openWOs.target, kpiColor(e.openWOs.value, e.openWOs.target, false), "layers", "corrective")}
          ${kpiCard("Overdue PM", e.overduePM.value, "tgt 0", kpiColor(e.overduePM.value, 0, false), "calendar", "preventive")}
          ${kpiCard("Critical CM", e.criticalCM.value, "tgt 0", e.criticalCM.value > 0 ? "red" : "green", "failures", "corrective")}
          ${kpiCard("Critical Spares Out", e.criticalSparesOut.value, "tgt 0", e.criticalSparesOut.value > 0 ? "red" : "green", "warehouse", "spares")}
          ${kpiCard("Monthly Mx Cost", formatMoney(e.monthlyCost.value), "tgt " + formatMoney(e.monthlyCost.target), kpiColor(e.monthlyCost.value, e.monthlyCost.target, false), "purchase", "costs")}
          ${kpiCard("Assets Up / Down", e.assetsUp.value + " / " + e.assetsDown.value, "of " + e.assetsUp.total, e.assetsDown.value > 20 ? "red" : e.assetsDown.value > 10 ? "yellow" : "green", "engineering", "availability")}
          ${kpiCard("Lost Hours", e.lostHours.value + " h", "tgt " + e.lostHours.target + " h", kpiColor(e.lostHours.value, e.lostHours.target, false), "clock", "production")}
          ${kpiCard("Active Alerts", e.activeAlerts.value, "tgt ≤" + e.activeAlerts.target, kpiColor(e.activeAlerts.value, e.activeAlerts.target, false), "sms", "alerts")}
        </div>

        <div class="swot-tabs scroll-tabs" id="kpiTabs">
          ${sections
            .map(
              ([id, label, ico]) =>
                `<button type="button" data-sec="${id}" class="${state.kpi.section === id ? "active" : ""}">${icon(ico)} ${label}</button>`
            )
            .join("")}
        </div>

        <div id="kpiSectionBody"></div>
      </div>
    `;

    paintKpiSection(container);
    container.querySelector("#kpiTabs")?.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-sec]");
      if (!btn) return;
      state.kpi.section = btn.getAttribute("data-sec");
      container.querySelectorAll("#kpiTabs button").forEach((b) => b.classList.toggle("active", b === btn));
      paintKpiSection(container);
    });
    container.querySelector("#kpiExec")?.addEventListener("click", (e) => {
      const card = e.target.closest("[data-goto]");
      if (!card) return;
      state.kpi.section = card.getAttribute("data-goto");
      container.querySelectorAll("#kpiTabs button").forEach((b) =>
        b.classList.toggle("active", b.getAttribute("data-sec") === state.kpi.section)
      );
      paintKpiSection(container);
      container.querySelector("#kpiSectionBody")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function kpiCard(label, value, sub, color, ico, gotoSec) {
    return `
      <button type="button" class="exec-card ${color}" data-goto="${gotoSec}">
        <span class="exec-ico">${icon(ico)}</span>
        <span class="exec-val">${esc(String(value))}</span>
        <span class="exec-lbl">${esc(label)}</span>
        <span class="exec-sub">${esc(sub)}</span>
      </button>`;
  }

  function paintKpiSection(container) {
    const host = container.querySelector("#kpiSectionBody");
    if (!host) return;
    const k = DATA().kpi;
    const sec = state.kpi.section;
    let html = "";

    if (sec === "summary") {
      html = `
        <div class="kpi-panel-grid">
          ${gauge(k.executive.availability.value, 100, "Availability %", kpiColor(k.executive.availability.value, 98, true))}
          ${gauge(k.executive.oee.value, 100, "OEE %", kpiColor(k.executive.oee.value, 78, true))}
          ${gauge(k.preventive.compliance, 100, "PM Compliance %", kpiColor(k.preventive.compliance, 96, true))}
          ${gauge(k.safety.lotoCompliance, 100, "LOTO Compliance %", kpiColor(k.safety.lotoCompliance, 99.5, true))}
        </div>
        <div class="two-col">
          <div class="panel-card">
            <h3>${icon("sms")} Smart alerts</h3>
            ${k.alerts
              .slice(0, 6)
              .map((a) => `<div class="alert-row ${a.severity}">${prioDot(a.severity)} <div><strong>${esc(a.id)}</strong> ${esc(a.text)}<div class="muted">${esc(a.asset)}</div></div></div>`)
              .join("")}
          </div>
          <div class="panel-card">
            <h3>${icon("reliability")} Top failure assets</h3>
            ${rankList(k.reliability.topFailureAssets.map((x) => ({ name: x.asset, value: x.failures + " fails · MTBF " + x.mtbf + "h" })))}
          </div>
        </div>`;
    } else if (sec === "availability") {
      html = `
        <div class="kpi-panel-grid">
          ${gauge(k.executive.availability.value, 100, "Plant availability", kpiColor(k.executive.availability.value, 98, true))}
        </div>
        <div class="panel-card">
          <h3>Availability by line</h3>
          ${k.availabilityByLine
            .map((l) => {
              const c = kpiColor(l.value, l.target, true);
              return `<div class="hbar-row"><span>${esc(l.line)}</span><div class="hbar-track">${progressBar(l.value, 100, c)}</div><strong class="${c}-text">${l.value}%</strong><span class="muted">tgt ${l.target}%</span></div>`;
            })
            .join("")}
        </div>
        <div class="panel-card">
          <h3>Runtime vs downtime (hours lost month)</h3>
          <p class="big-num ${kpiColor(k.executive.lostHours.value, 40, false)}-text">${k.executive.lostHours.value} h lost</p>
          <p class="muted">Assets up ${k.executive.assetsUp.value} / down ${k.executive.assetsDown.value}</p>
        </div>`;
    } else if (sec === "reliability") {
      html = `
        <div class="stat-row">
          <div class="stat-box green"><span>MTBF</span><strong>${k.reliability.mtbf} h</strong></div>
          <div class="stat-box yellow"><span>MTTF</span><strong>${k.reliability.mttf} h</strong></div>
          <div class="stat-box red"><span>Failures 30d</span><strong>${k.reliability.failures30d}</strong></div>
          <div class="stat-box yellow"><span>Repeat failures</span><strong>${k.reliability.repeatFailures}</strong></div>
        </div>
        <div class="two-col">
          <div class="panel-card"><h3>Failure ranking</h3>${rankList(k.reliability.topFailureAssets.map((x) => ({ name: x.asset, value: x.failures })))}</div>
          <div class="panel-card"><h3>Pareto causes</h3>${rankList(k.reliability.paretoCauses.map((x) => ({ name: x.cause, value: x.count })))}</div>
        </div>`;
    } else if (sec === "maintainability") {
      const m = k.maintainability;
      html = `
        <div class="stat-row">
          <div class="stat-box ${kpiColor(m.mttr, 2, false)}"><span>MTTR</span><strong>${m.mttr} h</strong></div>
          <div class="stat-box yellow"><span>Response</span><strong>${m.responseTime} h</strong></div>
          <div class="stat-box yellow"><span>Diagnosis</span><strong>${m.diagnosisTime} h</strong></div>
          <div class="stat-box yellow"><span>Repair</span><strong>${m.repairTime} h</strong></div>
          <div class="stat-box red"><span>Wait parts</span><strong>${m.waitParts} h</strong></div>
          <div class="stat-box green"><span>Wait auth</span><strong>${m.waitAuth} h</strong></div>
        </div>
        <div class="panel-card">
          <h3>MTTR stage breakdown</h3>
          ${[
            ["Response", m.responseTime],
            ["Diagnosis", m.diagnosisTime],
            ["Repair", m.repairTime],
            ["Wait parts", m.waitParts],
            ["Wait auth", m.waitAuth],
          ]
            .map(([n, v]) => `<div class="hbar-row"><span>${n}</span><div class="hbar-track">${progressBar(v, m.mttr, "yellow")}</div><strong>${v} h</strong></div>`)
            .join("")}
        </div>`;
    } else if (sec === "preventive") {
      const p = k.preventive;
      html = `
        <div class="kpi-panel-grid">${gauge(p.compliance, 100, "PM Compliance", kpiColor(p.compliance, 96, true))}</div>
        <div class="stat-row">
          <div class="stat-box"><span>Scheduled</span><strong>${p.scheduled}</strong></div>
          <div class="stat-box green"><span>Executed</span><strong>${p.executed}</strong></div>
          <div class="stat-box red"><span>Overdue</span><strong>${p.overdue}</strong></div>
          <div class="stat-box yellow"><span>Next 7 days</span><strong>${p.upcoming7d}</strong></div>
          <div class="stat-box"><span>Hours</span><strong>${p.hours}</strong></div>
        </div>`;
    } else if (sec === "corrective") {
      const c = k.corrective;
      html = `
        <div class="stat-row">
          <div class="stat-box yellow"><span>Open</span><strong>${c.open}</strong></div>
          <div class="stat-box green"><span>Closed 30d</span><strong>${c.closed30d}</strong></div>
          <div class="stat-box red"><span>Urgent</span><strong>${c.urgent}</strong></div>
          <div class="stat-box yellow"><span>Pending</span><strong>${c.pending}</strong></div>
        </div>
        <div class="panel-card">
          <h3>Backlog age</h3>
          ${c.backlog.map((b) => `<div class="hbar-row"><span>${esc(b.age)}</span><div class="hbar-track">${progressBar(b.count, 25, b.age.includes("30") || b.age.includes(">") ? "red" : "yellow")}</div><strong>${b.count}</strong></div>`).join("")}
        </div>`;
    } else if (sec === "predictive") {
      const p = k.predictive;
      html = `
        <div class="tech-grid">
          ${techCard("Vibration", p.vibration.routes, p.vibration.alarms, "reliability")}
          ${techCard("Thermography", p.thermography.routes, p.thermography.alarms, "spark")}
          ${techCard("Ultrasound", p.ultrasound.routes, p.ultrasound.alarms, "line")}
          ${techCard("Oil Analysis", p.oil.samples, p.oil.alarms, "corrosion")}
          ${techCard("IoT Sensors", p.iot.sensors, p.iot.alarms, "digital")}
        </div>`;
    } else if (sec === "spares") {
      const s = k.spares;
      html = `
        <div class="stat-row">
          <div class="stat-box"><span>Critical SKUs</span><strong>${s.criticalSKUs}</strong></div>
          <div class="stat-box red"><span>Below min</span><strong>${s.belowMin}</strong></div>
          <div class="stat-box red"><span>Stockouts</span><strong>${s.stockouts}</strong></div>
          <div class="stat-box yellow"><span>Avg lead time</span><strong>${s.avgLeadTime} d</strong></div>
        </div>
        <div class="panel-card"><h3>Top rotation</h3>${rankList(s.topRotation.map((x) => ({ name: x.sku + " — " + x.name, value: x.qty })))}</div>`;
    } else if (sec === "costs") {
      const c = k.costs;
      html = `
        <div class="stat-row">
          <div class="stat-box"><span>Total</span><strong>${formatMoney(c.total)}</strong></div>
          <div class="stat-box green"><span>Preventive</span><strong>${formatMoney(c.preventive)}</strong></div>
          <div class="stat-box red"><span>Corrective</span><strong>${formatMoney(c.corrective)}</strong></div>
          <div class="stat-box yellow"><span>Predictive</span><strong>${formatMoney(c.predictive)}</strong></div>
        </div>
        <div class="two-col">
          <div class="panel-card"><h3>Cost mix</h3>
            ${[
              ["Labor", c.labor],
              ["Parts", c.parts],
              ["External", c.external],
            ]
              .map(([n, v]) => `<div class="hbar-row"><span>${n}</span><div class="hbar-track">${progressBar(v, c.total, "yellow")}</div><strong>${formatMoney(v)}</strong></div>`)
              .join("")}
          </div>
          <div class="panel-card"><h3>By line</h3>${rankList(c.byLine.map((x) => ({ name: x.line, value: formatMoney(x.cost) })))}</div>
        </div>`;
    } else if (sec === "labor") {
      const l = k.labor;
      html = `
        <div class="stat-row">
          <div class="stat-box"><span>Techs available</span><strong>${l.techsAvailable}/${l.techsTotal}</strong></div>
          <div class="stat-box"><span>Man-hours</span><strong>${l.manHours}</strong></div>
          <div class="stat-box yellow"><span>Overtime</span><strong>${l.overtime}</strong></div>
          <div class="stat-box green"><span>Productivity</span><strong>${l.productivity}%</strong></div>
        </div>
        <div class="panel-card"><h3>Top technicians</h3>${rankList(l.topTechs.map((t) => ({ name: t.name, value: t.wos + " WOs · " + t.hours + "h" })))}</div>`;
    } else if (sec === "safety") {
      const s = k.safety;
      html = `
        <div class="stat-row">
          <div class="stat-box green"><span>Recordables</span><strong>${s.accidents}</strong></div>
          <div class="stat-box yellow"><span>Near miss</span><strong>${s.nearMiss}</strong></div>
          <div class="stat-box yellow"><span>Electrical</span><strong>${s.electrical}</strong></div>
          <div class="stat-box yellow"><span>Mechanical</span><strong>${s.mechanical}</strong></div>
          <div class="stat-box green"><span>LOTO</span><strong>${s.lotoCompliance}%</strong></div>
          <div class="stat-box green"><span>PPE</span><strong>${s.ppeCompliance}%</strong></div>
        </div>`;
    } else if (sec === "production") {
      const p = k.productionImpact;
      html = `
        <div class="kpi-panel-grid">
          ${gauge(p.oee, 100, "OEE", kpiColor(p.oee, 78, true))}
          ${gauge(p.utilization, 100, "Utilization", "yellow")}
          ${gauge(p.performance, 100, "Performance", "yellow")}
          ${gauge(p.quality, 100, "Quality", "green")}
        </div>
        <div class="stat-row">
          <div class="stat-box red"><span>Lost hours</span><strong>${p.lostHours} h</strong></div>
          <div class="stat-box red"><span>Est. lost tons</span><strong>${p.estLostTons}</strong></div>
          <div class="stat-box red"><span>Est. economic impact</span><strong>${formatMoney(p.estEconomicImpact)}</strong></div>
        </div>`;
    } else if (sec === "quality") {
      const q = k.quality;
      html = `
        <div class="stat-row">
          <div class="stat-box yellow"><span>Rework rate</span><strong>${q.reworkRate}%</strong></div>
          <div class="stat-box red"><span>Repeat repairs</span><strong>${q.repeatRepairs}</strong></div>
          <div class="stat-box yellow"><span>Audit findings</span><strong>${q.auditFindings}</strong></div>
          <div class="stat-box green"><span>First-time fix</span><strong>${q.firstTimeFix}%</strong></div>
        </div>`;
    } else if (sec === "alerts") {
      html = `<div class="panel-card"><h3>Prioritized intelligent alerts</h3>
        ${k.alerts.map((a) => `<div class="alert-row ${a.severity}">${prioDot(a.severity)} <div><strong>${esc(a.id)}</strong> — ${esc(a.text)}<div class="muted">${esc(a.asset)}</div></div></div>`).join("")}
      </div>`;
    } else if (sec === "rankings") {
      const r = k.rankings;
      html = `
        <div class="rank-grid">
          <div class="panel-card"><h3>Most failures</h3>${rankList(r.mostFailures)}</div>
          <div class="panel-card"><h3>Most costly ($)</h3>${rankList(r.mostCostly.map((x) => ({ name: x.name, value: formatMoney(x.value) })))}</div>
          <div class="panel-card"><h3>Lowest availability (%)</h3>${rankList(r.lowestAvailability)}</div>
          <div class="panel-card"><h3>Components replaced</h3>${rankList(r.componentsReplaced)}</div>
          <div class="panel-card"><h3>Root causes</h3>${rankList(r.rootCauses)}</div>
        </div>`;
    }

    host.innerHTML = html;
  }

  function techCard(name, routes, alarms, ico) {
    const c = alarms > 3 ? "red" : alarms > 0 ? "yellow" : "green";
    return `<div class="tech-card ${c}"><span class="exec-ico">${icon(ico)}</span><strong>${esc(name)}</strong><div>Routes/samples: ${routes}</div><div>Alarms: <b>${alarms}</b></div></div>`;
  }

  function rankList(items) {
    return `<ol class="rank-ol">${items
      .map((it, i) => `<li><span class="rank-n">${i + 1}</span><span class="rank-name">${esc(it.name)}</span><span class="rank-val">${esc(String(it.value))}</span></li>`)
      .join("")}</ol>`;
  }

  /* ===================== STRATEGIC OBJECTIVES ===================== */
  function renderObjectives(container) {
    const items = DATA().objectives;
    const summary = {
      total: items.length,
      done: items.filter((x) => x.status === "Completed" || x.progress >= 100).length,
      progress: items.filter((x) => x.status === "In Progress").length,
      critical: items.filter((x) => x.priority === "red").length,
      delayed: items.filter((x) => x.status === "Delayed" || x.status === "At Risk").length,
      notStarted: items.filter((x) => x.status === "Not Started").length,
    };

    const categories = [...new Set(items.map((x) => x.category))].sort();
    const owners = [...new Set(items.map((x) => x.owner))].sort();
    const statuses = [...new Set(items.map((x) => x.status))].sort();

    container.innerHTML = `
      <div class="mgmt-wrap" id="objRoot">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#388E3C">${icon("star")}</span>
            <div>
              <h1 class="page-title">Strategic Objectives</h1>
              <p class="page-subtitle">Maintenance department strategy · ISO 55000 aligned · Measurable MRF objectives</p>
            </div>
          </div>
          <span class="pill">${icon("strategy")} ${summary.total} objectives</span>
        </div>

        <div class="exec-cards">
          ${sumCard("Total", summary.total, "green", "all", "layers")}
          ${sumCard("Completed", summary.done, "green", "done", "qc")}
          ${sumCard("In Progress", summary.progress, "yellow", "prog", "reliability")}
          ${sumCard("Critical", summary.critical, "red", "crit", "sms")}
          ${sumCard("At Risk / Delayed", summary.delayed, "red", "delay", "failures")}
          ${sumCard("Not Started", summary.notStarted, "yellow", "ns", "calendar")}
        </div>

        <div class="filter-bar">
          <div class="search-mini">${icon("search")}<input type="search" id="objSearch" placeholder="Search code, objective, owner…" value="${esc(state.obj.search)}" /></div>
          <select id="objPrio"><option value="all">Priority: All</option><option value="red">🔴 Critical</option><option value="yellow">🟡 Medium</option><option value="green">🟢 Low</option></select>
          <select id="objCat"><option value="all">Category: All</option>${categories.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}</select>
          <select id="objStatus"><option value="all">Status: All</option>${statuses.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}</select>
          <select id="objOwner"><option value="all">Owner: All</option>${owners.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}</select>
        </div>

        <div class="table-wrap">
          <table class="data-table" id="objTable">
            <thead>
              <tr>
                <th>Priority</th>
                <th>Code</th>
                <th>Strategic objective</th>
                <th>Category</th>
                <th>Owner</th>
                <th>Progress</th>
                <th>Impact</th>
                <th>Status</th>
                <th>KPIs</th>
              </tr>
            </thead>
            <tbody id="objTbody"></tbody>
          </table>
        </div>
      </div>
      <div class="side-panel hidden" id="objPanel"></div>
      <div class="side-backdrop hidden" id="objBackdrop"></div>
    `;

    const setSel = (id, val) => {
      const el = container.querySelector("#" + id);
      if (el) el.value = val;
    };
    setSel("objPrio", state.obj.priority);
    setSel("objCat", state.obj.category);
    setSel("objStatus", state.obj.status);
    setSel("objOwner", state.obj.owner);

    paintObjectives(container);
    bindObjectives(container);
  }

  function filterObjectives(items) {
    const f = state.obj;
    return items.filter((it) => {
      if (f.priority !== "all" && it.priority !== f.priority) return false;
      if (f.category !== "all" && it.category !== f.category) return false;
      if (f.status !== "all" && it.status !== f.status) return false;
      if (f.owner !== "all" && it.owner !== f.owner) return false;
      if (f.search) {
        const q = f.search.toLowerCase();
        if (!`${it.code} ${it.name} ${it.description} ${it.owner} ${it.category}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }

  function paintObjectives(container) {
    const tbody = container.querySelector("#objTbody");
    if (!tbody) return;
    const items = sortByPriority(filterObjectives(DATA().objectives));
    tbody.innerHTML = items
      .map(
        (it) => `
      <tr class="row-prio-${it.priority}" data-code="${esc(it.code)}" tabindex="0">
        <td>${prioDot(it.priority)}</td>
        <td><strong>${esc(it.code)}</strong></td>
        <td class="cell-title">${esc(it.name)}</td>
        <td>${esc(it.category)}</td>
        <td>${esc(it.owner)}</td>
        <td>
          <div class="mini-metric">${it.progress}%</div>
          ${progressBar(it.progress, 100, it.progress >= 70 ? "green" : it.progress >= 30 ? "yellow" : "red")}
        </td>
        <td>${esc(String(it.impact))}/5</td>
        <td><span class="status-badge">${esc(it.status)}</span></td>
        <td class="cell-desc">${esc((it.kpis || []).join(", "))}</td>
      </tr>`
      )
      .join("");

    tbody.querySelectorAll("tr[data-code]").forEach((row) => {
      row.addEventListener("click", () => openObjDetail(row.getAttribute("data-code")));
    });
  }

  function bindObjectives(container) {
    container.querySelector("#objSearch")?.addEventListener("input", (e) => {
      state.obj.search = e.target.value;
      paintObjectives(container);
    });
    ["objPrio:priority", "objCat:category", "objStatus:status", "objOwner:owner"].forEach((pair) => {
      const [id, key] = pair.split(":");
      container.querySelector("#" + id)?.addEventListener("change", (e) => {
        state.obj[key] = e.target.value;
        paintObjectives(container);
      });
    });
    container.querySelector("#objBackdrop")?.addEventListener("click", closeObjPanel);

    container.querySelector(".exec-cards")?.addEventListener("click", (e) => {
      const card = e.target.closest("[data-sum]");
      if (!card) return;
      const k = card.getAttribute("data-sum");
      if (k === "crit") {
        state.obj.priority = "red";
        container.querySelector("#objPrio").value = "red";
      } else if (k === "prog") {
        state.obj.status = "In Progress";
        container.querySelector("#objStatus").value = "In Progress";
      } else if (k === "ns") {
        state.obj.status = "Not Started";
        container.querySelector("#objStatus").value = "Not Started";
      } else if (k === "all") {
        state.obj.priority = "all";
        state.obj.status = "all";
        container.querySelector("#objPrio").value = "all";
        container.querySelector("#objStatus").value = "all";
      }
      paintObjectives(container);
    });
  }

  function openObjDetail(code) {
    const it = DATA().objectives.find((x) => x.code === code);
    if (!it) return;
    const panel = document.getElementById("objPanel");
    const backdrop = document.getElementById("objBackdrop");
    panel.classList.remove("hidden");
    backdrop?.classList.remove("hidden");
    panel.innerHTML = `
      <div class="side-head">
        <div>
          <div class="side-code">${prioDot(it.priority)} <strong>${esc(it.code)}</strong> · ${esc(it.category)}</div>
          <h2>${esc(it.name)}</h2>
        </div>
        <button type="button" class="icon-btn" id="closeObjPanel">${icon("chevronRight")}</button>
      </div>
      <div class="side-body">
        <div class="side-stat"><span>Progress</span><strong>${it.progress}%</strong>${progressBar(it.progress, 100, it.priority)}</div>
        <h3>SMART objective</h3>
        <p>${esc(it.smart)}</p>
        <h3>Technical justification</h3>
        <p>${esc(it.justification)}</p>
        <h3>Expected benefit</h3>
        <p>${esc(it.benefit)}</p>
        <div class="side-grid">
          <div class="side-stat"><span>Impact</span><strong>${it.impact}/5</strong></div>
          <div class="side-stat"><span>Urgency</span><strong>${esc(it.urgency)}</strong></div>
          <div class="side-stat"><span>Complexity</span><strong>${esc(it.complexity)}</strong></div>
          <div class="side-stat"><span>Due</span><strong>${esc(it.due)}</strong></div>
          <div class="side-stat"><span>Area</span><strong>${esc(it.area)}</strong></div>
          <div class="side-stat"><span>Owner</span><strong>${esc(it.owner)}</strong></div>
          <div class="side-stat"><span>Status</span><strong>${esc(it.status)}</strong></div>
        </div>
        <h3>Linked KPIs</h3>
        <div class="chip-row">${(it.kpis || []).map((k) => `<span class="chip accent">${esc(k)}</span>`).join("")}</div>
        <h3>Strategic actions / projects</h3>
        <ul class="side-list">${(it.projects || []).map((p) => `<li>${esc(p)}</li>`).join("") || "<li>None</li>"}</ul>
        <h3>Risks</h3>
        <ul class="side-list">${(it.risks || []).map((p) => `<li>${esc(p)}</li>`).join("") || "<li>None listed</li>"}</ul>
        <h3>Comments</h3>
        <p class="muted">${esc(it.comments)}</p>
        <div class="side-actions">
          <button type="button" class="btn btn-primary" id="objLinkKpi">${icon("reliability")} Link KPIs</button>
          <button type="button" class="btn" id="objLinkSwot">${icon("strategy")} Link SWOT</button>
          <button type="button" class="btn" id="objCreateWO">${icon("corrective")} Create Work Order</button>
        </div>
      </div>
    `;
    panel.querySelector("#closeObjPanel")?.addEventListener("click", closeObjPanel);
    panel.querySelector("#objLinkKpi")?.addEventListener("click", () => window.DOMINIUS?.toast?.(`${it.code} linked to KPI dashboard`));
    panel.querySelector("#objLinkSwot")?.addEventListener("click", () => window.DOMINIUS?.toast?.(`${it.code} linked to SWOT actions`));
    panel.querySelector("#objCreateWO")?.addEventListener("click", () => window.DOMINIUS?.toast?.(`Work order draft from ${it.code}`));
  }

  function closeObjPanel() {
    document.getElementById("objPanel")?.classList.add("hidden");
    document.getElementById("objBackdrop")?.classList.add("hidden");
  }

  /* ===================== PUBLIC API ===================== */
  function render(submoduleId, mainEl) {
    if (!DATA()) {
      mainEl.innerHTML = `<div class="main-inner"><p>Management data not loaded.</p></div>`;
      return true;
    }
    // hide default padding wrapper handled by caller providing mainEl
    mainEl.innerHTML = "";
    mainEl.classList.add("mgmt-main");

    if (submoduleId === "m01-s01") {
      renderSWOT(mainEl);
      return true;
    }
    if (submoduleId === "m01-s02") {
      renderKPI(mainEl);
      return true;
    }
    if (submoduleId === "m01-s03") {
      renderObjectives(mainEl);
      return true;
    }
    mainEl.classList.remove("mgmt-main");
    return false;
  }

  function renderModuleHome(mainEl) {
    if (!DATA()) return false;
    const s = DATA().swot;
    const o = DATA().objectives;
    const k = DATA().kpi.executive;
    mainEl.innerHTML = `
      <div class="main-inner">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#1B5E20">${icon("strategy")}</span>
            <div>
              <h1 class="page-title">Maintenance Management</h1>
              <p class="page-subtitle">Strategic control tower: SWOT · KPIs · Strategic Objectives</p>
            </div>
          </div>
        </div>
        <div class="module-grid">
          <button type="button" class="module-card" id="goSwot">
            <span class="num" style="background:#1B5E20"><span class="num-ico">${icon("strategy")}</span></span>
            <h3>SWOT</h3>
            <p>${s.strengths.length} strengths · ${s.weaknesses.length} weaknesses · ${s.opportunities.length} opportunities · ${s.threats.length} threats</p>
            <div class="foot"><span>Executive SWOT</span><span class="foot-go">Open ${icon("arrowRight")}</span></div>
          </button>
          <button type="button" class="module-card" id="goKpi">
            <span class="num" style="background:#2E7D32"><span class="num-ico">${icon("reliability")}</span></span>
            <h3>KPI Dashboard</h3>
            <p>Availability ${k.availability.value}% · MTBF ${k.mtbf.value}h · MTTR ${k.mttr.value}h · OEE ${k.oee.value}%</p>
            <div class="foot"><span>Control center</span><span class="foot-go">Open ${icon("arrowRight")}</span></div>
          </button>
          <button type="button" class="module-card" id="goObj">
            <span class="num" style="background:#388E3C"><span class="num-ico">${icon("star")}</span></span>
            <h3>Strategic Objectives</h3>
            <p>${o.length} measurable objectives aligned to reliability & ISO 55000</p>
            <div class="foot"><span>Strategy</span><span class="foot-go">Open ${icon("arrowRight")}</span></div>
          </button>
        </div>
      </div>`;
    mainEl.querySelector("#goSwot")?.addEventListener("click", () => window.DOMINIUS?.openSubmodule("m01", "m01-s01"));
    mainEl.querySelector("#goKpi")?.addEventListener("click", () => window.DOMINIUS?.openSubmodule("m01", "m01-s02"));
    mainEl.querySelector("#goObj")?.addEventListener("click", () => window.DOMINIUS?.openSubmodule("m01", "m01-s03"));
    return true;
  }

  window.DOMINIUS_MANAGEMENT = { render, renderModuleHome };
})();
