/**
 * DOMINIUS — Certification & Licenses UI (m16)
 * Per-submodule personnel lists · detail panels · English only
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

  function statusColor(st) {
    const s = String(st || "").toLowerCase();
    if (s === "valid" || s === "active" || s === "on track" || s === "expert" || s === "proficient") return "green";
    if (s === "expired" || s === "overdue" || s === "inactive") return "red";
    if (s === "due soon" || s === "developing" || s === "basic") return "yellow";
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
        if (n === "mod") window.DOMINIUS?.openModule?.("m16");
      };
    });
  }

  function openSide(html) {
    const side = root.querySelector("#licSide");
    const back = root.querySelector("#licBack");
    if (!side) return;
    side.classList.remove("hidden");
    back?.classList.remove("hidden");
    side.innerHTML = html;
    root.querySelector("#licClose")?.addEventListener("click", closeSide);
  }
  function closeSide() {
    root?.querySelector("#licSide")?.classList.add("hidden");
    root?.querySelector("#licBack")?.classList.add("hidden");
  }

  function peopleForField(field) {
    return (D.PERSONNEL || []).filter((p) => (p[field] || []).length > 0);
  }

  function renderModuleHome(mainEl) {
    destroy();
    D = window.DOMINIUS_LICENSES_DATA;
    if (!D) return false;
    mainEl.classList.add("mgmt-main", "lic-main");
    const cards = Object.keys(D.SUBMODULE_META).map((id) => ({ id, ...D.SUBMODULE_META[id] }));
    mainEl.innerHTML = `
      <div class="main-inner">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#A5D6A7">${ico("license")}</span>
            <div>
              <h1 class="page-title">Certification & Licenses</h1>
              <p class="page-subtitle">Maintenance personnel licenses, certifications, equipment ratings, renewals, and technical competencies</p>
            </div>
          </div>
        </div>
        <div class="module-grid">
          ${cards
            .map((c) => {
              const n = peopleForField(c.field).length;
              return `<button type="button" class="module-card" data-go="${c.id}">
              <span class="num" style="background:${c.color}"><span class="num-ico">${ico(c.icon)}</span></span>
              <h3>${esc(c.title)}</h3><p>${esc(c.subtitle)}</p>
              <div class="foot"><span>${n} people</span><span class="foot-go">${ico("arrowRight")}</span></div>
            </button>`;
            })
            .join("")}
        </div>
      </div>`;
    mainEl.querySelectorAll("[data-go]").forEach((b) => {
      b.onclick = () => window.DOMINIUS?.openSubmodule("m16", b.getAttribute("data-go"));
    });
    return true;
  }

  function render(subId, mainEl) {
    D = window.DOMINIUS_LICENSES_DATA;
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
      "sms-main",
      "op-main",
      "tr-main"
    );
    mainEl.classList.add("mgmt-main", "lic-main");
    state = { meta, field: meta.field, search: "" };
    root = mainEl;
    paintList();
    return true;
  }

  function paintList() {
    const meta = state.meta;
    const field = state.field;
    const people = peopleForField(field);
    root.innerHTML = `
      <div class="main-inner lic-root">
        <div class="breadcrumb">
          <button type="button" data-nav="home">${ico("home")} Dashboard</button>
          <span class="sep">/</span>
          <button type="button" data-nav="mod">${ico("license")} Licenses</button>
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
          <div class="search-mini">${ico("search")}<input id="licQ" type="search" placeholder="Search technician…" /></div>
        </div>
        <div class="rp-kpis" id="licKpis"></div>
        <div class="lic-people-grid" id="licGrid"></div>
        <div class="side-panel hidden" id="licSide"></div>
        <div class="side-backdrop hidden" id="licBack"></div>
      </div>`;
    bindNav();
    root.querySelector("#licBack").onclick = closeSide;

    const draw = () => {
      const q = (root.querySelector("#licQ")?.value || "").toLowerCase();
      const rows = people.filter(
        (p) =>
          !q ||
          `${p.name} ${p.role} ${p.dept} ${p.employeeNo}`.toLowerCase().includes(q)
      );
      const dueSoon = rows.reduce((n, p) => {
        if (field !== "renewals") return n;
        return n + (p.renewals || []).filter((r) => /due|overdue/i.test(r.status)).length;
      }, 0);
      root.querySelector("#licKpis").innerHTML = `
        <div class="kpi-chip"><span>Technicians</span><strong>${rows.length}</strong></div>
        <div class="kpi-chip"><span>Total records</span><strong>${rows.reduce((n, p) => n + (p[field] || []).length, 0)}</strong></div>
        ${
          field === "renewals"
            ? `<div class="kpi-chip yellow"><span>Due soon / overdue items</span><strong>${dueSoon}</strong></div>`
            : `<div class="kpi-chip green"><span>Active staff shown</span><strong>${rows.filter((p) => p.status === "Active").length}</strong></div>`
        }`;

      root.querySelector("#licGrid").innerHTML = rows
        .map((p) => {
          const items = p[field] || [];
          const preview = previewLine(field, items);
          return `<button type="button" class="lic-person-card" data-id="${esc(p.id)}">
            <div class="lic-person-top">
              <strong>${esc(p.name)}</strong>
              <span class="sem-pill ${statusColor(p.status)}">${esc(p.status)}</span>
            </div>
            <p class="muted">${esc(p.role)} · ${esc(p.dept)} · ${esc(p.shift)}</p>
            <p class="lic-preview"><b>${items.length}</b> ${esc(fieldLabel(field))} · ${esc(preview)}</p>
            <span class="lic-open">View ${esc(meta.title.toLowerCase())} →</span>
          </button>`;
        })
        .join("");

      root.querySelectorAll(".lic-person-card").forEach((el) => {
        el.onclick = () => openPerson(el.getAttribute("data-id"));
      });
    };

    root.querySelector("#licQ").oninput = draw;
    draw();
  }

  function fieldLabel(field) {
    return (
      {
        licenses: "license(s)",
        certifications: "certification(s)",
        ratings: "rating(s)",
        renewals: "renewal item(s)",
        competencies: "competenc(ies)",
      }[field] || "record(s)"
    );
  }

  function previewLine(field, items) {
    if (!items.length) return "—";
    if (field === "competencies") return items.slice(0, 2).map((i) => i.skill).join("; ");
    if (field === "renewals") return items.slice(0, 2).map((i) => `${i.item} (${i.due})`).join("; ");
    if (field === "ratings") return items.slice(0, 2).map((i) => i.name).join("; ");
    return items.slice(0, 2).map((i) => i.name).join("; ");
  }

  function openPerson(id) {
    const p = D.PERSONNEL.find((x) => x.id === id);
    if (!p) return;
    const field = state.field;
    const meta = state.meta;
    const items = p[field] || [];
    let table = "";

    if (field === "licenses") {
      table = tableWrap(
        ["Name", "Number", "Issued", "Expires", "Status", "Authority"],
        items.map((i) => [
          i.name,
          i.number,
          i.issued,
          i.expires,
          `<span class="sem-pill ${statusColor(i.status)}">${esc(i.status)}</span>`,
          i.authority,
        ])
      );
    } else if (field === "certifications") {
      table = tableWrap(
        ["Certification", "Number", "Issued", "Expires", "Status", "Issuer"],
        items.map((i) => [
          i.name,
          i.number,
          i.issued,
          i.expires,
          `<span class="sem-pill ${statusColor(i.status)}">${esc(i.status)}</span>`,
          i.issuer,
        ])
      );
    } else if (field === "ratings") {
      table = tableWrap(
        ["Rating", "Equipment", "Level", "Granted", "Status"],
        items.map((i) => [
          i.name,
          i.equipment,
          i.level,
          i.granted,
          `<span class="sem-pill ${statusColor(i.status)}">${esc(i.status)}</span>`,
        ])
      );
    } else if (field === "renewals") {
      table = tableWrap(
        ["Item", "Type", "Due date", "Renewal window", "Status"],
        items.map((i) => [
          i.item,
          i.type,
          i.due,
          i.window,
          `<span class="sem-pill ${statusColor(i.status)}">${esc(i.status)}</span>`,
        ])
      );
    } else if (field === "competencies") {
      table = tableWrap(
        ["Technical competency", "Level", "Last assessed", "Assessor"],
        items.map((i) => [
          i.skill,
          `<span class="sem-pill ${statusColor(i.level)}">${esc(i.level)}</span>`,
          i.assessed,
          i.assessor,
        ])
      );
    }

    openSide(`
      <div class="side-head"><h2>${esc(p.name)}</h2><button type="button" id="licClose" class="icon-btn">×</button></div>
      <div class="side-body">
        <p class="muted">${esc(p.role)} · ${esc(p.dept)} · ${esc(p.shift)}</p>
        <div class="detail-grid" style="margin-top:10px">
          <div><label>Employee No.</label><p>${esc(p.employeeNo)}</p></div>
          <div><label>Status</label><p><span class="sem-pill ${statusColor(p.status)}">${esc(p.status)}</span></p></div>
          <div><label>View</label><p>${esc(meta.title)}</p></div>
          <div><label>Records</label><p>${items.length}</p></div>
        </div>
        <h3 style="margin:14px 0 8px">${esc(meta.title)} details</h3>
        ${
          items.length
            ? table
            : `<p class="muted">${esc(meta.empty)}</p>`
        }
      </div>`);
  }

  function tableWrap(headers, rows) {
    return `<div class="table-wrap lic-side-table"><table class="data-table">
      <thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>
        ${rows
          .map(
            (r) =>
              `<tr>${r
                .map((c) => {
                  // allow prebuilt HTML for pills
                  if (String(c).includes("sem-pill")) return `<td>${c}</td>`;
                  return `<td>${esc(c)}</td>`;
                })
                .join("")}</tr>`
          )
          .join("")}
      </tbody>
    </table></div>`;
  }

  window.DOMINIUS_LICENSES = {
    render,
    renderModuleHome,
    destroy,
  };
})();
