/**
 * DOMINIUS — Warehouse UI (m17) English only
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
  function stColor(st) {
    return st === "Low" ? "red" : "green";
  }
  function destroy() {
    root = state = null;
  }
  function bindNav() {
    root?.querySelectorAll("[data-nav]").forEach((b) => {
      b.onclick = () => {
        const n = b.getAttribute("data-nav");
        if (n === "home") window.DOMINIUS?.navigateHome?.();
        if (n === "mod") window.DOMINIUS?.openModule?.("m17");
      };
    });
  }
  function openSide(html) {
    root.querySelector("#whSide")?.classList.remove("hidden");
    root.querySelector("#whBack")?.classList.remove("hidden");
    root.querySelector("#whSide").innerHTML = html;
    root.querySelector("#whClose")?.addEventListener("click", () => {
      root.querySelector("#whSide")?.classList.add("hidden");
      root.querySelector("#whBack")?.classList.add("hidden");
    });
  }

  function renderModuleHome(mainEl) {
    destroy();
    D = window.DOMINIUS_WAREHOUSE_DATA;
    if (!D) return false;
    mainEl.classList.add("mgmt-main", "wh-main");
    const cards = Object.keys(D.SUBMODULE_META).map((id) => ({ id, ...D.SUBMODULE_META[id], count: (D.ITEMS[id] || []).length }));
    mainEl.innerHTML = `<div class="main-inner"><div class="mgmt-header"><div class="title-with-icon">
      <span class="page-hero-icon" style="background:#1B5E20">${ico("warehouse")}</span>
      <div><h1 class="page-title">Warehouse</h1>
      <p class="page-subtitle">Spares, consumables, tools, hazmat, repairables, rotables, and shelf life for maintenance</p></div></div></div>
      <div class="module-grid">${cards
        .map(
          (c) => `<button type="button" class="module-card" data-go="${c.id}">
        <span class="num" style="background:${c.color}"><span class="num-ico">${ico(c.icon)}</span></span>
        <h3>${esc(c.title)}</h3><p>${c.count} items on hand</p>
        <div class="foot"><span>Open</span><span class="foot-go">${ico("arrowRight")}</span></div></button>`
        )
        .join("")}</div></div>`;
    mainEl.querySelectorAll("[data-go]").forEach((b) => {
      b.onclick = () => window.DOMINIUS?.openSubmodule("m17", b.getAttribute("data-go"));
    });
    return true;
  }

  function render(subId, mainEl) {
    D = window.DOMINIUS_WAREHOUSE_DATA;
    if (!D?.SUBMODULE_META[subId]) return false;
    destroy();
    const meta = D.SUBMODULE_META[subId];
    mainEl.classList.add("mgmt-main", "wh-main");
    state = { subId, meta, list: D.ITEMS[subId] || [], search: "" };
    root = mainEl;
    paint();
    return true;
  }

  function paint() {
    const q = state.search.toLowerCase();
    const rows = state.list.filter((i) => !q || `${i.name} ${i.sku} ${i.location} ${i.note}`.toLowerCase().includes(q));
    const low = rows.filter((i) => i.status === "Low").length;
    root.innerHTML = `<div class="main-inner">
      <div class="breadcrumb"><button type="button" data-nav="home">${ico("home")} Dashboard</button><span class="sep">/</span>
      <button type="button" data-nav="mod">${ico("warehouse")} Warehouse</button><span class="sep">/</span><span>${esc(state.meta.title)}</span></div>
      <div class="rp-toolbar"><div class="title-with-icon"><span class="page-hero-icon" style="background:${state.meta.color}">${ico(state.meta.icon)}</span>
      <div><h1 class="page-title">${esc(state.meta.title)}</h1><p class="page-subtitle">Maintenance warehouse items</p></div></div>
      <div class="search-mini">${ico("search")}<input id="whQ" placeholder="Search SKU, name, location…"/></div></div>
      <div class="rp-kpis"><div class="kpi-chip"><span>Items</span><strong>${rows.length}</strong></div>
      <div class="kpi-chip red"><span>Below min</span><strong>${low}</strong></div></div>
      <div class="table-wrap"><table class="data-table"><thead><tr>
        <th>SKU</th><th>Name</th><th>Location</th><th>Qty</th><th>Min</th><th>UoM</th><th>Status</th>${state.subId === "m17-s07" ? "<th>Expiry</th>" : ""}
      </tr></thead><tbody>
      ${rows
        .map(
          (i) => `<tr class="click-row" data-id="${esc(i.id)}"><td><b>${esc(i.sku)}</b></td><td>${esc(i.name)}</td><td>${esc(i.location)}</td>
        <td>${i.qty}</td><td>${i.min}</td><td>${esc(i.uom)}</td>
        <td><span class="sem-pill ${stColor(i.status)}">${esc(i.status)}</span></td>
        ${state.subId === "m17-s07" ? `<td>${esc(i.expiry || "—")}</td>` : ""}</tr>`
        )
        .join("")}
      </tbody></table></div>
      <div class="side-panel hidden" id="whSide"></div><div class="side-backdrop hidden" id="whBack"></div></div>`;
    bindNav();
    root.querySelector("#whBack").onclick = () => {
      root.querySelector("#whSide")?.classList.add("hidden");
      root.querySelector("#whBack")?.classList.add("hidden");
    };
    root.querySelector("#whQ").value = state.search;
    root.querySelector("#whQ").oninput = (e) => {
      state.search = e.target.value;
      paint();
    };
    root.querySelectorAll("tr.click-row").forEach((tr) => {
      tr.onclick = () => {
        const i = state.list.find((x) => x.id === tr.getAttribute("data-id"));
        if (!i) return;
        openSide(`<div class="side-head"><h2>${esc(i.sku)}</h2><button type="button" id="whClose" class="icon-btn">×</button></div>
          <div class="side-body"><h3>${esc(i.name)}</h3>
          <div class="detail-grid" style="margin-top:12px">
          <div><label>Location</label><p>${esc(i.location)}</p></div>
          <div><label>Quantity</label><p>${i.qty} ${esc(i.uom)}</p></div>
          <div><label>Minimum</label><p>${i.min}</p></div>
          <div><label>Status</label><p><span class="sem-pill ${stColor(i.status)}">${esc(i.status)}</span></p></div>
          ${i.expiry ? `<div><label>Expiry</label><p>${esc(i.expiry)}</p></div>` : ""}
          <div><label>Notes</label><p>${esc(i.note)}</p></div></div></div>`);
      };
    });
  }

  window.DOMINIUS_WAREHOUSE = { render, renderModuleHome, destroy };
})();
