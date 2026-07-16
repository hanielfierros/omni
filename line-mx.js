/**
 * DOMINIUS — Line Maintenance UI (m05)
 * Hierarchical live timelines · checklists · tables · AOG contacts
 * English only · America/New_York now line
 */
(function () {
  "use strict";

  const ROW_H = 48;
  const LABEL_W = 260;
  const TZ = "America/New_York";
  const LS_TS = "dominius-line-mx-ts-v1";
  const LS_CR = "dominius-line-mx-cr-v1";

  let root, state, tickTimer;
  let D = null;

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
  function nowMs() {
    return Date.now();
  }
  function etParts(ms) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: TZ,
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).formatToParts(new Date(ms));
    const g = {};
    parts.forEach((p) => {
      if (p.type !== "literal") g[p.type] = p.value;
    });
    return g;
  }
  function fmtTime(ms) {
    const p = etParts(ms);
    return `${p.hour}:${p.minute}:${p.second} ${p.dayPeriod} ET`;
  }
  function fmtHM(ms) {
    const p = etParts(ms);
    return `${p.hour}:${p.minute} ${p.dayPeriod}`;
  }
  function fmtHourCompact(ms) {
    const p = etParts(ms);
    const h = p.hour;
    const ap = (p.dayPeriod || "").toLowerCase().startsWith("p") ? "p" : "a";
    if (p.minute && p.minute !== "00") return `${h}:${p.minute}${ap}`;
    return `${h}${ap}`;
  }
  function fmtDayLabel(ms) {
    const p = etParts(ms);
    return `${p.weekday} ${p.month} ${p.day}`;
  }
  function dayKeyET(ms) {
    const p = etParts(ms);
    return `${p.year}-${p.month}-${p.day}`;
  }
  function durMin(a, b) {
    return Math.max(1, Math.round((b - a) / 60000));
  }

  /** Line Mx colors: past gray · incomplete red · now green · future yellow */
  function barColor(bar, now) {
    if (bar.manualStatus === "delayed") return "red";
    if (bar.manualStatus === "cancelled") return "gray";
    const s = bar.actualStart != null ? bar.actualStart : bar.plannedStart;
    const e = bar.actualEnd != null ? bar.actualEnd : bar.plannedEnd;
    if (now >= s && now <= e) return "green";
    if (now < s) return "yellow";
    if (bar.manualStatus === "completed" || bar.closed) return "gray";
    return "red";
  }
  function barStatus(bar, now) {
    if (bar.manualStatus === "cancelled") return "Cancelled";
    const c = barColor(bar, now);
    if (c === "green") return "In progress";
    if (c === "yellow") return "Scheduled";
    if (c === "red") return "Overdue / open";
    return "Completed";
  }
  function liveProgress(bar, now) {
    if (bar.manualStatus === "completed" || (bar.closed && bar.manualStatus !== "delayed")) return 100;
    if (bar.manualStatus === "cancelled") return bar.progress || 0;
    const s = bar.actualStart != null ? bar.actualStart : bar.plannedStart;
    const e = bar.plannedEnd;
    if (now <= s) return 0;
    if (now >= e) return bar.closed ? 100 : 99;
    return Math.min(99, Math.round(((now - s) / (e - s)) * 100));
  }

  function loadTsState() {
    try {
      return JSON.parse(localStorage.getItem(LS_TS) || "{}");
    } catch (_) {
      return {};
    }
  }
  function saveTsState(map) {
    localStorage.setItem(LS_TS, JSON.stringify(map));
  }
  function loadCr() {
    try {
      const x = JSON.parse(localStorage.getItem(LS_CR) || "null");
      if (Array.isArray(x)) return x;
    } catch (_) {}
    return (D.REPLACEMENTS || []).map((r) => ({ ...r }));
  }
  function saveCr(list) {
    localStorage.setItem(LS_CR, JSON.stringify(list));
  }

  function applyTsChecklist(list) {
    const saved = loadTsState();
    return list.map((item) => {
      const s = saved[item.id];
      if (!s) return { ...item, checklist: item.checklist.map((c) => ({ ...c })) };
      return {
        ...item,
        checklist: item.checklist.map((c) => ({
          ...c,
          done: !!(s[c.id] ?? c.done),
        })),
      };
    });
  }

  /* ---------- Module home ---------- */
  function renderModuleHome(mainEl) {
    destroy();
    D = window.DOMINIUS_LINE_MX_DATA;
    if (!D) return false;
    mainEl.classList.add("mgmt-main", "lm-main");
    const cards = Object.keys(D.SUBMODULE_META).map((id) => {
      const m = D.SUBMODULE_META[id];
      return { id, ...m };
    });
    mainEl.innerHTML = `
      <div class="main-inner">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#66BB6A">${ico("line")}</span>
            <div>
              <h1 class="page-title">Line Maintenance</h1>
              <p class="page-subtitle">Line checks, defect handling, troubleshooting, unplanned replacements, and OEM AOG contacts — MRF chapters 01–30</p>
            </div>
          </div>
        </div>
        <div class="module-grid">
          ${cards
            .map(
              (c) => `<button type="button" class="module-card" data-go="${c.id}">
              <span class="num" style="background:${c.color}"><span class="num-ico">${ico(c.icon)}</span></span>
              <h3>${esc(c.title)}</h3><p>${esc(c.subtitle)}</p>
              <div class="foot"><span>${c.mode === "construction" ? "Soon" : "Open"}</span><span class="foot-go">${ico("arrowRight")}</span></div>
            </button>`
            )
            .join("")}
        </div>
      </div>`;
    mainEl.querySelectorAll("[data-go]").forEach((b) => {
      b.onclick = () => window.DOMINIUS?.openSubmodule("m05", b.getAttribute("data-go"));
    });
    return true;
  }

  function render(subId, mainEl) {
    D = window.DOMINIUS_LINE_MX_DATA;
    if (!D || !D.SUBMODULE_META[subId]) return false;
    destroy();
    const meta = D.SUBMODULE_META[subId];
    mainEl.classList.remove("fw-main", "insp-main", "rp-main", "pe-main", "prod-main");
    mainEl.classList.add("mgmt-main", "lm-main");
    if (meta.mode === "timeline") return renderTimeline(subId, meta, mainEl);
    if (meta.mode === "checklist") return renderTroubleshooting(meta, mainEl);
    if (meta.mode === "table") return renderReplacements(meta, mainEl);
    if (meta.mode === "contacts") return renderAog(meta, mainEl);
    return renderConstruction(meta, mainEl);
  }

  function destroy() {
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = null;
    root = null;
    state = null;
  }

  /* ---------- Under construction ---------- */
  function renderConstruction(meta, mainEl) {
    mainEl.innerHTML = `
      <div class="main-inner lm-root">
        <div class="breadcrumb">
          <button type="button" data-nav="home">${ico("home")} Dashboard</button>
          <span class="sep">/</span>
          <button type="button" data-nav="mod">${ico("line")} Line Mx</button>
          <span class="sep">/</span>
          <span>${esc(meta.title)}</span>
        </div>
        <div class="lm-construction">
          <span class="page-hero-icon" style="background:${meta.color}">${ico(meta.icon)}</span>
          <h1>${esc(meta.title)}</h1>
          <p class="lm-uc-badge">Under construction</p>
          <p class="page-subtitle">This submodule is reserved for a future release. Line Maintenance timelines and troubleshooting are available from the module home.</p>
          <button type="button" class="btn btn-primary" data-nav="mod">Back to Line Mx</button>
        </div>
      </div>`;
    root = mainEl;
    bindNav();
    return true;
  }

  function bindNav() {
    root?.querySelectorAll("[data-nav]").forEach((b) => {
      b.onclick = () => {
        const n = b.getAttribute("data-nav");
        if (n === "home") window.DOMINIUS?.navigateHome?.();
        if (n === "mod") window.DOMINIUS?.openModule?.("m05");
      };
    });
  }

  /* ---------- AOG contacts ---------- */
  function renderAog(meta, mainEl) {
    const list = D.AOG_CONTACTS || [];
    mainEl.innerHTML = `
      <div class="main-inner lm-root">
        <div class="breadcrumb">
          <button type="button" data-nav="home">${ico("home")} Dashboard</button>
          <span class="sep">/</span>
          <button type="button" data-nav="mod">${ico("line")} Line Mx</button>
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
          <div class="search-mini">${ico("search")}<input id="lmAogQ" type="search" placeholder="Search OEM, system, phone…" /></div>
        </div>
        <div class="rp-kpis" id="lmKpis">
          <div class="kpi-chip"><span>Contacts</span><strong>${list.length}</strong></div>
          <div class="kpi-chip green"><span>24/7 desks</span><strong>${list.filter((c) => /24/.test(c.hours)).length}</strong></div>
        </div>
        <div class="lm-contact-grid" id="lmAogGrid"></div>
        <div class="side-panel hidden" id="lmSide"></div>
        <div class="side-backdrop hidden" id="lmBack"></div>
      </div>`;
    root = mainEl;
    state = { filter: "" };
    bindNav();
    const paint = () => {
      const q = (root.querySelector("#lmAogQ")?.value || "").toLowerCase();
      const rows = list.filter(
        (c) =>
          !q ||
          `${c.company} ${c.role} ${c.systems} ${c.phone} ${c.email} ${c.notes}`.toLowerCase().includes(q)
      );
      root.querySelector("#lmAogGrid").innerHTML = rows
        .map(
          (c) => `<button type="button" class="lm-contact-card" data-id="${esc(c.id)}">
          <div class="lm-cc-head"><strong>${esc(c.company)}</strong><span class="pill">${esc(c.region)}</span></div>
          <p class="muted">${esc(c.role)}</p>
          <p><b>Systems:</b> ${esc(c.systems)}</p>
          <p><b>Phone:</b> ${esc(c.phone)}</p>
          <p><b>Hours:</b> ${esc(c.hours)}</p>
        </button>`
        )
        .join("");
      root.querySelectorAll(".lm-contact-card").forEach((el) => {
        el.onclick = () => {
          const c = list.find((x) => x.id === el.getAttribute("data-id"));
          if (!c) return;
          openSide(`
            <div class="side-head"><h2>${esc(c.company)}</h2><button type="button" id="lmClose" class="icon-btn">×</button></div>
            <div class="side-body">
              <p class="muted">${esc(c.role)} · ${esc(c.region)}</p>
              <div class="detail-grid">
                <div><label>Systems covered</label><p>${esc(c.systems)}</p></div>
                <div><label>Phone</label><p>${esc(c.phone)}</p></div>
                <div><label>Email</label><p>${esc(c.email)}</p></div>
                <div><label>Hours</label><p>${esc(c.hours)}</p></div>
                <div><label>Notes</label><p>${esc(c.notes)}</p></div>
              </div>
              <p class="muted" style="margin-top:12px">Use for line-down / AOG-style escalation after on-site troubleshooting.</p>
            </div>`);
        };
      });
    };
    root.querySelector("#lmAogQ").oninput = paint;
    root.querySelector("#lmBack").onclick = closeSide;
    paint();
    return true;
  }

  /* ---------- Component replacement table ---------- */
  function renderReplacements(meta, mainEl) {
    state = { list: loadCr(), filter: { search: "", status: "all" }, selected: null };
    mainEl.innerHTML = `
      <div class="main-inner lm-root">
        <div class="breadcrumb">
          <button type="button" data-nav="home">${ico("home")} Dashboard</button>
          <span class="sep">/</span>
          <button type="button" data-nav="mod">${ico("line")} Line Mx</button>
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
        </div>
        <div class="rp-kpis" id="lmKpis"></div>
        <div class="pe-filters">
          <div class="search-mini">${ico("search")}<input id="lmCrQ" placeholder="Search part, asset, WO…" /></div>
          <select id="lmCrSt"><option value="all">All statuses</option><option>Open</option><option>In Progress</option><option>Completed</option></select>
        </div>
        <div class="table-wrap"><table class="data-table" id="lmCrTable"><thead>
          <tr><th>ID</th><th>Date</th><th>Asset</th><th>Chapter</th><th>System</th><th>Part</th><th>Reason</th><th>Tech</th><th>WO</th><th>Status</th></tr>
        </thead><tbody></tbody></table></div>
        <div class="side-panel hidden" id="lmSide"></div>
        <div class="side-backdrop hidden" id="lmBack"></div>
      </div>`;
    root = mainEl;
    bindNav();
    root.querySelector("#lmBack").onclick = closeSide;
    const paint = () => {
      const q = (root.querySelector("#lmCrQ")?.value || "").toLowerCase();
      const st = root.querySelector("#lmCrSt")?.value || "all";
      const rows = state.list.filter((r) => {
        if (st !== "all" && r.status !== st) return false;
        if (q && !`${r.id} ${r.asset} ${r.part} ${r.reason} ${r.wo} ${r.chapter}`.toLowerCase().includes(q)) return false;
        return true;
      });
      const open = state.list.filter((r) => r.status !== "Completed").length;
      root.querySelector("#lmKpis").innerHTML = `
        <div class="kpi-chip"><span>Records</span><strong>${state.list.length}</strong></div>
        <div class="kpi-chip yellow"><span>Open / WIP</span><strong>${open}</strong></div>
        <div class="kpi-chip green"><span>Completed</span><strong>${state.list.length - open}</strong></div>`;
      const tb = root.querySelector("#lmCrTable tbody");
      tb.innerHTML = rows
        .map((r) => {
          const col = r.status === "Completed" ? "green" : r.status === "Open" ? "red" : "yellow";
          return `<tr data-id="${esc(r.id)}" class="click-row">
            <td><b>${esc(r.id)}</b></td><td>${esc(r.date)}</td><td>${esc(r.asset)}</td><td>${esc(r.chapter)}</td>
            <td>${esc(r.system)}</td><td>${esc(r.part)}</td><td>${esc(r.reason)}</td><td>${esc(r.tech)}</td>
            <td>${esc(r.wo)}</td><td><span class="sem-pill ${col}">${esc(r.status)}</span></td>
          </tr>`;
        })
        .join("");
      tb.querySelectorAll("tr").forEach((tr) => {
        tr.onclick = () => {
          const r = state.list.find((x) => x.id === tr.getAttribute("data-id"));
          if (!r) return;
          openSide(`
            <div class="side-head"><h2>${esc(r.id)}</h2><button type="button" id="lmClose" class="icon-btn">×</button></div>
            <div class="side-body">
              <p class="muted">Unplanned replacement — not PM program</p>
              <div class="detail-grid">
                <div><label>Asset</label><p>${esc(r.asset)}</p></div>
                <div><label>Chapter</label><p>${esc(r.chapter)}</p></div>
                <div><label>System</label><p>${esc(r.system)}</p></div>
                <div><label>Part</label><p>${esc(r.part)}</p></div>
                <div><label>Reason</label><p>${esc(r.reason)}</p></div>
                <div><label>Technician</label><p>${esc(r.tech)}</p></div>
                <div><label>Work order</label><p>${esc(r.wo)}</p></div>
                <div><label>Date</label><p>${esc(r.date)}</p></div>
                <div><label>Status</label><p>${esc(r.status)}</p></div>
              </div>
              <div class="side-actions" style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn" data-st="Open">Mark Open</button>
                <button type="button" class="btn" data-st="In Progress">In Progress</button>
                <button type="button" class="btn btn-primary" data-st="Completed">Completed</button>
              </div>
            </div>`);
          root.querySelectorAll("[data-st]").forEach((btn) => {
            btn.onclick = () => {
              r.status = btn.getAttribute("data-st");
              saveCr(state.list);
              closeSide();
              paint();
              window.DOMINIUS?.toast?.("Replacement status updated", "ok");
            };
          });
        };
      });
    };
    root.querySelector("#lmCrQ").oninput = paint;
    root.querySelector("#lmCrSt").onchange = paint;
    paint();
    return true;
  }

  /* ---------- Troubleshooting checklists ---------- */
  function renderTroubleshooting(meta, mainEl) {
    state = { list: applyTsChecklist(D.TROUBLESHOOTING), search: "", selected: null };
    mainEl.innerHTML = `
      <div class="main-inner lm-root">
        <div class="breadcrumb">
          <button type="button" data-nav="home">${ico("home")} Dashboard</button>
          <span class="sep">/</span>
          <button type="button" data-nav="mod">${ico("line")} Line Mx</button>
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
          <div class="search-mini">${ico("search")}<input id="lmTsQ" placeholder="Search failure, system…" /></div>
        </div>
        <div class="rp-kpis" id="lmKpis"></div>
        <div class="lm-ts-list" id="lmTsList"></div>
        <div class="side-panel hidden" id="lmSide"></div>
        <div class="side-backdrop hidden" id="lmBack"></div>
      </div>`;
    root = mainEl;
    bindNav();
    root.querySelector("#lmBack").onclick = closeSide;
    const paint = () => {
      const q = (root.querySelector("#lmTsQ")?.value || "").toLowerCase();
      const rows = state.list.filter(
        (t) => !q || `${t.id} ${t.title} ${t.systemFamily} ${t.criticalAssets} ${t.focus}`.toLowerCase().includes(q)
      );
      const doneAll = state.list.filter((t) => t.checklist.every((c) => c.done)).length;
      root.querySelector("#lmKpis").innerHTML = `
        <div class="kpi-chip"><span>Failure modes</span><strong>${state.list.length}</strong></div>
        <div class="kpi-chip green"><span>Checklists complete</span><strong>${doneAll}</strong></div>
        <div class="kpi-chip red"><span>Critical severity</span><strong>${state.list.filter((t) => t.severity === "Critical").length}</strong></div>`;
      root.querySelector("#lmTsList").innerHTML = rows
        .map((t) => {
          const done = t.checklist.filter((c) => c.done).length;
          const pct = Math.round((done / t.checklist.length) * 100);
          const col = t.severity === "Critical" ? "red" : t.severity === "High" ? "yellow" : "green";
          return `<button type="button" class="lm-ts-card" data-id="${esc(t.id)}">
            <div class="lm-ts-top"><b>${esc(t.id)}</b><span class="sem-pill ${col}">${esc(t.severity)}</span></div>
            <h3>${esc(t.title)}</h3>
            <p class="muted">${esc(t.systemFamily)}</p>
            <p><b>Assets:</b> ${esc(t.criticalAssets)}</p>
            <div class="lm-prog"><i style="width:${pct}%"></i><span>${done}/${t.checklist.length} steps · ${pct}%</span></div>
          </button>`;
        })
        .join("");
      root.querySelectorAll(".lm-ts-card").forEach((el) => {
        el.onclick = () => openTs(el.getAttribute("data-id"));
      });
    };
    function openTs(id) {
      const t = state.list.find((x) => x.id === id);
      if (!t) return;
      state.selected = id;
      const done = t.checklist.filter((c) => c.done).length;
      openSide(`
        <div class="side-head"><h2>${esc(t.id)} · ${esc(t.title)}</h2><button type="button" id="lmClose" class="icon-btn">×</button></div>
        <div class="side-body">
          <p class="muted">${esc(t.systemFamily)} · ${esc(t.severity)}</p>
          <div class="detail-grid">
            <div><label>Critical assets</label><p>${esc(t.criticalAssets)}</p></div>
            <div><label>Focus</label><p>${esc(t.focus)}</p></div>
            <div><label>Progress</label><p>${done}/${t.checklist.length} steps</p></div>
          </div>
          <h3 style="margin:14px 0 8px">Solution checklist</h3>
          <ul class="lm-check-list" id="lmCheckList">
            ${t.checklist
              .map(
                (c) => `<li>
              <label class="lm-check">
                <input type="checkbox" data-cid="${esc(c.id)}" ${c.done ? "checked" : ""}/>
                <span>${esc(c.text)}</span>
              </label>
            </li>`
              )
              .join("")}
          </ul>
          <div class="side-actions" style="margin-top:12px;display:flex;gap:8px">
            <button type="button" class="btn" id="lmResetTs">Reset checklist</button>
            <button type="button" class="btn btn-primary" id="lmAllTs">Mark all done</button>
          </div>
        </div>`);
      root.querySelectorAll("#lmCheckList input").forEach((inp) => {
        inp.onchange = () => {
          const c = t.checklist.find((x) => x.id === inp.getAttribute("data-cid"));
          if (c) c.done = inp.checked;
          persistTs();
          paint();
          openTs(id);
        };
      });
      root.querySelector("#lmResetTs").onclick = () => {
        t.checklist.forEach((c) => (c.done = false));
        persistTs();
        paint();
        openTs(id);
      };
      root.querySelector("#lmAllTs").onclick = () => {
        t.checklist.forEach((c) => (c.done = true));
        persistTs();
        paint();
        openTs(id);
        window.DOMINIUS?.toast?.("Checklist completed", "ok");
      };
    }
    function persistTs() {
      const map = loadTsState();
      state.list.forEach((t) => {
        map[t.id] = {};
        t.checklist.forEach((c) => {
          map[t.id][c.id] = c.done;
        });
      });
      saveTsState(map);
    }
    root.querySelector("#lmTsQ").oninput = paint;
    paint();
    return true;
  }

  /* ---------- Side panel helpers ---------- */
  function openSide(html) {
    const side = root.querySelector("#lmSide");
    const back = root.querySelector("#lmBack");
    if (!side) return;
    side.classList.remove("hidden");
    back?.classList.remove("hidden");
    side.innerHTML = html;
    root.querySelector("#lmClose")?.addEventListener("click", closeSide);
  }
  function closeSide() {
    root?.querySelector("#lmSide")?.classList.add("hidden");
    root?.querySelector("#lmBack")?.classList.add("hidden");
  }

  /* ---------- Hierarchical timeline ---------- */
  function renderTimeline(subId, meta, mainEl) {
    const now = nowMs();
    const tasks = D.buildTimelineTasks(meta.key, now);
    const chapters = D.chaptersForType(meta.key, tasks);
    state = {
      subId,
      meta,
      now,
      scaleIdx: 3,
      pxPerMin: D.SCALES[3].pxPerMin,
      centerTime: now,
      autoScroll: true,
      tasks,
      chapters,
      expandedCh: new Set(),
      expandedEq: new Set(),
      filter: { search: "", line: "all", status: "all" },
      dragging: false,
      dragX: 0,
      dragCenter: 0,
      selectedId: null,
    };

    mainEl.innerHTML = `
      <div class="fw-root lm-root" id="lmRoot">
        <div class="fw-toolbar">
          <div class="fw-title">
            <span class="page-hero-icon" style="background:${meta.color}">${ico(meta.icon)}</span>
            <div>
              <h1>${esc(meta.title)}</h1>
              <p>${esc(meta.subtitle)} · Chapters from technical assets manual</p>
            </div>
          </div>
          <div class="fw-tools">
            <label class="fw-auto"><input type="checkbox" id="lmAuto" checked /> Auto-center</label>
            <div class="fw-zoom">
              <button type="button" id="lmZoomOut" title="Zoom out">−</button>
              <select id="lmScale"></select>
              <button type="button" id="lmZoomIn" title="Zoom in">+</button>
            </div>
            <button type="button" class="btn" id="lmNow">Snap to Now</button>
            <div class="search-mini fw-search">${ico("search")}<input id="lmSearch" type="search" placeholder="Search chapter, asset, WO…" /></div>
            <select id="lmLine"><option value="all">All lines</option></select>
            <select id="lmStatus">
              <option value="all">All statuses</option>
              <option value="in progress">In progress</option>
              <option value="scheduled">Scheduled</option>
              <option value="overdue / open">Overdue / open</option>
              <option value="completed">Completed</option>
            </select>
            <button type="button" class="btn" id="lmExpandAll" title="Expand all">Expand</button>
            <button type="button" class="btn" id="lmCollapseAll" title="Collapse all">Collapse</button>
          </div>
        </div>
        <div class="fw-alerts" id="lmAlerts"></div>
        <div class="fw-board" id="lmBoard">
          <div class="fw-scale-sticky">
            <div class="fw-corner">Chapter / Equipment / System</div>
            <div class="fw-scale" id="lmScaleRow"></div>
          </div>
          <div class="fw-scroll" id="lmScroll">
            <div class="fw-labels" id="lmLabels"></div>
            <div class="fw-canvas-wrap" id="lmCanvasWrap">
              <div class="fw-rows" id="lmRows"></div>
              <div class="fw-now-line" id="lmNowLine">
                <div class="fw-now-badge">
                  <span>Now · New York (ET)</span>
                  <strong id="lmNowText">--:--:-- ET</strong>
                  <em id="lmNowDay"></em>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="fw-legend-bar">
          <span><i class="fw-swatch gray"></i> Past completed</span>
          <span><i class="fw-swatch green"></i> Touching now</span>
          <span><i class="fw-swatch yellow"></i> Future</span>
          <span><i class="fw-swatch red"></i> Past incomplete</span>
          <span class="muted">Click chapter → equipment → system · Click bar for detail · Drag to pan · Ctrl+wheel zoom</span>
        </div>
      </div>
      <div class="side-panel hidden" id="lmSide"></div>
      <div class="side-backdrop hidden" id="lmBack"></div>
      <div class="fw-tip hidden" id="lmTip"></div>
    `;
    root = mainEl;
    fillTimelineFilters();
    bindTimeline();
    paintTimeline();
    tickTimer = setInterval(onTick, 1000);
    return true;
  }

  function fillTimelineFilters() {
    const sf = root.querySelector("#lmScale");
    D.SCALES.forEach((s, i) => {
      const o = document.createElement("option");
      o.value = i;
      o.textContent = s.label;
      if (i === state.scaleIdx) o.selected = true;
      sf.appendChild(o);
    });
    const lines = [...new Set(state.chapters.map((c) => c.line))];
    const lf = root.querySelector("#lmLine");
    lines.forEach((l) => {
      const o = document.createElement("option");
      o.value = l;
      o.textContent = l;
      lf.appendChild(o);
    });
  }

  function bindTimeline() {
    root.querySelector("#lmZoomIn").onclick = () => zoom(1);
    root.querySelector("#lmZoomOut").onclick = () => zoom(-1);
    root.querySelector("#lmScale").onchange = (e) => {
      state.scaleIdx = +e.target.value;
      state.pxPerMin = D.SCALES[state.scaleIdx].pxPerMin;
      paintTimeline();
    };
    root.querySelector("#lmNow").onclick = () => {
      state.centerTime = state.now;
      state.autoScroll = true;
      root.querySelector("#lmAuto").checked = true;
      paintTimeline();
    };
    root.querySelector("#lmAuto").onchange = (e) => {
      state.autoScroll = e.target.checked;
      if (state.autoScroll) state.centerTime = state.now;
      paintTimeline();
    };
    root.querySelector("#lmSearch").oninput = (e) => {
      state.filter.search = e.target.value;
      paintTimeline();
    };
    root.querySelector("#lmLine").onchange = (e) => {
      state.filter.line = e.target.value;
      paintTimeline();
    };
    root.querySelector("#lmStatus").onchange = (e) => {
      state.filter.status = e.target.value;
      paintTimeline();
    };
    root.querySelector("#lmExpandAll").onclick = () => {
      state.chapters.forEach((c) => {
        state.expandedCh.add(c.id);
        c.equipment.forEach((eq) => state.expandedEq.add(eq.id));
      });
      paintTimeline();
    };
    root.querySelector("#lmCollapseAll").onclick = () => {
      state.expandedCh.clear();
      state.expandedEq.clear();
      paintTimeline();
    };
    root.querySelector("#lmBack").onclick = closeSide;

    const wrap = root.querySelector("#lmCanvasWrap");
    wrap.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          zoom(e.deltaY < 0 ? 1 : -1);
        }
      },
      { passive: false }
    );
    wrap.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || e.target.closest(".fw-bar") || e.target.closest(".lm-tree-btn")) return;
      state.dragging = true;
      state.dragX = e.clientX;
      state.dragCenter = state.centerTime;
      state.autoScroll = false;
      root.querySelector("#lmAuto").checked = false;
      wrap.classList.add("dragging");
    });
    window.addEventListener("mousemove", onPanMove);
    window.addEventListener("mouseup", () => {
      state.dragging = false;
      wrap.classList.remove("dragging");
    });
  }

  function onPanMove(e) {
    if (!state || !state.dragging) return;
    const wrap = root && root.querySelector("#lmCanvasWrap");
    if (!wrap) return;
    const dx = e.clientX - state.dragX;
    state.centerTime = state.dragCenter - (dx / state.pxPerMin) * 60000;
    paintTimeline();
  }

  function zoom(dir) {
    state.scaleIdx = Math.max(0, Math.min(D.SCALES.length - 1, state.scaleIdx - dir));
    state.pxPerMin = D.SCALES[state.scaleIdx].pxPerMin;
    const sel = root.querySelector("#lmScale");
    if (sel) sel.value = state.scaleIdx;
    paintTimeline();
  }

  function onTick() {
    if (!root || !state || !state.tasks) return;
    state.now = nowMs();
    if (state.autoScroll) state.centerTime = state.now;
    state.tasks.forEach((b) => {
      b.progress = liveProgress(b, state.now);
    });
    paintTimeline(true);
  }

  function timeToX(t, viewW) {
    return viewW / 2 + ((t - state.centerTime) / 60000) * state.pxPerMin;
  }

  function pickStep(ppm) {
    if (ppm >= 3) return 5;
    if (ppm >= 1.2) return 15;
    if (ppm >= 0.7) return 30;
    if (ppm >= 0.4) return 60;
    if (ppm >= 0.15) return 180;
    if (ppm >= 0.05) return 360;
    if (ppm >= 0.012) return 1440;
    return 10080;
  }

  function buildScaleHtml(viewW) {
    const spanMin = viewW / state.pxPerMin;
    const startT = state.centerTime - (spanMin / 2) * 60000;
    const endT = state.centerTime + (spanMin / 2) * 60000;
    const stepMin = pickStep(state.pxPerMin);

    const dayBands = [];
    let cursor = startT;
    while (cursor < endT) {
      const key = dayKeyET(cursor);
      let dayEnd = cursor;
      while (dayEnd < endT && dayKeyET(dayEnd) === key) dayEnd += 30 * 60000;
      dayEnd = Math.min(dayEnd, endT);
      const x1 = timeToX(cursor, viewW);
      const x2 = timeToX(dayEnd, viewW);
      const last = dayBands[dayBands.length - 1];
      if (last && last.key === key) last.w = x1 + Math.max(0, x2 - x1) - last.x1;
      else dayBands.push({ key, label: fmtDayLabel(cursor), x1, w: Math.max(0, x2 - x1) });
      cursor = dayEnd;
    }
    const dayHtml = dayBands
      .map((d) =>
        d.w < 36 ? "" : `<span class="fw-day-band" style="left:${d.x1}px;width:${d.w}px"><span>${esc(d.label)}</span></span>`
      )
      .join("");

    let hourHtml = "";
    let t = Math.floor(startT / (stepMin * 60000)) * stepMin * 60000;
    while (t <= endT) {
      const x = timeToX(t, viewW);
      const p = etParts(t);
      const isMidnight = p.hour === "12" && p.dayPeriod?.toLowerCase().startsWith("a") && p.minute === "00";
      const isNoon = p.hour === "12" && p.dayPeriod?.toLowerCase().startsWith("p") && p.minute === "00";
      const major = isMidnight || isNoon || stepMin >= 60;
      const label = stepMin >= 360 ? fmtDayLabel(t) : fmtHourCompact(t);
      hourHtml += `<span class="fw-tick ${major ? "major" : ""}" style="left:${x}px">
        <span class="fw-tick-line"></span>
        <span class="fw-tick-lbl">${esc(label)}</span>
      </span>`;
      t += stepMin * 60000;
    }
    return `<div class="fw-scale-days">${dayHtml}</div><div class="fw-scale-hours">${hourHtml}</div>`;
  }

  function tasksFor(predicate) {
    return state.tasks.filter(predicate);
  }

  function taskMatchesFilter(t) {
    const f = state.filter;
    if (f.line !== "all" && t.line !== f.line) return false;
    if (f.status !== "all") {
      if (barStatus(t, state.now).toLowerCase() !== f.status) return false;
    }
    const q = (f.search || "").toLowerCase();
    if (q) {
      const blob = `${t.name} ${t.chapterName} ${t.equipmentName} ${t.equipmentTag} ${t.systemType} ${t.wo} ${t.code}`.toLowerCase();
      if (!blob.includes(q)) return false;
    }
    return true;
  }

  /** Flatten hierarchy: chapter → equipment → system (expandable) */
  function visibleRows() {
    const rows = [];
    const fTasks = state.tasks.filter(taskMatchesFilter);
    const chIds = new Set(fTasks.map((t) => t.chapterId));

    state.chapters.forEach((ch) => {
      if (!chIds.has(ch.id)) return;
      if (state.filter.line !== "all" && ch.line !== state.filter.line) return;

      const chTasks = fTasks.filter((t) => t.chapterId === ch.id);
      rows.push({
        key: ch.id,
        level: 0,
        kind: "chapter",
        id: ch.id,
        label: `${ch.code} ${ch.name}`,
        sub: ch.line,
        expandable: true,
        expanded: state.expandedCh.has(ch.id),
        tasks: chTasks,
      });

      if (!state.expandedCh.has(ch.id)) return;

      ch.equipment.forEach((eq) => {
        const eqTasks = chTasks.filter((t) => t.equipmentId === eq.id);
        if (!eqTasks.length) return;
        rows.push({
          key: eq.id,
          level: 1,
          kind: "equipment",
          id: eq.id,
          parentCh: ch.id,
          label: eq.tag,
          sub: eq.name,
          expandable: true,
          expanded: state.expandedEq.has(eq.id),
          tasks: eqTasks,
        });
        if (!state.expandedEq.has(eq.id)) return;
        eq.systems.forEach((sys) => {
          const sysTasks = eqTasks.filter((t) => t.systemId === sys.id);
          if (!sysTasks.length) return;
          rows.push({
            key: sys.id,
            level: 2,
            kind: "system",
            id: sys.id,
            label: sys.type,
            sub: sys.tag,
            expandable: false,
            expanded: false,
            tasks: sysTasks,
          });
        });
      });
    });
    return rows;
  }

  /** At chapter/equipment level show rollup bars; at system show individual */
  function barsForRow(row) {
    if (row.kind === "system") return row.tasks;
    // rollup: show tasks but if many, still show all (medium density OK)
    // when collapsed chapter, show all chapter tasks as bars
    if (row.kind === "chapter" && !row.expanded) return row.tasks;
    if (row.kind === "equipment" && !row.expanded) return row.tasks;
    // when expanded, parent rows show no bars (children hold them) to reduce clutter
    return [];
  }

  function paintTimeline() {
    if (!root || !state) return;
    state.now = nowMs();
    const rows = visibleRows();
    const wrap = root.querySelector("#lmCanvasWrap");
    const labels = root.querySelector("#lmLabels");
    const rowsEl = root.querySelector("#lmRows");
    const scaleRow = root.querySelector("#lmScaleRow");
    if (!wrap || !labels || !rowsEl) return;
    const viewW = wrap.clientWidth || 800;
    const contentH = Math.max(rows.length * ROW_H, 1);

    const pNow = etParts(state.now);
    root.querySelector("#lmNowText").textContent = fmtTime(state.now);
    const dayEl = root.querySelector("#lmNowDay");
    if (dayEl) dayEl.textContent = `${pNow.weekday}, ${pNow.month} ${pNow.day}`;

    paintAlerts();
    scaleRow.innerHTML = buildScaleHtml(viewW);

    let labHtml = "";
    let rowHtml = "";
    rows.forEach((row, idx) => {
      const y = idx * ROW_H;
      const pad = 8 + row.level * 14;
      const chev = row.expandable
        ? `<button type="button" class="lm-tree-btn" data-expand="${esc(row.id)}" data-kind="${row.kind}" aria-label="Toggle">${row.expanded ? "▼" : "▶"}</button>`
        : `<span class="lm-tree-sp"></span>`;
      labHtml += `<div class="fw-lab lm-lab" style="height:${ROW_H}px;top:${y}px;padding-left:${pad}px">
        ${chev}
        <span class="fw-lab-ico">${ico(row.kind === "chapter" ? "layers" : row.kind === "equipment" ? "components" : "engineering")}</span>
        <span><b>${esc(row.label)}</b><br/><span class="muted">${esc(row.sub || "")}</span></span>
      </div>`;

      const bars = barsForRow(row);
      let barsHtml = "";
      bars.forEach((b) => {
        const s = b.actualStart != null ? b.actualStart : b.plannedStart;
        const e = b.actualEnd != null ? b.actualEnd : b.plannedEnd;
        const x1 = timeToX(s, viewW);
        const x2 = timeToX(e, viewW);
        const w = Math.max(10, x2 - x1);
        if (x2 < -80 || x1 > viewW + 80) return;
        const col = barColor(b, state.now);
        const st = barStatus(b, state.now);
        const pct = liveProgress(b, state.now);
        const hours = (durMin(s, b.plannedEnd) / 60).toFixed(1);
        barsHtml += `<div class="fw-bar ${col}" data-id="${esc(b.id)}" style="left:${x1}px;width:${w}px;top:8px;height:${ROW_H - 16}px">
          <span class="fw-bar-txt"><strong>${esc(b.name)}</strong> · ${hours}h · ${pct}% · ${esc(st)}</span>
          <i class="fw-bar-fill" style="width:${pct}%"></i>
        </div>`;
      });
      rowHtml += `<div class="fw-row" data-key="${esc(row.key)}" style="height:${ROW_H}px;top:${y}px">${barsHtml}</div>`;
    });

    labels.innerHTML = labHtml;
    labels.style.height = contentH + "px";
    rowsEl.innerHTML = rowHtml;
    rowsEl.style.height = contentH + "px";
    rowsEl.style.width = viewW + "px";
    wrap.style.height = contentH + "px";

    const nowLine = root.querySelector("#lmNowLine");
    const nowX = timeToX(state.now, viewW);
    nowLine.style.left = nowX + "px";
    nowLine.style.height = contentH + "px";
    nowLine.style.display = nowX < -20 || nowX > viewW + 20 ? "none" : "block";

    labels.querySelectorAll("[data-expand]").forEach((btn) => {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        const id = btn.getAttribute("data-expand");
        const kind = btn.getAttribute("data-kind");
        if (kind === "chapter") {
          if (state.expandedCh.has(id)) {
            state.expandedCh.delete(id);
            // collapse equipment under chapter
            const ch = state.chapters.find((c) => c.id === id);
            ch?.equipment.forEach((eq) => state.expandedEq.delete(eq.id));
          } else state.expandedCh.add(id);
        } else if (kind === "equipment") {
          if (state.expandedEq.has(id)) state.expandedEq.delete(id);
          else state.expandedEq.add(id);
        }
        paintTimeline();
      };
    });

    rowsEl.querySelectorAll(".fw-bar").forEach((el) => {
      el.onmouseenter = (ev) => showTip(el.getAttribute("data-id"), ev);
      el.onmousemove = (ev) => moveTip(ev);
      el.onmouseleave = hideTip;
      el.onclick = (ev) => {
        ev.stopPropagation();
        openTaskPanel(el.getAttribute("data-id"));
      };
    });
  }

  function paintAlerts() {
    const now = state.now;
    const t = state.tasks.filter(taskMatchesFilter);
    const running = t.filter((b) => barColor(b, now) === "green").length;
    const overdue = t.filter((b) => barColor(b, now) === "red").length;
    const future = t.filter((b) => barColor(b, now) === "yellow").length;
    const done = t.filter((b) => barColor(b, now) === "gray").length;
    root.querySelector("#lmAlerts").innerHTML = `
      <span class="fw-al green">▲ Running now · ${running}</span>
      <span class="fw-al red">▼ Overdue / open · ${overdue}</span>
      <span class="fw-al yellow">■ Scheduled · ${future}</span>
      <span class="fw-al">Completed · ${done}</span>
      <span class="fw-al">Tasks · ${t.length}</span>
      <span class="fw-al">Chapters · ${state.chapters.length}</span>`;
  }

  function showTip(id, ev) {
    const b = state.tasks.find((x) => x.id === id);
    if (!b) return;
    const tip = root.querySelector("#lmTip");
    const col = barColor(b, state.now);
    tip.innerHTML = `<strong>${esc(b.name)}</strong><br/>
      <span class="c-${col}">${esc(barStatus(b, state.now))}</span> · ${liveProgress(b, state.now)}%<br/>
      ${esc(b.equipmentTag)} · ${esc(b.systemType)}<br/>
      ${fmtHM(b.plannedStart)} – ${fmtHM(b.plannedEnd)} ET<br/>
      ${esc(b.wo)} · ${esc(b.technician)}`;
    tip.classList.remove("hidden");
    moveTip(ev);
  }
  function moveTip(ev) {
    const tip = root.querySelector("#lmTip");
    if (!tip || tip.classList.contains("hidden")) return;
    tip.style.left = Math.min(window.innerWidth - 300, ev.clientX + 14) + "px";
    tip.style.top = Math.min(window.innerHeight - 120, ev.clientY + 14) + "px";
  }
  function hideTip() {
    root?.querySelector("#lmTip")?.classList.add("hidden");
  }

  function openTaskPanel(id) {
    const b = state.tasks.find((x) => x.id === id);
    if (!b) return;
    state.selectedId = id;
    const col = barColor(b, state.now);
    const st = barStatus(b, state.now);
    openSide(`
      <div class="side-head"><h2>${esc(b.id)}</h2><button type="button" id="lmClose" class="icon-btn">×</button></div>
      <div class="side-body">
        <p><span class="sem-pill ${col}">${esc(st)}</span> · ${liveProgress(b, state.now)}%</p>
        <h3 style="margin:8px 0">${esc(b.name)}</h3>
        <div class="detail-grid">
          <div><label>Chapter</label><p>${esc(b.code.split("-")[0])} · ${esc(b.chapterName)}</p></div>
          <div><label>Equipment</label><p>${esc(b.equipmentTag)} · ${esc(b.equipmentName)}</p></div>
          <div><label>System</label><p>${esc(b.systemType)} · ${esc(b.systemName)}</p></div>
          <div><label>Line</label><p>${esc(b.line)}</p></div>
          <div><label>Interval</label><p>${esc(b.interval || "—")}</p></div>
          <div><label>Priority</label><p>${esc(b.priority)}</p></div>
          <div><label>Work order</label><p>${esc(b.wo)}</p></div>
          <div><label>Technician</label><p>${esc(b.technician)}</p></div>
          <div><label>Supervisor</label><p>${esc(b.supervisor)}</p></div>
          <div><label>Planned start</label><p>${fmtTime(b.plannedStart)}</p></div>
          <div><label>Planned end</label><p>${fmtTime(b.plannedEnd)}</p></div>
          ${b.failureCode ? `<div><label>Failure code</label><p>${esc(b.failureCode)}</p></div>` : ""}
          <div><label>Notes</label><p>${esc(b.notes)}</p></div>
        </div>
        <div class="side-actions" style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-primary" data-act="complete">Mark completed</button>
          <button type="button" class="btn" data-act="reopen">Reopen / incomplete</button>
          <button type="button" class="btn" data-act="delay">Mark delayed</button>
        </div>
      </div>`);
    root.querySelectorAll("[data-act]").forEach((btn) => {
      btn.onclick = () => {
        const act = btn.getAttribute("data-act");
        if (act === "complete") {
          b.closed = true;
          b.manualStatus = "completed";
          b.actualEnd = state.now;
          window.DOMINIUS?.toast?.("Task marked completed", "ok");
        } else if (act === "reopen") {
          b.closed = false;
          b.manualStatus = null;
          b.actualEnd = null;
          window.DOMINIUS?.toast?.("Task reopened", "ok");
        } else if (act === "delay") {
          b.closed = false;
          b.manualStatus = "delayed";
          window.DOMINIUS?.toast?.("Task marked delayed", "warn");
        }
        paintTimeline();
        openTaskPanel(id);
      };
    });
  }

  window.DOMINIUS_LINE_MX = {
    render,
    renderModuleHome,
    destroy,
  };
})();
