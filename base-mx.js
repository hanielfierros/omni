/**
 * DOMINIUS — Base Maintenance UI (m06)
 * Checklist cards (Troubleshooting-style) · English only
 */
(function () {
  "use strict";

  const LS = "dominius-base-mx-v1";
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

  function applySaved(listKey, list) {
    const all = loadSaved();
    const saved = all[listKey] || {};
    return list.map((item) => {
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

  function persist(listKey, list) {
    const all = loadSaved();
    all[listKey] = {};
    list.forEach((item) => {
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
    return "green";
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
        if (n === "mod") window.DOMINIUS?.openModule?.("m06");
      };
    });
  }

  function openSide(html) {
    const side = root.querySelector("#bmSide");
    const back = root.querySelector("#bmBack");
    if (!side) return;
    side.classList.remove("hidden");
    back?.classList.remove("hidden");
    side.innerHTML = html;
    root.querySelector("#bmClose")?.addEventListener("click", closeSide);
  }
  function closeSide() {
    root?.querySelector("#bmSide")?.classList.add("hidden");
    root?.querySelector("#bmBack")?.classList.add("hidden");
  }

  function renderModuleHome(mainEl) {
    destroy();
    D = window.DOMINIUS_BASE_MX_DATA;
    if (!D) return false;
    mainEl.classList.add("mgmt-main", "bm-main");
    const cards = Object.keys(D.SUBMODULE_META).map((id) => ({ id, ...D.SUBMODULE_META[id] }));
    mainEl.innerHTML = `
      <div class="main-inner">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#81C784">${ico("base")}</span>
            <div>
              <h1 class="page-title">Base Maintenance</h1>
              <p class="page-subtitle">A/B/C/D service depth, structural and corrosion inspections, major repairs, and partial overhaul — critical assets (Manual ch. 01–30)</p>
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
      b.onclick = () => window.DOMINIUS?.openSubmodule("m06", b.getAttribute("data-go"));
    });
    return true;
  }

  function render(subId, mainEl) {
    D = window.DOMINIUS_BASE_MX_DATA;
    if (!D || !D.SUBMODULE_META[subId]) return false;
    destroy();
    const meta = D.SUBMODULE_META[subId];
    mainEl.classList.remove("fw-main", "insp-main", "rp-main", "pe-main", "prod-main", "lm-main");
    mainEl.classList.add("mgmt-main", "bm-main");
    return renderChecklistView(meta, mainEl);
  }

  function cardSearchBlob(item) {
    return `${item.id} ${item.title} ${item.assetTag || ""} ${item.assetName || ""} ${item.chapter || ""} ${item.systems || ""} ${item.focus || ""} ${item.depth || ""} ${item.criticalParts || ""} ${item.line || ""}`;
  }

  function renderChecklistView(meta, mainEl) {
    const raw = D.getList(meta.listKey);
    state = {
      listKey: meta.listKey,
      meta,
      list: applySaved(meta.listKey, raw),
      search: "",
    };

    mainEl.innerHTML = `
      <div class="main-inner lm-root bm-root">
        <div class="breadcrumb">
          <button type="button" data-nav="home">${ico("home")} Dashboard</button>
          <span class="sep">/</span>
          <button type="button" data-nav="mod">${ico("base")} Base Mx</button>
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
          <div class="search-mini">${ico("search")}<input id="bmQ" type="search" placeholder="Search asset, chapter, checklist…" /></div>
        </div>
        <div class="rp-kpis" id="bmKpis"></div>
        <div class="lm-ts-list" id="bmList"></div>
        <div class="side-panel hidden" id="bmSide"></div>
        <div class="side-backdrop hidden" id="bmBack"></div>
      </div>`;
    root = mainEl;
    bindNav();
    root.querySelector("#bmBack").onclick = closeSide;
    root.querySelector("#bmQ").oninput = () => {
      state.search = root.querySelector("#bmQ").value || "";
      paint();
    };
    paint();
    return true;
  }

  function paint() {
    if (!root || !state) return;
    const q = state.search.toLowerCase();
    const rows = state.list.filter((t) => !q || cardSearchBlob(t).toLowerCase().includes(q));
    const doneAll = state.list.filter((t) => t.checklist.every((c) => c.done)).length;
    const crit = state.list.filter((t) => t.severity === "Critical").length;
    const stepsDone = state.list.reduce((s, t) => s + t.checklist.filter((c) => c.done).length, 0);
    const stepsTot = state.list.reduce((s, t) => s + t.checklist.length, 0);

    root.querySelector("#bmKpis").innerHTML = `
      <div class="kpi-chip"><span>Packages</span><strong>${state.list.length}</strong></div>
      <div class="kpi-chip green"><span>Checklists complete</span><strong>${doneAll}</strong></div>
      <div class="kpi-chip yellow"><span>Steps done</span><strong>${stepsDone}/${stepsTot}</strong></div>
      <div class="kpi-chip red"><span>Critical severity</span><strong>${crit}</strong></div>`;

    root.querySelector("#bmList").innerHTML = rows
      .map((t) => {
        const done = t.checklist.filter((c) => c.done).length;
        const pct = Math.round((done / Math.max(1, t.checklist.length)) * 100);
        const col = sevColor(t.severity);
        const sub = t.depth
          ? `<p class="muted">${esc(t.depth)} · ${esc(t.chapter || "")}</p>`
          : `<p class="muted">${esc(t.systems || "")} · ${esc(t.chapter || "")}</p>`;
        return `<button type="button" class="lm-ts-card" data-id="${esc(t.id)}">
          <div class="lm-ts-top"><b>${esc(t.id)}</b><span class="sem-pill ${col}">${esc(t.severity || "Medium")}</span></div>
          <h3>${esc(t.title)}</h3>
          ${sub}
          <p><b>Asset:</b> ${esc(t.assetTag || "—")}${t.assetName ? " · " + esc(t.assetName) : ""}</p>
          <p><b>Focus:</b> ${esc(t.focus || "—")}</p>
          <div class="lm-prog"><i style="width:${pct}%"></i><span>${done}/${t.checklist.length} steps · ${pct}%</span></div>
        </button>`;
      })
      .join("");

    root.querySelectorAll(".lm-ts-card").forEach((el) => {
      el.onclick = () => openCard(el.getAttribute("data-id"));
    });
  }

  function openCard(id) {
    const t = state.list.find((x) => x.id === id);
    if (!t) return;
    const done = t.checklist.filter((c) => c.done).length;
    const col = sevColor(t.severity);
    openSide(`
      <div class="side-head"><h2>${esc(t.id)}</h2><button type="button" id="bmClose" class="icon-btn">×</button></div>
      <div class="side-body">
        <h3 style="margin:0 0 8px">${esc(t.title)}</h3>
        <p><span class="sem-pill ${col}">${esc(t.severity || "Medium")}</span>
          ${t.depth ? ` · <span class="muted">${esc(t.depth)}</span>` : ""}</p>
        <div class="detail-grid" style="margin-top:12px">
          <div><label>Asset</label><p>${esc(t.assetTag || "—")}${t.assetName ? " · " + esc(t.assetName) : ""}</p></div>
          <div><label>Chapter</label><p>${esc(t.chapter || "—")}</p></div>
          <div><label>Systems</label><p>${esc(t.systems || "—")}</p></div>
          ${t.line ? `<div><label>Line</label><p>${esc(t.line)}</p></div>` : ""}
          <div><label>Focus</label><p>${esc(t.focus || "—")}</p></div>
          ${t.criticalParts ? `<div><label>Critical parts</label><p>${esc(t.criticalParts)}</p></div>` : ""}
          <div><label>Progress</label><p>${done}/${t.checklist.length} steps</p></div>
        </div>
        <h3 style="margin:14px 0 8px">Maintenance checklist</h3>
        <ul class="lm-check-list" id="bmCheckList">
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
        <div class="side-actions" style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn" id="bmReset">Reset checklist</button>
          <button type="button" class="btn btn-primary" id="bmAll">Mark all done</button>
        </div>
      </div>`);

    root.querySelectorAll("#bmCheckList input").forEach((inp) => {
      inp.onchange = () => {
        const c = t.checklist.find((x) => x.id === inp.getAttribute("data-cid"));
        if (c) c.done = inp.checked;
        persist(state.listKey, state.list);
        paint();
        openCard(id);
      };
    });
    root.querySelector("#bmReset").onclick = () => {
      t.checklist.forEach((c) => (c.done = false));
      persist(state.listKey, state.list);
      paint();
      openCard(id);
      window.DOMINIUS?.toast?.("Checklist reset", "ok");
    };
    root.querySelector("#bmAll").onclick = () => {
      t.checklist.forEach((c) => (c.done = true));
      persist(state.listKey, state.list);
      paint();
      openCard(id);
      window.DOMINIUS?.toast?.("Checklist completed", "ok");
    };
  }

  window.DOMINIUS_BASE_MX = {
    render,
    renderModuleHome,
    destroy,
  };
})();
