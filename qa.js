/**
 * DOMINIUS — Quality Assurance UI (m12)
 * Hierarchical QA for maintenance · English only
 */
(function () {
  "use strict";

  const LS = "dominius-qa-v1";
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

  function applyChecklistSaved(listKey, list) {
    const all = loadSaved();
    const saved = all[listKey] || {};
    return list.map((item) => {
      if (!item.checklist) return item;
      const s = saved[item.id];
      if (!s) return item;
      return {
        ...item,
        checklist: item.checklist.map((c) => ({
          ...c,
          done: !!(s[c.id] ?? c.done),
        })),
      };
    });
  }

  function persistChecklist(listKey, list) {
    const all = loadSaved();
    all[listKey] = {};
    list.forEach((item) => {
      if (!item.checklist) return;
      all[listKey][item.id] = {};
      item.checklist.forEach((c) => {
        all[listKey][item.id][c.id] = c.done;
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

  function scoreColor(score, target) {
    if (score >= target) return "green";
    if (score >= target - 8) return "yellow";
    return "red";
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
        if (n === "mod") window.DOMINIUS?.openModule?.("m12");
      };
    });
  }

  function openSide(html) {
    const side = root.querySelector("#qaSide");
    const back = root.querySelector("#qaBack");
    if (!side) return;
    side.classList.remove("hidden");
    back?.classList.remove("hidden");
    side.innerHTML = html;
    root.querySelector("#qaClose")?.addEventListener("click", closeSide);
  }
  function closeSide() {
    root?.querySelector("#qaSide")?.classList.add("hidden");
    root?.querySelector("#qaBack")?.classList.add("hidden");
  }

  function shell(meta, extraToolbar) {
    return `
      <div class="main-inner lm-root qa-root">
        <div class="breadcrumb">
          <button type="button" data-nav="home">${ico("home")} Dashboard</button>
          <span class="sep">/</span>
          <button type="button" data-nav="mod">${ico("qa")} QA</button>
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
          ${extraToolbar || `<div class="search-mini">${ico("search")}<input id="qaQ" type="search" placeholder="Search…" /></div>`}
        </div>
        <div class="rp-kpis" id="qaKpis"></div>
        <div id="qaBody"></div>
        <div class="side-panel hidden" id="qaSide"></div>
        <div class="side-backdrop hidden" id="qaBack"></div>
      </div>`;
  }

  function renderModuleHome(mainEl) {
    destroy();
    D = window.DOMINIUS_QA_DATA;
    if (!D) return false;
    mainEl.classList.add("mgmt-main", "qa-main");
    const cards = Object.keys(D.SUBMODULE_META).map((id) => ({ id, ...D.SUBMODULE_META[id] }));
    mainEl.innerHTML = `
      <div class="main-inner">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#388E3C">${ico("qa")}</span>
            <div>
              <h1 class="page-title">Quality Assurance</h1>
              <p class="page-subtitle">Maintenance quality system — assurance checklists, compliance, documents, audit indicators, and continuous improvement</p>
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
      b.onclick = () => window.DOMINIUS?.openSubmodule("m12", b.getAttribute("data-go"));
    });
    return true;
  }

  function render(subId, mainEl) {
    D = window.DOMINIUS_QA_DATA;
    if (!D || !D.SUBMODULE_META[subId]) return false;
    destroy();
    const meta = D.SUBMODULE_META[subId];
    mainEl.classList.remove("fw-main", "insp-main", "rp-main", "pe-main", "prod-main", "lm-main", "bm-main", "pm-main", "cm-main", "pend-main");
    mainEl.classList.add("mgmt-main", "qa-main");

    if (meta.mode === "checklist") return renderQualitySystem(meta, mainEl);
    if (meta.mode === "regulatory") return renderRegulatory(meta, mainEl);
    if (meta.mode === "documents") return renderDocuments(meta, mainEl);
    if (meta.mode === "indicators") return renderIndicators(meta, mainEl);
    if (meta.mode === "improvement") return renderImprovement(meta, mainEl);
    return false;
  }

  /* ---------- group by hierarchy path ---------- */
  function groupByHierarchy(items, depthIndex) {
    const map = {};
    items.forEach((it) => {
      const h = it.hierarchy || ["General"];
      const key = h[depthIndex] || h[h.length - 1] || "General";
      if (!map[key]) map[key] = [];
      map[key].push(it);
    });
    return map;
  }

  /* ---------- Quality System checklists ---------- */
  function renderQualitySystem(meta, mainEl) {
    const raw = D.getList("qualitySystem");
    state = {
      mode: "checklist",
      listKey: "qualitySystem",
      list: applyChecklistSaved("qualitySystem", raw),
      search: "",
      expanded: new Set(raw.map((x) => x.hierarchy[1] || x.hierarchy[0])),
    };
    mainEl.innerHTML = shell(meta);
    root = mainEl;
    bindNav();
    root.querySelector("#qaBack").onclick = closeSide;
    root.querySelector("#qaQ").oninput = () => {
      state.search = root.querySelector("#qaQ").value || "";
      paintQS();
    };
    paintQS();
    return true;
  }

  function paintQS() {
    const q = state.search.toLowerCase();
    const rows = state.list.filter(
      (t) =>
        !q ||
        `${t.id} ${t.area} ${t.focus} ${(t.hierarchy || []).join(" ")}`.toLowerCase().includes(q)
    );
    const doneAll = rows.filter((t) => t.checklist.every((c) => c.done)).length;
    const stepsDone = rows.reduce((s, t) => s + t.checklist.filter((c) => c.done).length, 0);
    const stepsTot = rows.reduce((s, t) => s + t.checklist.length, 0);
    root.querySelector("#qaKpis").innerHTML = `
      <div class="kpi-chip"><span>Quality areas</span><strong>${rows.length}</strong></div>
      <div class="kpi-chip green"><span>Checklists complete</span><strong>${doneAll}</strong></div>
      <div class="kpi-chip yellow"><span>Steps done</span><strong>${stepsDone}/${stepsTot}</strong></div>`;

    const groups = groupByHierarchy(rows, 1);
    let html = `<div class="qa-hier">`;
    Object.keys(groups).forEach((g) => {
      const open = state.expanded.has(g);
      html += `<div class="qa-group">
        <button type="button" class="qa-group-head" data-group="${esc(g)}">
          <span class="qa-chev">${open ? "▼" : "▶"}</span>
          <strong>${esc(g)}</strong>
          <span class="muted">${groups[g].length} checklist(s)</span>
        </button>
        <div class="qa-group-body ${open ? "" : "hidden"}">
          <div class="lm-ts-list">
            ${groups[g]
              .map((t) => {
                const done = t.checklist.filter((c) => c.done).length;
                const pct = Math.round((done / Math.max(1, t.checklist.length)) * 100);
                const col = sevColor(t.severity);
                return `<button type="button" class="lm-ts-card" data-id="${esc(t.id)}">
                  <div class="lm-ts-top"><b>${esc(t.id)}</b><span class="sem-pill ${col}">${esc(t.severity)}</span></div>
                  <h3>${esc(t.area)}</h3>
                  <p class="muted">${esc((t.hierarchy || []).join(" · "))}</p>
                  <p><b>Focus:</b> ${esc(t.focus)}</p>
                  <div class="lm-prog"><i style="width:${pct}%"></i><span>${done}/${t.checklist.length} · ${pct}%</span></div>
                </button>`;
              })
              .join("")}
          </div>
        </div>
      </div>`;
    });
    html += `</div>`;
    root.querySelector("#qaBody").innerHTML = html;

    root.querySelectorAll(".qa-group-head").forEach((btn) => {
      btn.onclick = () => {
        const g = btn.getAttribute("data-group");
        if (state.expanded.has(g)) state.expanded.delete(g);
        else state.expanded.add(g);
        paintQS();
      };
    });
    root.querySelectorAll(".lm-ts-card").forEach((el) => {
      el.onclick = () => openChecklist(el.getAttribute("data-id"));
    });
  }

  function openChecklist(id) {
    const t = state.list.find((x) => x.id === id);
    if (!t) return;
    const done = t.checklist.filter((c) => c.done).length;
    openSide(`
      <div class="side-head"><h2>${esc(t.id)}</h2><button type="button" id="qaClose" class="icon-btn">×</button></div>
      <div class="side-body">
        <h3 style="margin:0 0 8px">${esc(t.area)}</h3>
        <p class="muted">${esc((t.hierarchy || []).join(" · "))}</p>
        <div class="detail-grid" style="margin-top:12px">
          <div><label>Focus</label><p>${esc(t.focus)}</p></div>
          <div><label>Severity</label><p>${esc(t.severity)}</p></div>
          <div><label>Progress</label><p>${done}/${t.checklist.length}</p></div>
        </div>
        <h3 style="margin:14px 0 8px">Quality assurance checklist</h3>
        <ul class="lm-check-list" id="qaCheckList">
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
          <button type="button" class="btn" id="qaReset">Reset</button>
          <button type="button" class="btn btn-primary" id="qaAll">Mark all done</button>
        </div>
      </div>`);
    root.querySelectorAll("#qaCheckList input").forEach((inp) => {
      inp.onchange = () => {
        const c = t.checklist.find((x) => x.id === inp.getAttribute("data-cid"));
        if (c) c.done = inp.checked;
        persistChecklist(state.listKey, state.list);
        paintQS();
        openChecklist(id);
      };
    });
    root.querySelector("#qaReset").onclick = () => {
      t.checklist.forEach((c) => (c.done = false));
      persistChecklist(state.listKey, state.list);
      paintQS();
      openChecklist(id);
    };
    root.querySelector("#qaAll").onclick = () => {
      t.checklist.forEach((c) => (c.done = true));
      persistChecklist(state.listKey, state.list);
      paintQS();
      openChecklist(id);
      window.DOMINIUS?.toast?.("Checklist completed", "ok");
    };
  }

  /* ---------- Regulatory ---------- */
  function renderRegulatory(meta, mainEl) {
    state = {
      mode: "regulatory",
      list: D.getList("regulatory"),
      search: "",
      expanded: new Set(),
    };
    // expand all categories by default
    state.list.forEach((x) => state.expanded.add(x.hierarchy[1] || x.category));
    mainEl.innerHTML = shell(meta);
    root = mainEl;
    bindNav();
    root.querySelector("#qaBack").onclick = closeSide;
    root.querySelector("#qaQ").oninput = () => {
      state.search = root.querySelector("#qaQ").value || "";
      paintReg();
    };
    paintReg();
    return true;
  }

  function paintReg() {
    const q = state.search.toLowerCase();
    const rows = state.list.filter(
      (t) =>
        !q ||
        `${t.code} ${t.title} ${t.category} ${t.applicability} ${t.notes}`.toLowerCase().includes(q)
    );
    root.querySelector("#qaKpis").innerHTML = `
      <div class="kpi-chip"><span>Instruments</span><strong>${rows.length}</strong></div>
      <div class="kpi-chip green"><span>Applicable</span><strong>${rows.filter((r) => r.status === "Applicable").length}</strong></div>
      <div class="kpi-chip yellow"><span>Categories</span><strong>${new Set(rows.map((r) => r.hierarchy[1])).size}</strong></div>`;

    const groups = groupByHierarchy(rows, 1);
    let html = `<div class="qa-hier">`;
    Object.keys(groups).forEach((g) => {
      const open = state.expanded.has(g);
      html += `<div class="qa-group">
        <button type="button" class="qa-group-head" data-group="${esc(g)}">
          <span class="qa-chev">${open ? "▼" : "▶"}</span>
          <strong>${esc(g)}</strong>
          <span class="muted">${groups[g].length} item(s)</span>
        </button>
        <div class="qa-group-body ${open ? "" : "hidden"}">
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>Code</th><th>Title</th><th>Applicability</th><th>Status</th></tr></thead>
            <tbody>
              ${groups[g]
                .map(
                  (t) => `<tr class="click-row" data-id="${esc(t.id)}">
                  <td><b>${esc(t.code)}</b></td>
                  <td>${esc(t.title)}</td>
                  <td>${esc(t.applicability)}</td>
                  <td><span class="sem-pill green">${esc(t.status)}</span></td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table></div>
        </div>
      </div>`;
    });
    html += `</div>`;
    root.querySelector("#qaBody").innerHTML = html;
    root.querySelectorAll(".qa-group-head").forEach((btn) => {
      btn.onclick = () => {
        const g = btn.getAttribute("data-group");
        if (state.expanded.has(g)) state.expanded.delete(g);
        else state.expanded.add(g);
        paintReg();
      };
    });
    root.querySelectorAll("tr.click-row").forEach((tr) => {
      tr.onclick = () => {
        const t = state.list.find((x) => x.id === tr.getAttribute("data-id"));
        if (!t) return;
        openSide(`
          <div class="side-head"><h2>${esc(t.code)}</h2><button type="button" id="qaClose" class="icon-btn">×</button></div>
          <div class="side-body">
            <h3>${esc(t.title)}</h3>
            <p class="muted">${esc((t.hierarchy || []).join(" · "))}</p>
            <div class="detail-grid" style="margin-top:12px">
              <div><label>Category</label><p>${esc(t.category)}</p></div>
              <div><label>Status</label><p>${esc(t.status)}</p></div>
              <div><label>Applicability</label><p>${esc(t.applicability)}</p></div>
              <div><label>Notes for maintenance</label><p>${esc(t.notes)}</p></div>
            </div>
          </div>`);
      };
    });
  }

  /* ---------- Document control ---------- */
  function renderDocuments(meta, mainEl) {
    state = {
      mode: "documents",
      list: D.getList("documents"),
      search: "",
      expanded: new Set(),
    };
    state.list.forEach((x) => state.expanded.add(x.hierarchy[1] || x.type));
    mainEl.innerHTML = shell(meta);
    root = mainEl;
    bindNav();
    root.querySelector("#qaBack").onclick = closeSide;
    root.querySelector("#qaQ").oninput = () => {
      state.search = root.querySelector("#qaQ").value || "";
      paintDocs();
    };
    paintDocs();
    return true;
  }

  function paintDocs() {
    const q = state.search.toLowerCase();
    const rows = state.list.filter(
      (t) =>
        !q ||
        `${t.code} ${t.title} ${t.type} ${t.owner} ${t.ensures}`.toLowerCase().includes(q)
    );
    root.querySelector("#qaKpis").innerHTML = `
      <div class="kpi-chip"><span>Documents</span><strong>${rows.length}</strong></div>
      <div class="kpi-chip green"><span>Controlled</span><strong>${rows.filter((r) => r.status === "Controlled").length}</strong></div>
      <div class="kpi-chip yellow"><span>Types</span><strong>${new Set(rows.map((r) => r.type)).size}</strong></div>`;

    const groups = groupByHierarchy(rows, 1);
    let html = `<div class="qa-hier">`;
    Object.keys(groups).forEach((g) => {
      const open = state.expanded.has(g);
      // subgroup by hierarchy[2] if present
      const sub = {};
      groups[g].forEach((it) => {
        const sk = (it.hierarchy && it.hierarchy[2]) || it.type;
        if (!sub[sk]) sub[sk] = [];
        sub[sk].push(it);
      });
      html += `<div class="qa-group">
        <button type="button" class="qa-group-head" data-group="${esc(g)}">
          <span class="qa-chev">${open ? "▼" : "▶"}</span>
          <strong>${esc(g)}</strong>
          <span class="muted">${groups[g].length} document(s)</span>
        </button>
        <div class="qa-group-body ${open ? "" : "hidden"}">`;
      Object.keys(sub).forEach((sk) => {
        html += `<details class="qa-details" open>
          <summary>${esc(sk)} <span class="muted">(${sub[sk].length})</span></summary>
          <div class="table-wrap" style="margin:8px 0 12px"><table class="data-table">
            <thead><tr><th>Code</th><th>Title</th><th>Rev</th><th>Owner</th><th>Status</th></tr></thead>
            <tbody>
              ${sub[sk]
                .map(
                  (t) => `<tr class="click-row" data-id="${esc(t.id)}">
                  <td><b>${esc(t.code)}</b></td>
                  <td>${esc(t.title)}</td>
                  <td>${esc(t.revision)}</td>
                  <td>${esc(t.owner)}</td>
                  <td><span class="sem-pill ${t.status === "Controlled" ? "green" : "yellow"}">${esc(t.status)}</span></td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table></div>
        </details>`;
      });
      html += `</div></div>`;
    });
    html += `</div>`;
    root.querySelector("#qaBody").innerHTML = html;
    root.querySelectorAll(".qa-group-head").forEach((btn) => {
      btn.onclick = () => {
        const g = btn.getAttribute("data-group");
        if (state.expanded.has(g)) state.expanded.delete(g);
        else state.expanded.add(g);
        paintDocs();
      };
    });
    root.querySelectorAll("tr.click-row").forEach((tr) => {
      tr.onclick = () => {
        const t = state.list.find((x) => x.id === tr.getAttribute("data-id"));
        if (!t) return;
        openSide(`
          <div class="side-head"><h2>${esc(t.code)}</h2><button type="button" id="qaClose" class="icon-btn">×</button></div>
          <div class="side-body">
            <h3>${esc(t.title)}</h3>
            <p class="muted">${esc((t.hierarchy || []).join(" · "))}</p>
            <div class="detail-grid" style="margin-top:12px">
              <div><label>Type</label><p>${esc(t.type)}</p></div>
              <div><label>Revision</label><p>${esc(t.revision)}</p></div>
              <div><label>Owner</label><p>${esc(t.owner)}</p></div>
              <div><label>Status</label><p>${esc(t.status)}</p></div>
              <div><label>How it assures the work</label><p>${esc(t.ensures)}</p></div>
            </div>
          </div>`);
      };
    });
  }

  /* ---------- Indicators (audit results) ---------- */
  function renderIndicators(meta, mainEl) {
    state = {
      mode: "indicators",
      list: D.getList("indicators"),
      search: "",
      expanded: new Set(),
    };
    state.list.forEach((x) => state.expanded.add(x.hierarchy[1] || x.type));
    mainEl.innerHTML = shell(meta);
    root = mainEl;
    bindNav();
    root.querySelector("#qaBack").onclick = closeSide;
    root.querySelector("#qaQ").oninput = () => {
      state.search = root.querySelector("#qaQ").value || "";
      paintInd();
    };
    paintInd();
    return true;
  }

  function paintInd() {
    const q = state.search.toLowerCase();
    const rows = state.list.filter(
      (t) => !q || `${t.id} ${t.name} ${t.area} ${t.type} ${t.status}`.toLowerCase().includes(q)
    );
    const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.score, 0) / rows.length) : 0;
    const openF = rows.reduce((s, r) => s + r.findingsOpen, 0);
    const closedF = rows.reduce((s, r) => s + r.findingsClosed, 0);
    const avgProg = rows.length ? Math.round(rows.reduce((s, r) => s + r.progress, 0) / rows.length) : 0;
    root.querySelector("#qaKpis").innerHTML = `
      <div class="kpi-chip"><span>Audits</span><strong>${rows.length}</strong></div>
      <div class="kpi-chip ${scoreColor(avg, 90)}"><span>Avg score</span><strong>${avg}%</strong></div>
      <div class="kpi-chip yellow"><span>Findings open</span><strong>${openF}</strong></div>
      <div class="kpi-chip green"><span>Findings closed</span><strong>${closedF}</strong></div>
      <div class="kpi-chip"><span>Avg action progress</span><strong>${avgProg}%</strong></div>`;

    const groups = groupByHierarchy(rows, 1);
    let html = `<div class="qa-hier">`;
    Object.keys(groups).forEach((g) => {
      const open = state.expanded.has(g);
      html += `<div class="qa-group">
        <button type="button" class="qa-group-head" data-group="${esc(g)}">
          <span class="qa-chev">${open ? "▼" : "▶"}</span>
          <strong>${esc(g)}</strong>
          <span class="muted">${groups[g].length} audit(s)</span>
        </button>
        <div class="qa-group-body ${open ? "" : "hidden"}">
          <div class="lm-ts-list">
            ${groups[g]
              .map((t) => {
                const sc = scoreColor(t.score, t.target);
                return `<button type="button" class="lm-ts-card" data-id="${esc(t.id)}">
                  <div class="lm-ts-top"><b>${esc(t.id)}</b><span class="sem-pill ${sevColor(t.severity)}">${esc(t.severity)}</span></div>
                  <h3>${esc(t.name)}</h3>
                  <p class="muted">${esc(t.type)} · ${esc(t.area)} · ${esc(t.date)}</p>
                  <p><b>Score:</b> <span class="sem-pill ${sc}">${t.score}%</span> (target ${t.target}%) · <b>Status:</b> ${esc(t.status)}</p>
                  <p><b>Findings:</b> ${t.findingsOpen} open / ${t.findingsClosed} closed</p>
                  <div class="lm-prog"><i style="width:${t.progress}%"></i><span>Action progress ${t.progress}%</span></div>
                </button>`;
              })
              .join("")}
          </div>
        </div>
      </div>`;
    });
    html += `</div>`;
    root.querySelector("#qaBody").innerHTML = html;
    root.querySelectorAll(".qa-group-head").forEach((btn) => {
      btn.onclick = () => {
        const g = btn.getAttribute("data-group");
        if (state.expanded.has(g)) state.expanded.delete(g);
        else state.expanded.add(g);
        paintInd();
      };
    });
    root.querySelectorAll(".lm-ts-card").forEach((el) => {
      el.onclick = () => {
        const t = state.list.find((x) => x.id === el.getAttribute("data-id"));
        if (!t) return;
        const sc = scoreColor(t.score, t.target);
        openSide(`
          <div class="side-head"><h2>${esc(t.id)}</h2><button type="button" id="qaClose" class="icon-btn">×</button></div>
          <div class="side-body">
            <h3>${esc(t.name)}</h3>
            <p class="muted">${esc((t.hierarchy || []).join(" · "))}</p>
            <div class="detail-grid" style="margin-top:12px">
              <div><label>Type</label><p>${esc(t.type)}</p></div>
              <div><label>Area</label><p>${esc(t.area)}</p></div>
              <div><label>Date</label><p>${esc(t.date)}</p></div>
              <div><label>Status</label><p>${esc(t.status)}</p></div>
              <div><label>Score vs target</label><p><span class="sem-pill ${sc}">${t.score}%</span> / ${t.target}%</p></div>
              <div><label>Findings</label><p>${t.findingsOpen} open · ${t.findingsClosed} closed</p></div>
              <div><label>Action progress</label><p>${t.progress}%</p></div>
              <div><label>Severity</label><p>${esc(t.severity)}</p></div>
            </div>
            <div class="lm-prog" style="margin-top:14px"><i style="width:${t.progress}%"></i><span>Closure progress ${t.progress}%</span></div>
          </div>`);
      };
    });
  }

  /* ---------- Continuous improvement ---------- */
  function renderImprovement(meta, mainEl) {
    state = {
      mode: "improvement",
      list: D.getList("improvement"),
      search: "",
      expanded: new Set(),
    };
    state.list.forEach((x) => state.expanded.add(x.hierarchy[1] || "General"));
    mainEl.innerHTML = shell(meta);
    root = mainEl;
    bindNav();
    root.querySelector("#qaBack").onclick = closeSide;
    root.querySelector("#qaQ").oninput = () => {
      state.search = root.querySelector("#qaQ").value || "";
      paintCI();
    };
    paintCI();
    return true;
  }

  function paintCI() {
    const q = state.search.toLowerCase();
    const rows = state.list.filter(
      (t) =>
        !q ||
        `${t.id} ${t.title} ${t.area} ${t.owner} ${t.status} ${t.benefit}`.toLowerCase().includes(q)
    );
    root.querySelector("#qaKpis").innerHTML = `
      <div class="kpi-chip"><span>Improvements</span><strong>${rows.length}</strong></div>
      <div class="kpi-chip green"><span>Completed</span><strong>${rows.filter((r) => r.status === "Completed").length}</strong></div>
      <div class="kpi-chip yellow"><span>In progress</span><strong>${rows.filter((r) => r.status === "In progress").length}</strong></div>
      <div class="kpi-chip"><span>Planned</span><strong>${rows.filter((r) => r.status === "Planned").length}</strong></div>`;

    const groups = groupByHierarchy(rows, 1);
    let html = `<div class="qa-hier">`;
    Object.keys(groups).forEach((g) => {
      const open = state.expanded.has(g);
      html += `<div class="qa-group">
        <button type="button" class="qa-group-head" data-group="${esc(g)}">
          <span class="qa-chev">${open ? "▼" : "▶"}</span>
          <strong>${esc(g)}</strong>
          <span class="muted">${groups[g].length} item(s)</span>
        </button>
        <div class="qa-group-body ${open ? "" : "hidden"}">
          <div class="lm-ts-list">
            ${groups[g]
              .map((t) => {
                const col = sevColor(t.priority);
                return `<button type="button" class="lm-ts-card" data-id="${esc(t.id)}">
                  <div class="lm-ts-top"><b>${esc(t.id)}</b><span class="sem-pill ${col}">${esc(t.priority)}</span></div>
                  <h3>${esc(t.title)}</h3>
                  <p class="muted">${esc((t.hierarchy || []).join(" · "))}</p>
                  <p><b>Area:</b> ${esc(t.area)} · <b>Owner:</b> ${esc(t.owner)}</p>
                  <p><b>Status:</b> ${esc(t.status)}</p>
                  <div class="lm-prog"><i style="width:${t.progress}%"></i><span>${t.progress}%</span></div>
                </button>`;
              })
              .join("")}
          </div>
        </div>
      </div>`;
    });
    html += `</div>`;
    root.querySelector("#qaBody").innerHTML = html;
    root.querySelectorAll(".qa-group-head").forEach((btn) => {
      btn.onclick = () => {
        const g = btn.getAttribute("data-group");
        if (state.expanded.has(g)) state.expanded.delete(g);
        else state.expanded.add(g);
        paintCI();
      };
    });
    root.querySelectorAll(".lm-ts-card").forEach((el) => {
      el.onclick = () => {
        const t = state.list.find((x) => x.id === el.getAttribute("data-id"));
        if (!t) return;
        openSide(`
          <div class="side-head"><h2>${esc(t.id)}</h2><button type="button" id="qaClose" class="icon-btn">×</button></div>
          <div class="side-body">
            <h3>${esc(t.title)}</h3>
            <p class="muted">${esc((t.hierarchy || []).join(" · "))}</p>
            <div class="detail-grid" style="margin-top:12px">
              <div><label>Area</label><p>${esc(t.area)}</p></div>
              <div><label>Owner</label><p>${esc(t.owner)}</p></div>
              <div><label>Status</label><p>${esc(t.status)}</p></div>
              <div><label>Priority</label><p>${esc(t.priority)}</p></div>
              <div><label>Benefit</label><p>${esc(t.benefit)}</p></div>
              <div><label>Progress</label><p>${t.progress}%</p></div>
            </div>
            <div class="lm-prog" style="margin-top:14px"><i style="width:${t.progress}%"></i><span>${t.progress}%</span></div>
          </div>`);
      };
    });
  }

  window.DOMINIUS_QA = {
    render,
    renderModuleHome,
    destroy,
  };
})();
