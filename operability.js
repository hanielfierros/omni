/**
 * DOMINIUS — Operability UI (m14)
 * Service Bulletins (PDF links) · Technical Records table · English only
 */
(function () {
  "use strict";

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

  function sevColor(sev) {
    if (sev === "Critical") return "red";
    if (sev === "High") return "yellow";
    if (sev === "Low") return "green";
    return "yellow";
  }

  function statusColor(st) {
    if (st === "Closed" || st === "Current") return "green";
    if (st === "Expired") return "red";
    if (st === "Expiring soon" || st === "In progress" || st === "Open") return "yellow";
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
        if (n === "mod") window.DOMINIUS?.openModule?.("m14");
      };
    });
  }

  function openSide(html) {
    const side = root.querySelector("#opSide");
    const back = root.querySelector("#opBack");
    if (!side) return;
    side.classList.remove("hidden");
    back?.classList.remove("hidden");
    side.innerHTML = html;
    root.querySelector("#opClose")?.addEventListener("click", closeSide);
  }
  function closeSide() {
    root?.querySelector("#opSide")?.classList.add("hidden");
    root?.querySelector("#opBack")?.classList.add("hidden");
  }

  function shell(meta) {
    return `
      <div class="main-inner lm-root op-root">
        <div class="breadcrumb">
          <button type="button" data-nav="home">${ico("home")} Dashboard</button>
          <span class="sep">/</span>
          <button type="button" data-nav="mod">${ico("ops")} Operability</button>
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
          <div class="search-mini">${ico("search")}<input id="opQ" type="search" placeholder="Search…" /></div>
        </div>
        <div class="rp-kpis" id="opKpis"></div>
        <div id="opBody"></div>
        <div class="side-panel hidden" id="opSide"></div>
        <div class="side-backdrop hidden" id="opBack"></div>
      </div>`;
  }

  function renderModuleHome(mainEl) {
    destroy();
    D = window.DOMINIUS_OPERABILITY_DATA;
    if (!D) return false;
    mainEl.classList.add("mgmt-main", "op-main");
    const cards = Object.keys(D.SUBMODULE_META).map((id) => ({ id, ...D.SUBMODULE_META[id] }));
    mainEl.innerHTML = `
      <div class="main-inner">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#66BB6A">${ico("ops")}</span>
            <div>
              <h1 class="page-title">Operability</h1>
              <p class="page-subtitle">Service Bulletins and technical records that keep critical equipment maintenance current and controlled</p>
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
      b.onclick = () => window.DOMINIUS?.openSubmodule("m14", b.getAttribute("data-go"));
    });
    return true;
  }

  function render(subId, mainEl) {
    D = window.DOMINIUS_OPERABILITY_DATA;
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
      "qa-main",
      "sms-main"
    );
    mainEl.classList.add("mgmt-main", "op-main");
    if (meta.mode === "sb") return renderSB(meta, mainEl);
    if (meta.mode === "records") return renderRecords(meta, mainEl);
    return false;
  }

  /* ---------- Service Bulletins ---------- */
  function renderSB(meta, mainEl) {
    state = { mode: "sb", list: D.SERVICE_BULLETINS.slice(), search: "" };
    mainEl.innerHTML = shell(meta);
    root = mainEl;
    bindNav();
    root.querySelector("#opBack").onclick = closeSide;
    root.querySelector("#opQ").oninput = () => {
      state.search = root.querySelector("#opQ").value || "";
      paintSB();
    };
    paintSB();
    return true;
  }

  function paintSB() {
    const q = state.search.toLowerCase();
    const rows = state.list.filter(
      (t) =>
        !q ||
        `${t.number} ${t.title} ${t.equipment} ${t.oem} ${t.status} ${t.summary}`.toLowerCase().includes(q)
    );
    root.querySelector("#opKpis").innerHTML = `
      <div class="kpi-chip"><span>Service Bulletins</span><strong>${rows.length}</strong></div>
      <div class="kpi-chip red"><span>Open</span><strong>${rows.filter((r) => r.status === "Open").length}</strong></div>
      <div class="kpi-chip yellow"><span>In progress</span><strong>${rows.filter((r) => r.status === "In progress").length}</strong></div>
      <div class="kpi-chip green"><span>Closed</span><strong>${rows.filter((r) => r.status === "Closed").length}</strong></div>`;

    root.querySelector("#opBody").innerHTML = `<div class="lm-ts-list">${rows
      .map((t) => {
        const col = sevColor(t.severity);
        const st = statusColor(t.status);
        return `<div class="lm-ts-card op-sb-card" data-id="${esc(t.id)}">
          <div class="lm-ts-top"><b>${esc(t.number)}</b><span class="sem-pill ${col}">${esc(t.severity)}</span></div>
          <h3>${esc(t.title)}</h3>
          <p class="muted">${esc(t.equipment)} · ${esc(t.chapter)}</p>
          <p>${esc(t.summary)}</p>
          <p><span class="sem-pill ${st}">${esc(t.status)}</span> · Issued ${esc(t.issued)} · ${esc(t.compliance)}</p>
          <div class="op-sb-actions">
            <a class="btn btn-primary" href="${esc(t.pdfUrl)}" target="_blank" rel="noopener noreferrer" data-pdf="${esc(t.id)}">
              ${ico("docs")} Open PDF
            </a>
            <button type="button" class="btn" data-detail="${esc(t.id)}">Details</button>
          </div>
        </div>`;
      })
      .join("")}</div>
      <p class="muted" style="margin-top:12px;font-size:0.8rem">
        PDF links open in a new tab. Sample public PDFs are used until plant DMS / OEM URLs are connected.
      </p>`;

    root.querySelectorAll("[data-detail]").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        openSBDetail(btn.getAttribute("data-detail"));
      };
    });
    root.querySelectorAll("[data-pdf]").forEach((a) => {
      a.onclick = (e) => e.stopPropagation();
    });
  }

  function openSBDetail(id) {
    const t = state.list.find((x) => x.id === id);
    if (!t) return;
    openSide(`
      <div class="side-head"><h2>${esc(t.number)}</h2><button type="button" id="opClose" class="icon-btn">×</button></div>
      <div class="side-body">
        <h3 style="margin:0 0 8px">${esc(t.title)}</h3>
        <p><span class="sem-pill ${sevColor(t.severity)}">${esc(t.severity)}</span>
           <span class="sem-pill ${statusColor(t.status)}">${esc(t.status)}</span></p>
        <div class="detail-grid" style="margin-top:12px">
          <div><label>Equipment</label><p>${esc(t.equipment)}</p></div>
          <div><label>Chapter</label><p>${esc(t.chapter)}</p></div>
          <div><label>OEM / source</label><p>${esc(t.oem)}</p></div>
          <div><label>Issued</label><p>${esc(t.issued)}</p></div>
          <div><label>Compliance</label><p>${esc(t.compliance)}</p></div>
          <div><label>Summary</label><p>${esc(t.summary)}</p></div>
          <div><label>PDF file</label><p>${esc(t.pdfLabel)}</p></div>
        </div>
        <div style="margin-top:14px">
          <a class="btn btn-primary" href="${esc(t.pdfUrl)}" target="_blank" rel="noopener noreferrer">
            ${ico("docs")} Open PDF document
          </a>
        </div>
      </div>`);
  }

  /* ---------- Technical Records ---------- */
  function renderRecords(meta, mainEl) {
    state = { mode: "records", list: D.TECHNICAL_RECORDS.slice(), search: "" };
    mainEl.innerHTML = shell(meta);
    root = mainEl;
    bindNav();
    root.querySelector("#opBack").onclick = closeSide;
    root.querySelector("#opQ").oninput = () => {
      state.search = root.querySelector("#opQ").value || "";
      paintRec();
    };
    paintRec();
    return true;
  }

  function paintRec() {
    const q = state.search.toLowerCase();
    const rows = state.list.filter(
      (t) =>
        !q ||
        `${t.code} ${t.title} ${t.type} ${t.equipment} ${t.owner} ${t.status}`.toLowerCase().includes(q)
    );
    root.querySelector("#opKpis").innerHTML = `
      <div class="kpi-chip"><span>Manuals / records</span><strong>${rows.length}</strong></div>
      <div class="kpi-chip green"><span>Current</span><strong>${rows.filter((r) => r.status === "Current").length}</strong></div>
      <div class="kpi-chip yellow"><span>Expiring soon</span><strong>${rows.filter((r) => r.status === "Expiring soon").length}</strong></div>
      <div class="kpi-chip red"><span>Expired</span><strong>${rows.filter((r) => r.status === "Expired").length}</strong></div>`;

    root.querySelector("#opBody").innerHTML = `
      <div class="table-wrap" style="margin-top:12px">
        <table class="data-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Title</th>
              <th>Type</th>
              <th>Equipment / scope</th>
              <th>Rev</th>
              <th>Effective from</th>
              <th>Valid until</th>
              <th>Owner</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (t) => `<tr class="click-row" data-id="${esc(t.id)}">
                <td><b>${esc(t.code)}</b></td>
                <td>${esc(t.title)}</td>
                <td>${esc(t.type)}</td>
                <td>${esc(t.equipment)}</td>
                <td>${esc(t.revision)}</td>
                <td>${esc(t.effectiveFrom)}</td>
                <td>${esc(t.validUntil)}</td>
                <td>${esc(t.owner)}</td>
                <td><span class="sem-pill ${statusColor(t.status)}">${esc(t.status)}</span></td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`;

    root.querySelectorAll("tr.click-row").forEach((tr) => {
      tr.onclick = () => {
        const t = state.list.find((x) => x.id === tr.getAttribute("data-id"));
        if (!t) return;
        openSide(`
          <div class="side-head"><h2>${esc(t.code)}</h2><button type="button" id="opClose" class="icon-btn">×</button></div>
          <div class="side-body">
            <h3 style="margin:0 0 8px">${esc(t.title)}</h3>
            <p><span class="sem-pill ${statusColor(t.status)}">${esc(t.status)}</span></p>
            <div class="detail-grid" style="margin-top:12px">
              <div><label>Type</label><p>${esc(t.type)}</p></div>
              <div><label>Equipment / scope</label><p>${esc(t.equipment)}</p></div>
              <div><label>Revision</label><p>${esc(t.revision)}</p></div>
              <div><label>Owner</label><p>${esc(t.owner)}</p></div>
              <div><label>Effective from</label><p>${esc(t.effectiveFrom)}</p></div>
              <div><label>Valid until</label><p>${esc(t.validUntil)}</p></div>
            </div>
            <p class="muted" style="margin-top:12px">Use only the current controlled revision for maintenance execution.</p>
          </div>`);
      };
    });
  }

  window.DOMINIUS_OPERABILITY = {
    render,
    renderModuleHome,
    destroy,
  };
})();
