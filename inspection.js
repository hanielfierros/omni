/**
 * DOMINIUS — Inspection Scheduling (Tree View + Smart Checklists)
 * English UI · flat folder · autosave · hours/cycles schedule
 */
(function () {
  "use strict";

  const LS_KEY = "dominius-insp-state-v1";
  let root, data, state;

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

  function typeIcon(t) {
    if (t === "area") return ico("base");
    if (t === "equipment") return ico("engineering");
    if (t === "system") return ico("components");
    return ico("qc");
  }

  function loadPersisted() {
    try {
      return JSON.parse(localStorage.getItem(LS_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function savePersisted() {
    const map = {};
    walk(data.tree, (n) => {
      if (n.type === "check") {
        map[n.id] = {
          status: n.status,
          observation: n.observation || "",
          notes: n.notes || "",
          lastInspected: n.lastInspected,
          inspector: n.inspector,
        };
      }
    });
    localStorage.setItem(LS_KEY, JSON.stringify(map));
  }

  function applyPersisted(tree, map) {
    walk(tree, (n) => {
      if (n.type === "check" && map[n.id]) Object.assign(n, map[n.id]);
    });
  }

  function walk(nodes, fn) {
    (nodes || []).forEach((n) => {
      fn(n);
      if (n.children && n.children.length) walk(n.children, fn);
    });
  }

  function findNode(id, nodes) {
    for (const n of nodes || []) {
      if (n.id === id) return n;
      const f = findNode(id, n.children);
      if (f) return f;
    }
    return null;
  }

  function scheduleStatus(n) {
    if (n.type !== "check") return null;
    let due = false;
    let overdue = false;
    if (n.basis === "hours" || n.basis === "both") {
      if (n.intervalHours && n.hoursSinceLast != null) {
        if (n.hoursSinceLast >= n.intervalHours) overdue = true;
        else if (n.hoursSinceLast >= n.intervalHours * 0.85) due = true;
      }
    }
    if (n.basis === "cycles" || n.basis === "both") {
      if (n.intervalCycles && n.cyclesSinceLast != null) {
        if (n.cyclesSinceLast >= n.intervalCycles) overdue = true;
        else if (n.cyclesSinceLast >= n.intervalCycles * 0.85) due = true;
      }
    }
    if (overdue) return "overdue";
    if (due) return "due";
    return "ok";
  }

  function nodeStats(n) {
    if (n.type === "check") {
      const st = n.status || "pending";
      return {
        total: 1,
        pending: st === "pending" ? 1 : 0,
        ok: st === "ok" ? 1 : 0,
        observe: st === "observe" ? 1 : 0,
        defect: st === "defect" ? 1 : 0,
        done: st !== "pending" ? 1 : 0,
      };
    }
    const s = { total: 0, pending: 0, ok: 0, observe: 0, defect: 0, done: 0 };
    (n.children || []).forEach((c) => {
      const cs = nodeStats(c);
      Object.keys(s).forEach((k) => (s[k] += cs[k]));
    });
    return s;
  }

  function pct(s) {
    return s.total ? Math.round((s.done / s.total) * 100) : 0;
  }

  function matchesFilter(n) {
    const f = state.filter;
    const q = (f.search || "").toLowerCase();
    if (n.type === "check") {
      if (f.status !== "all" && n.status !== f.status) return false;
      if (f.crit !== "all" && n.criticality !== f.crit) return false;
      if (f.sched === "overdue" && scheduleStatus(n) !== "overdue") return false;
      if (f.sched === "due" && scheduleStatus(n) !== "due") return false;
      if (q) {
        const blob = `${n.code} ${n.name} ${n.inspector || ""}`.toLowerCase();
        if (!blob.includes(q)) return false;
      }
      return true;
    }
    // parent visible if any child visible
    return (n.children || []).some((c) => matchesFilter(c));
  }

  function cloneVisible(n) {
    if (n.type === "check") return matchesFilter(n) ? n : null;
    const kids = (n.children || []).map(cloneVisible).filter(Boolean);
    if (!kids.length && state.filter.search) return null;
    if (!kids.length && (state.filter.status !== "all" || state.filter.crit !== "all" || state.filter.sched !== "all"))
      return null;
    return { ...n, children: kids.length ? kids : n.children };
  }

  function render(mainEl) {
    data = window.DOMINIUS_INSPECTION_DATA;
    if (!data) {
      mainEl.innerHTML = `<div class="main-inner"><p>Inspection data not loaded.</p></div>`;
      return true;
    }
    // deep-ish working copy of tree statuses via mutate original seed once + LS
    applyPersisted(data.tree, loadPersisted());

    state = {
      expanded: new Set(data.tree.map((a) => a.id)), // areas open by default
      selectedId: null,
      filter: { search: "", status: "all", crit: "all", sched: "all" },
      expandAll: false,
    };

    mainEl.classList.add("mgmt-main", "insp-main");
    mainEl.innerHTML = `
      <div class="insp-root" id="inspRoot">
        <div class="insp-toolbar">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#388E3C">${ico("calendar")}</span>
            <div>
              <h1 class="page-title">Inspection Scheduling</h1>
              <p class="page-subtitle">${esc(data.plant)} · Tree checklists from technical asset manual · Auto-save</p>
            </div>
          </div>
          <div class="insp-actions">
            <button type="button" class="btn" id="inspExpand">${ico("layers")} Expand all</button>
            <button type="button" class="btn" id="inspCollapse">${ico("folder")} Collapse</button>
            <button type="button" class="btn" id="inspDue">${ico("clock")} Due / Overdue</button>
          </div>
        </div>

        <div class="insp-summary" id="inspSummary"></div>

        <div class="insp-filters">
          <div class="search-mini">${ico("search")}<input id="inspSearch" type="search" placeholder="Search code, equipment, component, inspector…" /></div>
          <select id="inspStatus">
            <option value="all">Status: All</option>
            <option value="pending">Pending</option>
            <option value="ok">OK</option>
            <option value="observe">Observation</option>
            <option value="defect">Defect</option>
          </select>
          <select id="inspCrit">
            <option value="all">Criticality: All</option>
            <option value="red">Critical (red)</option>
            <option value="yellow">Moderate (yellow)</option>
            <option value="green">Standard (green)</option>
          </select>
          <select id="inspSched">
            <option value="all">Schedule: All</option>
            <option value="due">Due soon</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>

        <div class="insp-legend-row">
          <span><i class="insp-dot pending"></i> Pending</span>
          <span><i class="insp-dot ok"></i> OK</span>
          <span><i class="insp-dot observe"></i> Observation</span>
          <span><i class="insp-dot defect"></i> Defect</span>
          <span class="sep">|</span>
          <span><i class="crit-pip red"></i> Critical inspect</span>
          <span><i class="crit-pip yellow"></i> Moderate</span>
          <span><i class="crit-pip green"></i> Standard</span>
          <span class="muted">Schedule uses runtime hours and/or cycles when applicable</span>
        </div>

        <div class="insp-body">
          <div class="insp-tree-wrap" id="inspTree"></div>
        </div>
      </div>
      <div class="side-panel hidden" id="inspPanel"></div>
      <div class="side-backdrop hidden" id="inspBackdrop"></div>
    `;
    root = mainEl;
    bind();
    paintSummary();
    paintTree();
    return true;
  }

  function bind() {
    root.querySelector("#inspExpand").onclick = () => {
      state.expandAll = true;
      state.expanded = new Set();
      walk(data.tree, (n) => {
        if (n.type !== "check") state.expanded.add(n.id);
      });
      paintTree();
    };
    root.querySelector("#inspCollapse").onclick = () => {
      state.expandAll = false;
      state.expanded = new Set(data.tree.map((a) => a.id));
      paintTree();
    };
    root.querySelector("#inspDue").onclick = () => {
      state.filter.sched = "overdue";
      root.querySelector("#inspSched").value = "overdue";
      // expand parents of overdue
      walk(data.tree, (n) => {
        if (n.type === "check" && scheduleStatus(n) === "overdue") {
          // expand path: re-open all
        }
      });
      walk(data.tree, (n) => {
        if (n.type !== "check") state.expanded.add(n.id);
      });
      paintTree();
    };
    root.querySelector("#inspSearch").oninput = (e) => {
      state.filter.search = e.target.value;
      paintTree();
    };
    root.querySelector("#inspStatus").onchange = (e) => {
      state.filter.status = e.target.value;
      paintTree();
    };
    root.querySelector("#inspCrit").onchange = (e) => {
      state.filter.crit = e.target.value;
      paintTree();
    };
    root.querySelector("#inspSched").onchange = (e) => {
      state.filter.sched = e.target.value;
      paintTree();
    };
    root.querySelector("#inspBackdrop").onclick = closePanel;
  }

  function plantStats() {
    const s = { total: 0, pending: 0, ok: 0, observe: 0, defect: 0, done: 0 };
    data.tree.forEach((a) => {
      const cs = nodeStats(a);
      Object.keys(s).forEach((k) => (s[k] += cs[k]));
    });
    return s;
  }

  function paintSummary() {
    const s = plantStats();
    const p = pct(s);
    let overdue = 0;
    walk(data.tree, (n) => {
      if (n.type === "check" && scheduleStatus(n) === "overdue") overdue++;
    });
    root.querySelector("#inspSummary").innerHTML = `
      <div class="exec-card green"><span class="exec-ico">${ico("qc")}</span><span class="exec-val">${p}%</span><span class="exec-lbl">Plant inspection progress</span>
        <div class="bar-track" style="margin-top:8px">${bar(p, p >= 80 ? "green" : p >= 40 ? "yellow" : "red")}</div>
      </div>
      <div class="exec-card"><span class="exec-val">${s.total}</span><span class="exec-lbl">Checklist items</span></div>
      <div class="exec-card green"><span class="exec-val">${s.ok}</span><span class="exec-lbl">OK</span></div>
      <div class="exec-card yellow"><span class="exec-val">${s.observe}</span><span class="exec-lbl">Observations</span></div>
      <div class="exec-card red"><span class="exec-val">${s.defect}</span><span class="exec-lbl">Defects</span></div>
      <div class="exec-card yellow"><span class="exec-val">${s.pending}</span><span class="exec-lbl">Pending</span></div>
      <div class="exec-card red"><span class="exec-val">${overdue}</span><span class="exec-lbl">Schedule overdue</span></div>
    `;
  }

  function bar(p, color) {
    return `<div class="bar-fill ${color}" style="width:${p}%"></div>`;
  }

  function paintTree() {
    const host = root.querySelector("#inspTree");
    let html = "";
    data.tree.forEach((area) => {
      if (!matchesFilter(area) && (state.filter.search || state.filter.status !== "all" || state.filter.crit !== "all" || state.filter.sched !== "all")) {
        // still show if children match
        if (!matchesFilter(area)) return;
      }
      html += renderNode(area, 0);
    });
    host.innerHTML = html || `<div class="empty-row" style="padding:24px">No items match filters.</div>`;

    host.querySelectorAll("[data-toggle]").forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        const id = el.getAttribute("data-toggle");
        if (state.expanded.has(id)) state.expanded.delete(id);
        else state.expanded.add(id);
        paintTree();
      };
    });
    host.querySelectorAll("[data-select]").forEach((el) => {
      el.onclick = (e) => {
        if (e.target.closest("[data-toggle], .insp-sw, select.insp-status-sel")) return;
        openPanel(el.getAttribute("data-select"));
      };
    });
    host.querySelectorAll("select.insp-status-sel").forEach((sel) => {
      sel.onchange = (e) => {
        e.stopPropagation();
        setStatus(sel.getAttribute("data-id"), sel.value);
      };
    });
  }

  function renderNode(n, depth) {
    const open = state.expanded.has(n.id);
    const st = nodeStats(n);
    const p = pct(st);
    const hasKids = n.children && n.children.length;
    const crit = n.criticality || "green";
    const isCheck = n.type === "check";
    const sched = isCheck ? scheduleStatus(n) : null;
    const statusClass = isCheck ? n.status || "pending" : "";

    if (isCheck && !matchesFilter(n)) return "";
    if (!isCheck && (state.filter.search || state.filter.status !== "all" || state.filter.crit !== "all" || state.filter.sched !== "all")) {
      // if parent has no matching descendants, skip
      let any = false;
      walk([n], (x) => {
        if (x.type === "check" && matchesFilter(x)) any = true;
      });
      if (!any) return "";
    }

    let row = `<div class="insp-node depth-${Math.min(depth, 6)} type-${n.type} crit-${crit} ${statusClass} ${state.selectedId === n.id ? "selected" : ""}" data-select="${esc(n.id)}" style="--d:${depth}">
      <div class="insp-row">
        ${
          hasKids
            ? `<button type="button" class="insp-chev ${open ? "open" : ""}" data-toggle="${esc(n.id)}">${ico("chevronRight")}</button>`
            : `<span class="insp-chev spacer"></span>`
        }
        <span class="insp-type-ico crit-${crit}">${typeIcon(n.type)}</span>
        <i class="crit-pip ${crit}" title="Criticality"></i>
        <div class="insp-meta">
          <div class="insp-name"><strong>${esc(n.code)}</strong> · ${esc(n.name)}</div>
          <div class="insp-sub">
            ${esc(n.type)}
            ${
              isCheck
                ? ` · Sched: ${n.basis === "both" ? "hours + cycles" : n.basis === "cycles" ? "cycles" : "hours"}
                   ${n.intervalHours ? ` · every ${n.intervalHours}h` : ""}
                   ${n.intervalCycles ? ` / ${n.intervalCycles} cyc` : ""}
                   ${n.hoursSinceLast != null ? ` · ${n.hoursSinceLast}h used` : ""}
                   ${n.cyclesSinceLast != null ? ` · ${n.cyclesSinceLast} cyc used` : ""}
                   ${sched === "overdue" ? ' · <span class="tag-overdue">OVERDUE</span>' : sched === "due" ? ' · <span class="tag-due">DUE SOON</span>' : ""}`
                : ` · ${st.done}/${st.total} inspected`
            }
          </div>
        </div>
        ${
          !isCheck
            ? `<div class="insp-prog"><span>${p}%</span><div class="bar-track">${bar(p, p >= 80 ? "green" : p >= 40 ? "yellow" : "red")}</div></div>`
            : `<select class="insp-status-sel st-${n.status || "pending"}" data-id="${esc(n.id)}" title="Inspection status">
                <option value="pending" ${n.status === "pending" ? "selected" : ""}>Pending</option>
                <option value="ok" ${n.status === "ok" ? "selected" : ""}>OK</option>
                <option value="observe" ${n.status === "observe" ? "selected" : ""}>Observation</option>
                <option value="defect" ${n.status === "defect" ? "selected" : ""}>Defect</option>
              </select>`
        }
      </div>
    </div>`;

    if (hasKids && open) {
      row += `<div class="insp-children">`;
      n.children.forEach((c) => {
        row += renderNode(c, depth + 1);
      });
      row += `</div>`;
    }
    return row;
  }

  function setStatus(id, status) {
    const n = findNode(id, data.tree);
    if (!n || n.type !== "check") return;
    n.status = status;
    n.lastInspected = new Date().toISOString();
    n.inspector = n.inspector || "Plant Inspector";
    if (status === "ok") n.observation = n.observation || "";
    savePersisted();
    paintSummary();
    paintTree();
    window.DOMINIUS?.toast?.(`${n.code} → ${status.toUpperCase()} (auto-saved)`);
    if (state.selectedId === id) openPanel(id);
  }

  function openPanel(id) {
    const n = findNode(id, data.tree);
    if (!n) return;
    state.selectedId = id;
    const panel = root.querySelector("#inspPanel");
    const bd = root.querySelector("#inspBackdrop");
    panel.classList.remove("hidden");
    bd.classList.remove("hidden");
    const st = nodeStats(n);
    const p = pct(st);
    const sched = n.type === "check" ? scheduleStatus(n) : null;

    panel.innerHTML = `
      <div class="side-head">
        <div>
          <div class="side-code">${typeIcon(n.type)} ${esc(n.type)} · <i class="crit-pip ${n.criticality}"></i> ${esc(n.criticality)}</div>
          <h2>${esc(n.name)}</h2>
        </div>
        <button type="button" class="icon-btn" id="inspCloseP">${ico("chevronRight")}</button>
      </div>
      <div class="side-body">
        <div class="side-grid">
          <div class="side-stat"><span>Code</span><strong>${esc(n.code)}</strong></div>
          <div class="side-stat"><span>Progress</span><strong>${n.type === "check" ? (n.status || "pending").toUpperCase() : p + "%"}</strong></div>
          ${
            n.type === "check"
              ? `
          <div class="side-stat"><span>Interval (hours)</span><strong>${n.intervalHours ?? "N/A"}</strong></div>
          <div class="side-stat"><span>Interval (cycles)</span><strong>${n.intervalCycles ?? "N/A"}</strong></div>
          <div class="side-stat"><span>Hours since last</span><strong>${n.hoursSinceLast ?? "—"}</strong></div>
          <div class="side-stat"><span>Cycles since last</span><strong>${n.cyclesSinceLast ?? "—"}</strong></div>
          <div class="side-stat"><span>Basis</span><strong>${esc(n.basis)}</strong></div>
          <div class="side-stat"><span>Schedule</span><strong class="${sched === "overdue" ? "red-text" : sched === "due" ? "yellow-text" : "green-text"}">${esc(sched || "ok")}</strong></div>
          <div class="side-stat"><span>Manufacturer</span><strong>${esc(n.manufacturer)}</strong></div>
          <div class="side-stat"><span>Model / Serial</span><strong>${esc(n.model)} / ${esc(n.serial)}</strong></div>
          <div class="side-stat"><span>Last inspected</span><strong>${n.lastInspected ? esc(new Date(n.lastInspected).toLocaleString()) : "—"}</strong></div>
          <div class="side-stat"><span>Inspector</span><strong>${esc(n.inspector || "—")}</strong></div>`
              : `
          <div class="side-stat"><span>Items</span><strong>${st.total}</strong></div>
          <div class="side-stat"><span>OK / Obs / Defect</span><strong>${st.ok} / ${st.observe} / ${st.defect}</strong></div>`
          }
        </div>

        ${
          n.type === "check"
            ? `
        <h3>Inspection status</h3>
        <div class="insp-panel-status">
          <button type="button" class="btn ${n.status === "pending" ? "btn-primary" : ""}" data-st="pending">Pending</button>
          <button type="button" class="btn ${n.status === "ok" ? "btn-primary" : ""}" data-st="ok">OK</button>
          <button type="button" class="btn ${n.status === "observe" ? "btn-primary" : ""}" data-st="observe">Observation</button>
          <button type="button" class="btn ${n.status === "defect" ? "btn-primary" : ""}" data-st="defect">Defect</button>
        </div>
        <h3>Observations</h3>
        <textarea id="inspObs" class="insp-textarea" rows="3" placeholder="Technical observation…">${esc(n.observation || "")}</textarea>
        <h3>Notes</h3>
        <textarea id="inspNotes" class="insp-textarea" rows="2" placeholder="Notes…">${esc(n.notes || "")}</textarea>
        <h3>Evidence</h3>
        <div class="chip-row">
          <button type="button" class="btn" data-ev="photo">${ico("digital")} Add photo</button>
          <button type="button" class="btn" data-ev="video">${ico("digital")} Add video</button>
          <button type="button" class="btn" data-ev="voice">${ico("assistant")} Voice note</button>
          <button type="button" class="btn" data-ev="sign">${ico("license")} Digital signature</button>
          <button type="button" class="btn" data-ev="qr">${ico("grid")} QR code</button>
        </div>
        <h3>Links</h3>
        <div class="side-actions">
          <button type="button" class="btn btn-primary" id="inspWO">${ico("corrective")} Generate Work Order</button>
          <button type="button" class="btn" id="inspKPI">${ico("reliability")} Link KPIs</button>
          <button type="button" class="btn" id="inspSWOT">${ico("strategy")} Link SWOT</button>
        </div>
        <h3>Manual / drawing</h3>
        <p class="muted">Linked to technical manual asset tree · ${esc(data.source)}</p>
        <h3>History</h3>
        <ul class="side-list">
          <li>${n.lastInspected ? esc(new Date(n.lastInspected).toLocaleString()) + " — status " + esc(n.status) : "No inspection history yet"}</li>
        </ul>
        `
            : `
        <h3>Breakdown</h3>
        <p class="muted">Expand the tree to inspect systems and components under this node. Progress rolls up automatically.</p>
        <div class="bar-track" style="margin:10px 0">${bar(p, p >= 80 ? "green" : p >= 40 ? "yellow" : "red")}</div>
        `
        }
      </div>`;

    panel.querySelector("#inspCloseP").onclick = closePanel;
    panel.querySelectorAll("[data-st]").forEach((btn) => {
      btn.onclick = () => setStatus(id, btn.getAttribute("data-st"));
    });
    const obs = panel.querySelector("#inspObs");
    const notes = panel.querySelector("#inspNotes");
    if (obs) {
      obs.oninput = () => {
        n.observation = obs.value;
        savePersisted();
      };
    }
    if (notes) {
      notes.oninput = () => {
        n.notes = notes.value;
        savePersisted();
      };
    }
    panel.querySelectorAll("[data-ev]").forEach((btn) => {
      btn.onclick = () => window.DOMINIUS?.toast?.(`${btn.getAttribute("data-ev")} evidence slot added for ${n.code}`);
    });
    panel.querySelector("#inspWO")?.addEventListener("click", () =>
      window.DOMINIUS?.toast?.(`WO draft from inspection ${n.code} (${n.status})`)
    );
    panel.querySelector("#inspKPI")?.addEventListener("click", () => window.DOMINIUS?.toast?.("Linked to inspection compliance KPI"));
    panel.querySelector("#inspSWOT")?.addEventListener("click", () => window.DOMINIUS?.toast?.("Defect pattern can feed SWOT Weaknesses"));
    paintTree();
  }

  function closePanel() {
    root?.querySelector("#inspPanel")?.classList.add("hidden");
    root?.querySelector("#inspBackdrop")?.classList.add("hidden");
  }

  function renderModuleHome(mainEl) {
    mainEl.classList.add("mgmt-main");
    mainEl.innerHTML = `
      <div class="main-inner">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#388E3C">${ico("calendar")}</span>
            <div>
              <h1 class="page-title">Maintenance Planning</h1>
              <p class="page-subtitle">Inspection Scheduling and planning submodules</p>
            </div>
          </div>
        </div>
        <div class="module-grid">
          <button type="button" class="module-card" id="goInsp">
            <span class="num" style="background:#388E3C"><span class="num-ico">${ico("qc")}</span></span>
            <h3>Inspection Scheduling</h3>
            <p>Digital tree checklists for all MRF assets — hours & cycles scheduling</p>
            <div class="foot"><span>Smart checklists</span><span class="foot-go">Open ${ico("arrowRight")}</span></div>
          </button>
        </div>
      </div>`;
    mainEl.querySelector("#goInsp").onclick = () => window.DOMINIUS?.openSubmodule("m03", "m03-s01");
    return true;
  }

  window.DOMINIUS_INSPECTION = {
    render: (subId, el) => {
      if (subId !== "m03-s01") return false;
      return render(el);
    },
    renderModuleHome,
  };
})();
