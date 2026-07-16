/**
 * DOMINIUS — Flight Watch: Live Operations Timeline (OCC)
 * Vanilla high-perf Gantt · English UI · flat folder
 */
(function () {
  "use strict";

  const ROW_H = 56;
  const LABEL_W = 220;
  const HEADER_H = 52;
  const TZ = "America/New_York"; // US Eastern (New York) — mandatory clock reference

  let root, state, tickTimer, rafId;

  function ico(n) {
    return (window.DOMINIUS_ICONS && window.DOMINIUS_ICONS.get(n)) || "";
  }
  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /** Real system instant (ms) — always true wall clock */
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

  /** Compact hour label: 9a · 12p · 3p */
  function fmtHourCompact(ms) {
    const p = etParts(ms);
    const h = p.hour;
    const ap = (p.dayPeriod || "").toLowerCase().startsWith("p") ? "p" : "a";
    if (p.minute && p.minute !== "00") return `${h}:${p.minute}${ap}`;
    return `${h}${ap}`;
  }

  /** Calendar day label: Mon 14 · Jul 14 */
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

  /** Mandatory: future=blue · past=gray (or red if marked) · touching now=green */
  function barColor(bar, now) {
    if (bar.manualStatus === "delayed") return "red";
    if (bar.manualStatus === "cancelled") return "gray";
    const s = bar.actualStart != null ? bar.actualStart : bar.plannedStart;
    const e = bar.actualEnd != null ? bar.actualEnd : bar.plannedEnd;
    if (now >= s && now <= e) return "green"; // touches current time line
    if (now < s) return "blue"; // future
    // past
    if (bar.manualStatus === "delayed" || (!bar.closed && bar.manualStatus !== "completed")) return "red";
    return "gray";
  }

  function barStatus(bar, now) {
    if (bar.manualStatus === "cancelled") return "Cancelled";
    const c = barColor(bar, now);
    if (c === "green") return "Running";
    if (c === "blue") return "Scheduled";
    if (c === "red") return "Overdue";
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

  function initState() {
    const now = nowMs();
    const scales = window.DOMINIUS_FLIGHT_DATA.scales;
    return {
      now,
      scaleIdx: 3,
      pxPerMin: scales[3].pxPerMin,
      // center on real now (ET display); red line tracks real system time
      centerTime: now,
      scrollY: 0,
      bars: window.DOMINIUS_FLIGHT_DATA.buildBars(now),
      filter: { family: "all", line: "all", status: "all", shift: "all", search: "" },
      selectedId: null,
      dragging: false,
      dragX: 0,
      dragCenter: 0,
      autoScroll: true,
      ctx: null,
    };
  }

  function filteredRows() {
    const flow = window.DOMINIUS_FLIGHT_DATA.FLOW;
    const f = state.filter;
    const q = f.search.toLowerCase();
    return flow.filter((row) => {
      if (f.family !== "all" && row.family !== f.family) return false;
      if (f.line !== "all" && row.line !== f.line) return false;
      const bars = state.bars.filter((b) => b.processId === row.id);
      if (f.status !== "all") {
        const ok = bars.some((b) => barStatus(b, state.now).toLowerCase() === f.status);
        if (!ok) return false;
      }
      if (f.shift !== "all" && !bars.some((b) => b.shift === f.shift)) return false;
      if (q) {
        const hit =
          row.name.toLowerCase().includes(q) ||
          row.code.toLowerCase().includes(q) ||
          bars.some(
            (b) =>
              b.equipment.toLowerCase().includes(q) ||
              b.operator.toLowerCase().includes(q) ||
              b.wo.toLowerCase().includes(q) ||
              b.material.toLowerCase().includes(q)
          );
        if (!hit) return false;
      }
      return true;
    });
  }

  function timeToX(t, viewW) {
    const ppm = state.pxPerMin;
    const centerX = viewW / 2;
    return centerX + ((t - state.centerTime) / 60000) * ppm;
  }

  function xToTime(x, viewW) {
    const ppm = state.pxPerMin;
    const centerX = viewW / 2;
    return state.centerTime + ((x - centerX) / ppm) * 60000;
  }

  function render(mainEl) {
    destroy();
    state = initState();
    mainEl.classList.add("mgmt-main", "fw-main");
    mainEl.innerHTML = `
      <div class="fw-root" id="fwRoot">
        <div class="fw-toolbar">
          <div class="fw-title">
            <span class="page-hero-icon" style="background:#2E7D32">${ico("calendar")}</span>
            <div>
              <h1>Flight Watch</h1>
              <p>Live Operations Timeline · MRF process control center</p>
            </div>
          </div>
          <div class="fw-tools">
            <label class="fw-auto"><input type="checkbox" id="fwAuto" checked /> Auto-center</label>
            <div class="fw-zoom">
              <button type="button" id="fwZoomOut" title="Zoom out">−</button>
              <select id="fwScale"></select>
              <button type="button" id="fwZoomIn" title="Zoom in">+</button>
            </div>
            <button type="button" class="btn" id="fwNow">Snap to Now</button>
            <div class="search-mini fw-search">${ico("search")}<input id="fwSearch" type="search" placeholder="Search process, WO, equipment…" /></div>
            <select id="fwFamily"><option value="all">All families</option></select>
            <select id="fwLine"><option value="all">All lines</option></select>
            <select id="fwStatus">
              <option value="all">All statuses</option>
              <option value="running">Running</option>
              <option value="scheduled">Scheduled</option>
              <option value="overdue">Overdue</option>
              <option value="completed">Completed</option>
            </select>
            <select id="fwShift"><option value="all">All shifts</option><option>Day</option><option>Swing</option></select>
          </div>
        </div>
        <div class="fw-alerts" id="fwAlerts"></div>
        <div class="fw-board" id="fwBoard">
          <div class="fw-scale-sticky">
            <div class="fw-corner">Process / Stage</div>
            <div class="fw-scale" id="fwScaleRow"></div>
          </div>
          <div class="fw-scroll" id="fwScroll">
            <div class="fw-labels" id="fwLabels"></div>
            <div class="fw-canvas-wrap" id="fwCanvasWrap">
              <canvas id="fwDepCanvas"></canvas>
              <div class="fw-rows" id="fwRows"></div>
              <div class="fw-now-line" id="fwNowLine">
                <div class="fw-now-badge">
                  <span>Now · New York (ET)</span>
                  <strong id="fwNowText">--:--:-- ET</strong>
                  <em id="fwNowDay"></em>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="fw-legend-bar">
          <span><i class="fw-swatch gray"></i> Completed</span>
          <span><i class="fw-swatch green"></i> Running (now)</span>
          <span><i class="fw-swatch blue"></i> Scheduled</span>
          <span><i class="fw-swatch red"></i> Overdue / open</span>
          <span class="muted">Right-click past bars for actions · Drag timeline to pan · Wheel to zoom</span>
        </div>
      </div>
      <div class="side-panel hidden" id="fwPanel"></div>
      <div class="side-backdrop hidden" id="fwBackdrop"></div>
      <div class="fw-ctx hidden" id="fwCtx"></div>
      <div class="fw-tip hidden" id="fwTip"></div>
    `;
    root = mainEl;
    fillFilters();
    bind();
    paint();
    tickTimer = setInterval(onTick, 1000);
  }

  function destroy() {
    if (tickTimer) clearInterval(tickTimer);
    if (rafId) cancelAnimationFrame(rafId);
    tickTimer = null;
    root = null;
  }

  function fillFilters() {
    const fam = [...new Set(window.DOMINIUS_FLIGHT_DATA.FLOW.map((x) => x.family))];
    const lines = [...new Set(window.DOMINIUS_FLIGHT_DATA.FLOW.map((x) => x.line))];
    const sf = root.querySelector("#fwScale");
    window.DOMINIUS_FLIGHT_DATA.scales.forEach((s, i) => {
      const o = document.createElement("option");
      o.value = i;
      o.textContent = s.label;
      if (i === state.scaleIdx) o.selected = true;
      sf.appendChild(o);
    });
    const ff = root.querySelector("#fwFamily");
    fam.forEach((f) => {
      const o = document.createElement("option");
      o.value = f;
      o.textContent = f;
      ff.appendChild(o);
    });
    const lf = root.querySelector("#fwLine");
    lines.forEach((f) => {
      const o = document.createElement("option");
      o.value = f;
      o.textContent = f;
      lf.appendChild(o);
    });
  }

  function bind() {
    root.querySelector("#fwZoomIn").onclick = () => zoom(1);
    root.querySelector("#fwZoomOut").onclick = () => zoom(-1);
    root.querySelector("#fwScale").onchange = (e) => {
      state.scaleIdx = +e.target.value;
      state.pxPerMin = window.DOMINIUS_FLIGHT_DATA.scales[state.scaleIdx].pxPerMin;
      paint();
    };
    root.querySelector("#fwNow").onclick = () => {
      state.centerTime = state.now;
      state.autoScroll = true;
      root.querySelector("#fwAuto").checked = true;
      paint();
    };
    root.querySelector("#fwAuto").onchange = (e) => {
      state.autoScroll = e.target.checked;
      if (state.autoScroll) state.centerTime = state.now;
      paint();
    };
    root.querySelector("#fwSearch").oninput = (e) => {
      state.filter.search = e.target.value;
      paint();
    };
    root.querySelector("#fwFamily").onchange = (e) => {
      state.filter.family = e.target.value;
      paint();
    };
    root.querySelector("#fwLine").onchange = (e) => {
      state.filter.line = e.target.value;
      paint();
    };
    root.querySelector("#fwStatus").onchange = (e) => {
      state.filter.status = e.target.value;
      paint();
    };
    root.querySelector("#fwShift").onchange = (e) => {
      state.filter.shift = e.target.value;
      paint();
    };
    root.querySelector("#fwBackdrop").onclick = closePanel;

    const wrap = root.querySelector("#fwCanvasWrap");
    const scroll = root.querySelector("#fwScroll");
    // Zoom only with Ctrl/Meta + wheel; normal wheel = vertical scroll of all 25 rows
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
    // Also allow zoom on board with ctrl; vertical scroll works natively on #fwScroll

    // pan drag
    wrap.addEventListener("mousedown", (e) => {
      if (e.button !== 0 || e.target.closest(".fw-bar")) return;
      state.dragging = true;
      state.dragX = e.clientX;
      state.dragCenter = state.centerTime;
      state.autoScroll = false;
      root.querySelector("#fwAuto").checked = false;
      wrap.classList.add("dragging");
    });
    window.addEventListener("mousemove", onPanMove);
    window.addEventListener("mouseup", () => {
      state.dragging = false;
      wrap.classList.remove("dragging");
    });

    // touch pan/zoom simple
    let touchX = null;
    wrap.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length === 1) {
          touchX = e.touches[0].clientX;
          state.dragCenter = state.centerTime;
          state.autoScroll = false;
        }
      },
      { passive: true }
    );
    wrap.addEventListener(
      "touchmove",
      (e) => {
        if (touchX == null || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - touchX;
        const viewW = wrap.clientWidth;
        state.centerTime = state.dragCenter - (dx / state.pxPerMin) * 60000;
        paint();
      },
      { passive: true }
    );
    wrap.addEventListener("touchend", () => {
      touchX = null;
    });

    document.addEventListener("click", hideCtx);
  }

  function onPanMove(e) {
    if (!state || !state.dragging) return;
    const wrap = root && root.querySelector("#fwCanvasWrap");
    if (!wrap) return;
    const dx = e.clientX - state.dragX;
    state.centerTime = state.dragCenter - (dx / state.pxPerMin) * 60000;
    paint();
  }

  function zoom(dir) {
    const scales = window.DOMINIUS_FLIGHT_DATA.scales;
    state.scaleIdx = Math.max(0, Math.min(scales.length - 1, state.scaleIdx - dir));
    state.pxPerMin = scales[state.scaleIdx].pxPerMin;
    const sel = root.querySelector("#fwScale");
    if (sel) sel.value = state.scaleIdx;
    paint();
  }

  function onTick() {
    if (!root || !state) return;
    // Always real system clock; UI labels use US Eastern (New York)
    state.now = nowMs();
    if (state.autoScroll) state.centerTime = state.now;
    state.bars.forEach((b) => {
      b.progress = liveProgress(b, state.now);
    });
    paint(true);
  }

  function buildScaleHtml(viewW) {
    const spanMin = viewW / state.pxPerMin;
    const startT = state.centerTime - (spanMin / 2) * 60000;
    const endT = state.centerTime + (spanMin / 2) * 60000;
    const stepMin = pickStep(state.pxPerMin);

    // Align ticks to step boundaries (UTC ms is fine; labels are ET)
    let t = Math.floor(startT / (stepMin * 60000)) * stepMin * 60000;

    // Day bands
    const days = [];
    let cursor = startT;
    while (cursor < endT) {
      const key = dayKeyET(cursor);
      const nextMidnightGuess = cursor + 60 * 60000;
      // find end of this ET day within range by scanning hour steps
      let dayEnd = cursor;
      while (dayEnd < endT && dayKeyET(dayEnd) === key) dayEnd += 30 * 60000;
      dayEnd = Math.min(dayEnd, endT);
      const x1 = timeToX(cursor, viewW);
      const x2 = timeToX(dayEnd, viewW);
      days.push({ key, label: fmtDayLabel(cursor), x1, w: Math.max(0, x2 - x1) });
      cursor = dayEnd;
    }
    // merge consecutive same key
    const dayBands = [];
    days.forEach((d) => {
      const last = dayBands[dayBands.length - 1];
      if (last && last.key === d.key) last.w = d.x1 + d.w - last.x1;
      else dayBands.push({ ...d });
    });

    let dayHtml = dayBands
      .map((d) => {
        if (d.w < 36) return "";
        return `<span class="fw-day-band" style="left:${d.x1}px;width:${d.w}px"><span>${esc(d.label)}</span></span>`;
      })
      .join("");

    let hourHtml = "";
    t = Math.floor(startT / (stepMin * 60000)) * stepMin * 60000;
    while (t <= endT) {
      const x = timeToX(t, viewW);
      const p = etParts(t);
      const isMidnight = p.hour === "12" && p.dayPeriod && p.dayPeriod.toLowerCase().startsWith("a") && p.minute === "00";
      const isNoon = p.hour === "12" && p.dayPeriod && p.dayPeriod.toLowerCase().startsWith("p") && p.minute === "00";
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

  function paint(light) {
    if (!root || !state) return;
    // Keep now synchronized even if paint called outside tick
    state.now = nowMs();
    const rows = filteredRows();
    const wrap = root.querySelector("#fwCanvasWrap");
    const labels = root.querySelector("#fwLabels");
    const rowsEl = root.querySelector("#fwRows");
    const scaleRow = root.querySelector("#fwScaleRow");
    const viewW = wrap.clientWidth || 800;
    const contentH = Math.max(rows.length * ROW_H, 1);

    const pNow = etParts(state.now);
    root.querySelector("#fwNowText").textContent = fmtTime(state.now);
    const dayEl = root.querySelector("#fwNowDay");
    if (dayEl) dayEl.textContent = `${pNow.weekday}, ${pNow.month} ${pNow.day}`;
    paintAlerts();

    scaleRow.innerHTML = buildScaleHtml(viewW);

    let labHtml = "";
    let rowHtml = "";
    rows.forEach((row, idx) => {
      const y = idx * ROW_H;
      labHtml += `<div class="fw-lab" style="height:${ROW_H}px;top:${y}px">
        <span class="fw-lab-ico">${ico(row.icon)}</span>
        <span><b>${esc(row.code)}</b><br/>${esc(row.name)}</span>
      </div>`;
      const bars = state.bars.filter((b) => b.processId === row.id);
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
        barsHtml += `<div class="fw-bar ${col}" data-id="${esc(b.id)}" style="left:${x1}px;width:${w}px;top:10px;height:${ROW_H - 20}px">
          <span class="fw-bar-ico">${ico(b.icon)}</span>
          <span class="fw-bar-txt"><strong>${esc(b.name)}</strong> · ${hours}h · ${pct}% · ${esc(st)}</span>
          <i class="fw-bar-fill" style="width:${pct}%"></i>
        </div>`;
      });
      rowHtml += `<div class="fw-row" data-pid="${row.id}" style="height:${ROW_H}px;top:${y}px">${barsHtml}</div>`;
    });
    labels.innerHTML = labHtml;
    labels.style.height = contentH + "px";
    rowsEl.innerHTML = rowHtml;
    rowsEl.style.height = contentH + "px";
    rowsEl.style.width = viewW + "px";
    wrap.style.height = contentH + "px";

    // Red line = real system "now", positioned on the time axis (ET labels)
    const nowLine = root.querySelector("#fwNowLine");
    const nowX = timeToX(state.now, viewW);
    nowLine.style.left = nowX + "px";
    nowLine.style.height = contentH + "px";
    nowLine.style.display = nowX < -20 || nowX > viewW + 20 ? "none" : "block";

    drawDeps(rows, viewW, contentH);

    // bind bar events
    rowsEl.querySelectorAll(".fw-bar").forEach((el) => {
      el.onmouseenter = (ev) => showTip(el.getAttribute("data-id"), ev);
      el.onmousemove = (ev) => moveTip(ev);
      el.onmouseleave = hideTip;
      el.onclick = (ev) => {
        ev.stopPropagation();
        openPanel(el.getAttribute("data-id"));
      };
      el.oncontextmenu = (ev) => {
        ev.preventDefault();
        openCtx(el.getAttribute("data-id"), ev);
      };
    });
  }

  function pickStep(ppm) {
    if (ppm >= 6) return 5;
    if (ppm >= 2.5) return 15;
    if (ppm >= 1.2) return 30;
    if (ppm >= 0.5) return 60;
    if (ppm >= 0.2) return 180;
    if (ppm >= 0.08) return 360;
    if (ppm >= 0.02) return 1440;
    return 10080;
  }

  function drawDeps(rows, viewW, viewH) {
    const canvas = root.querySelector("#fwDepCanvas");
    const dpr = window.devicePixelRatio || 1;
    canvas.width = viewW * dpr;
    canvas.height = viewH * dpr;
    canvas.style.width = viewW + "px";
    canvas.style.height = viewH + "px";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);
    ctx.strokeStyle = "rgba(46,125,50,0.35)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);

    const rowIndex = {};
    rows.forEach((r, i) => {
      rowIndex[r.id] = i;
    });

    state.bars.forEach((b) => {
      if (!b.dependsOn) return;
      const parent = state.bars.find((x) => x.id === b.dependsOn);
      if (!parent) return;
      const ri = rowIndex[b.processId];
      const rj = rowIndex[parent.processId];
      if (ri == null || rj == null) return;
      const ps = parent.actualStart || parent.plannedStart;
      const pe = parent.plannedEnd;
      const cs = b.actualStart || b.plannedStart;
      const x1 = timeToX(pe, viewW);
      const y1 = rj * ROW_H + ROW_H / 2;
      const x2 = timeToX(cs, viewW);
      const y2 = ri * ROW_H + ROW_H / 2;
      if ((x1 < -50 && x2 < -50) || (x1 > viewW + 50 && x2 > viewW + 50)) return;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(x1 + 20, y1, x2 - 20, y2, x2, y2);
      ctx.stroke();
    });
    ctx.setLineDash([]);
  }

  function paintAlerts() {
    const el = root.querySelector("#fwAlerts");
    const now = state.now;
    const overdue = state.bars.filter((b) => barColor(b, now) === "red");
    const running = state.bars.filter((b) => barColor(b, now) === "green");
    const alerts = [];
    overdue.slice(0, 4).forEach((b) => {
      const delay = Math.round((now - b.plannedEnd) / 60000);
      alerts.push(`<span class="fw-al red">▼ Overdue ${esc(b.name)} +${delay}m · ${esc(b.equipment)}</span>`);
    });
    if (running.length) alerts.push(`<span class="fw-al green">▲ ${running.length} processes running</span>`);
    const bottlenecks = overdue.length >= 3 ? `<span class="fw-al yellow">■ Bottleneck risk: ${overdue.length} open delays</span>` : "";
    el.innerHTML = alerts.join("") + bottlenecks;
  }

  function getBar(id) {
    return state.bars.find((b) => b.id === id);
  }

  function showTip(id, ev) {
    const b = getBar(id);
    if (!b) return;
    const now = state.now;
    const s = b.actualStart || b.plannedStart;
    const delay = Math.max(0, Math.round((now - b.plannedEnd) / 60000));
    const remain = Math.max(0, Math.round((b.plannedEnd - now) / 60000));
    const tip = root.querySelector("#fwTip");
    tip.classList.remove("hidden");
    tip.innerHTML = `
      <strong>${esc(b.name)}</strong> (${esc(b.code)})<br/>
      Status: <b class="c-${barColor(b, now)}">${esc(barStatus(b, now))}</b><br/>
      Planned: ${esc(fmtHM(b.plannedStart))} – ${esc(fmtHM(b.plannedEnd))}<br/>
      Actual start: ${b.actualStart ? esc(fmtHM(b.actualStart)) : "—"}<br/>
      Delay: ${barColor(b, now) === "red" ? delay + " min" : "0"} · Remaining: ${remain} min<br/>
      Equipment: ${esc(b.equipment)} · WO: ${esc(b.wo)}<br/>
      Supervisor: ${esc(b.supervisor)} · Operator: ${esc(b.operator)}<br/>
      Notes: ${esc(b.notes)}
    `;
    moveTip(ev);
  }
  function moveTip(ev) {
    const tip = root.querySelector("#fwTip");
    if (!tip || tip.classList.contains("hidden")) return;
    tip.style.left = Math.min(window.innerWidth - 280, ev.clientX + 14) + "px";
    tip.style.top = Math.min(window.innerHeight - 160, ev.clientY + 14) + "px";
  }
  function hideTip() {
    root.querySelector("#fwTip")?.classList.add("hidden");
  }

  function openCtx(id, ev) {
    const b = getBar(id);
    if (!b) return;
    const now = state.now;
    const isPast = (b.actualStart || b.plannedStart) < now;
    const menu = root.querySelector("#fwCtx");
    if (!isPast) {
      window.DOMINIUS?.toast?.("Only past bars can be edited manually");
      return;
    }
    menu.classList.remove("hidden");
    menu.style.left = ev.clientX + "px";
    menu.style.top = ev.clientY + "px";
    menu.innerHTML = `
      <button data-a="completed">Mark as completed</button>
      <button data-a="cancelled">Mark as cancelled</button>
      <button data-a="delayed">Mark as delayed</button>
      <button data-a="note">Add observation</button>
      <button data-a="incident">Add incident</button>
      <button data-a="photo">Add photograph</button>
      <button data-a="owner">Assign responsible</button>
      <button data-a="close">Close process</button>
    `;
    menu.querySelectorAll("button").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        applyAction(b, btn.getAttribute("data-a"));
        hideCtx();
        paint();
      };
    });
  }
  function hideCtx() {
    root?.querySelector("#fwCtx")?.classList.add("hidden");
  }

  function applyAction(b, a) {
    if (a === "completed" || a === "close") {
      b.closed = true;
      b.manualStatus = "completed";
      b.actualEnd = state.now;
      b.progress = 100;
      window.DOMINIUS?.toast?.(`${b.code} marked completed`);
    } else if (a === "cancelled") {
      b.closed = true;
      b.manualStatus = "cancelled";
      window.DOMINIUS?.toast?.(`${b.code} cancelled`);
    } else if (a === "delayed") {
      b.closed = false;
      b.manualStatus = "delayed";
      window.DOMINIUS?.toast?.(`${b.code} marked delayed`);
    } else if (a === "note") {
      const t = prompt("Observation:", b.notes || "");
      if (t != null) b.notes = t;
    } else if (a === "incident") {
      const t = prompt("Incident:", "");
      if (t) b.incidents.push(t);
    } else if (a === "photo") {
      b.photos = (b.photos || 0) + 1;
      window.DOMINIUS?.toast?.("Photograph slot added");
    } else if (a === "owner") {
      const t = prompt("Responsible operator:", b.operator);
      if (t) b.operator = t;
    }
  }

  function openPanel(id) {
    const b = getBar(id);
    if (!b) return;
    const now = state.now;
    const panel = root.querySelector("#fwPanel");
    const bd = root.querySelector("#fwBackdrop");
    panel.classList.remove("hidden");
    bd.classList.remove("hidden");
    const delay = Math.max(0, Math.round((now - b.plannedEnd) / 60000));
    const remain = Math.max(0, Math.round((b.plannedEnd - now) / 60000));
    const col = barColor(b, now);
    panel.innerHTML = `
      <div class="side-head">
        <div>
          <div class="side-code">${ico(b.icon)} ${esc(b.code)} · ${esc(b.family)}</div>
          <h2>${esc(b.name)}</h2>
        </div>
        <button type="button" class="icon-btn" id="fwCloseP">${ico("chevronRight")}</button>
      </div>
      <div class="side-body">
        <span class="risk-badge ${col === "gray" ? "green" : col}">${esc(barStatus(b, now))}</span>
        <div class="side-grid" style="margin-top:10px">
          <div class="side-stat"><span>Planned start</span><strong>${esc(fmtTime(b.plannedStart))}</strong></div>
          <div class="side-stat"><span>Planned end</span><strong>${esc(fmtTime(b.plannedEnd))}</strong></div>
          <div class="side-stat"><span>Actual start</span><strong>${b.actualStart ? esc(fmtTime(b.actualStart)) : "—"}</strong></div>
          <div class="side-stat"><span>Actual end</span><strong>${b.actualEnd ? esc(fmtTime(b.actualEnd)) : "—"}</strong></div>
          <div class="side-stat"><span>Delay</span><strong>${col === "red" ? delay + " min" : "0 min"}</strong></div>
          <div class="side-stat"><span>Remaining</span><strong>${remain} min</strong></div>
          <div class="side-stat"><span>Progress</span><strong>${liveProgress(b, now)}%</strong></div>
          <div class="side-stat"><span>Duration</span><strong>${durMin(b.plannedStart, b.plannedEnd)} min</strong></div>
        </div>
        <h3>Resources</h3>
        <ul class="side-list">
          <li>Equipment: ${esc(b.equipment)}</li>
          <li>Supervisor: ${esc(b.supervisor)}</li>
          <li>Operator: ${esc(b.operator)}</li>
          <li>Work Order: ${esc(b.wo)}</li>
          <li>Material: ${esc(b.material)}</li>
          <li>Line: ${esc(b.line)} · Shift: ${esc(b.shift)}</li>
        </ul>
        <h3>Observations</h3>
        <p>${esc(b.notes)}</p>
        <h3>Incidents</h3>
        <ul class="side-list">${(b.incidents || []).map((i) => `<li>${esc(i)}</li>`).join("") || "<li>None</li>"}</ul>
        <h3>Photographs / docs</h3>
        <p class="muted">${b.photos || 0} photo(s) attached · link manuals in Documentation module</p>
        <h3>Linked KPIs</h3>
        <div class="chip-row">
          <span class="chip accent">Availability</span>
          <span class="chip accent">OEE</span>
          <span class="chip accent">Lost Hours</span>
        </div>
        <div class="side-actions">
          <button type="button" class="btn btn-primary" id="fwMarkDone">Mark completed</button>
          <button type="button" class="btn" id="fwMarkDelay">Mark delayed</button>
        </div>
      </div>`;
    panel.querySelector("#fwCloseP").onclick = closePanel;
    panel.querySelector("#fwMarkDone").onclick = () => {
      applyAction(b, "completed");
      paint();
      openPanel(id);
    };
    panel.querySelector("#fwMarkDelay").onclick = () => {
      applyAction(b, "delayed");
      paint();
      openPanel(id);
    };
  }

  function closePanel() {
    root?.querySelector("#fwPanel")?.classList.add("hidden");
    root?.querySelector("#fwBackdrop")?.classList.add("hidden");
  }

  function renderModuleHome(mainEl) {
    mainEl.classList.add("mgmt-main");
    mainEl.innerHTML = `
      <div class="main-inner">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#2E7D32">${ico("engineering")}</span>
            <div>
              <h1 class="page-title">Maintenance Engineering</h1>
              <p class="page-subtitle">Flight Watch live operations control center</p>
            </div>
          </div>
        </div>
        <div class="module-grid">
          <button type="button" class="module-card" id="goFw">
            <span class="num" style="background:#2E7D32"><span class="num-ico">${ico("calendar")}</span></span>
            <h3>Flight Watch</h3>
            <p>Real-time process timeline from receiving to shipping — OCC style</p>
            <div class="foot"><span>Live Gantt</span><span class="foot-go">Open ${ico("arrowRight")}</span></div>
          </button>
        </div>
      </div>`;
    mainEl.querySelector("#goFw").onclick = () => window.DOMINIUS?.openSubmodule("m02", "m02-s01");
    return true;
  }

  window.DOMINIUS_FLIGHT_WATCH = {
    render: (subId, el) => {
      if (subId !== "m02-s01") return false;
      render(el);
      // relayout after show
      requestAnimationFrame(() => paint());
      window.addEventListener("resize", () => paint());
      return true;
    },
    renderModuleHome,
    destroy,
  };
})();
