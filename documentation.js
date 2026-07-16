/**
 * DOMINIUS — Technical Documentation (m20) PDF manuals
 */
(function () {
  "use strict";
  function ico(n) {
    return (window.DOMINIUS_ICONS && window.DOMINIUS_ICONS.get(n)) || "";
  }
  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function renderModuleHome(mainEl) {
    return render("m20-s01", mainEl);
  }

  function render(subId, mainEl) {
    const D = window.DOMINIUS_DOCS_DATA;
    if (!D || (subId !== "m20-s01" && subId !== "m20")) return false;
    mainEl.classList.add("mgmt-main", "doc-main");
    const list = D.MANUALS || [];
    mainEl.innerHTML = `<div class="main-inner">
      <div class="breadcrumb"><button type="button" data-nav="home">${ico("home")} Dashboard</button><span class="sep">/</span>
      <button type="button" data-nav="mod">${ico("docs")} Documentation</button><span class="sep">/</span><span>Manuals</span></div>
      <div class="rp-toolbar"><div class="title-with-icon"><span class="page-hero-icon" style="background:#43A047">${ico("docs")}</span>
      <div><h1 class="page-title">Technical Manuals</h1>
      <p class="page-subtitle">Controlled maintenance manuals — open PDF in a new tab</p></div></div>
      <div class="search-mini">${ico("search")}<input id="docQ" placeholder="Search manuals…"/></div></div>
      <div class="rp-kpis"><div class="kpi-chip"><span>Manuals</span><strong id="docN">${list.length}</strong></div></div>
      <div class="lm-ts-list" id="docList"></div>
      <p class="muted" style="margin-top:12px;font-size:0.8rem">Sample public PDFs used until plant EDMS is connected.</p>
    </div>`;
    const paint = () => {
      const q = (mainEl.querySelector("#docQ")?.value || "").toLowerCase();
      const rows = list.filter((m) => !q || `${m.code} ${m.title} ${m.rev}`.toLowerCase().includes(q));
      mainEl.querySelector("#docN").textContent = rows.length;
      mainEl.querySelector("#docList").innerHTML = rows
        .map(
          (m) => `<div class="lm-ts-card" style="cursor:default">
        <div class="lm-ts-top"><b>${esc(m.code)}</b><span class="sem-pill green">Rev ${esc(m.rev)}</span></div>
        <h3>${esc(m.title)}</h3>
        <div class="op-sb-actions" style="margin-top:10px">
          <a class="btn btn-primary" href="${esc(m.pdf)}" target="_blank" rel="noopener noreferrer">${ico("docs")} Open PDF</a>
        </div></div>`
        )
        .join("");
    };
    mainEl.querySelectorAll("[data-nav]").forEach((b) => {
      b.onclick = () => {
        const n = b.getAttribute("data-nav");
        if (n === "home") window.DOMINIUS?.navigateHome?.();
        if (n === "mod") window.DOMINIUS?.openModule?.("m20");
      };
    });
    mainEl.querySelector("#docQ").oninput = paint;
    paint();
    return true;
  }

  window.DOMINIUS_DOCS = { render, renderModuleHome };
})();
