/**
 * DOMINIUS — Flight Watch seed (MRF live operations)
 * English only · staircase batches · min 1h · avg ~3h
 */
(function () {
  "use strict";

  const FLOW = [
    { id: "P01", code: "FW-01", name: "Waste Receiving", icon: "warehouse", line: "Infeed", family: "Receiving", material: "Single Stream" },
    { id: "P02", code: "FW-02", name: "Weighing", icon: "reliability", line: "Infeed", family: "Receiving", material: "Single Stream" },
    { id: "P03", code: "FW-03", name: "Unloading", icon: "production", line: "Infeed", family: "Receiving", material: "Single Stream" },
    { id: "P04", code: "FW-04", name: "Feeding", icon: "line", line: "Infeed", family: "Conveyors", material: "Single Stream" },
    { id: "P05", code: "FW-05", name: "Hopper Buffer", icon: "components", line: "Infeed", family: "Conveyors", material: "Mixed" },
    { id: "P06", code: "FW-06", name: "Metering", icon: "predictive", line: "Primary", family: "Conveyors", material: "Mixed" },
    { id: "P07", code: "FW-07", name: "Conveyors", icon: "line", line: "Primary", family: "Conveyors", material: "Mixed" },
    { id: "P08", code: "FW-08", name: "Bag Breaker", icon: "corrective", line: "Primary", family: "Separation", material: "Bags" },
    { id: "P09", code: "FW-09", name: "Trommel", icon: "engineering", line: "Primary", family: "Separation", material: "Fines/Overs" },
    { id: "P10", code: "FW-10", name: "OCC Screen", icon: "layers", line: "Fiber", family: "Separation", material: "OCC" },
    { id: "P11", code: "FW-11", name: "Fiber Screen", icon: "layers", line: "Fiber", family: "Separation", material: "Mixed Paper" },
    { id: "P12", code: "FW-12", name: "Glass Breaker", icon: "corrosion", line: "Glass", family: "Separation", material: "Glass" },
    { id: "P13", code: "FW-13", name: "Disc Screen", icon: "grid", line: "Primary", family: "Separation", material: "Containers" },
    { id: "P14", code: "FW-14", name: "Ballistic Separator", icon: "ops", line: "Primary", family: "Separation", material: "2D/3D" },
    { id: "P15", code: "FW-15", name: "Magnetic Separation", icon: "bolt", line: "Metal", family: "Separation", material: "Ferrous" },
    { id: "P16", code: "FW-16", name: "Eddy Current", icon: "spark", line: "Metal", family: "Separation", material: "Aluminum" },
    { id: "P17", code: "FW-17", name: "Optical Sorting Pellenc ST", icon: "digital", line: "Optical", family: "Separation", material: "Plastics/Fiber" },
    { id: "P18", code: "FW-18", name: "Manual Quality Control", icon: "qc", line: "QC", family: "Operators", material: "Product" },
    { id: "P19", code: "FW-19", name: "Plastic Recovery", icon: "components", line: "Plastics", family: "Recovery", material: "PET/HDPE" },
    { id: "P20", code: "FW-20", name: "Metal Recovery", icon: "workshop", line: "Metal", family: "Recovery", material: "Steel/Al" },
    { id: "P21", code: "FW-21", name: "Baling", icon: "production", line: "Baling", family: "Packaging", material: "Bales" },
    { id: "P22", code: "FW-22", name: "Automatic Wire Tie", icon: "tools", line: "Baling", family: "Packaging", material: "Bales" },
    { id: "P23", code: "FW-23", name: "Bale Transport", icon: "arrowRight", line: "Baling", family: "Logistics", material: "Bales" },
    { id: "P24", code: "FW-24", name: "Storage", icon: "warehouse", line: "Storage", family: "Logistics", material: "Bales" },
    { id: "P25", code: "FW-25", name: "Shipping", icon: "ops", line: "Shipping", family: "Logistics", material: "Outbound" },
  ];

  /** Minutes: min 60, average ~180 (3h) */
  const DURATIONS_MIN = [
    120, 60, 150, 180, 90, 210, 240, 180, 300, 150,
    210, 120, 180, 240, 90, 150, 270, 180, 240, 150,
    210, 60, 120, 300, 180,
  ]; // sum/25 = 177.6 ≈ 3h

  const SUPERVISORS = ["M. Torres", "J. Alvarez", "S. Kim", "A. Brooks"];
  const OPERATORS = ["R. Diaz", "L. Chen", "P. Singh", "K. Walsh", "N. Ortega", "C. Reed"];
  const EQUIPMENT = {
    P01: "Tip Floor A", P02: "Truck Scale-01", P03: "Dock Bay 2", P04: "RCV-CV-01", P05: "HOP-BUF-01",
    P06: "MET-CV-01", P07: "XFR-CV Network", P08: "BB-01", P09: "TRM-01", P10: "OCC-01",
    P11: "FIB-01", P12: "GLS-01", P13: "DSC-01", P14: "BAL-SEP-01", P15: "MAG-OVB-01",
    P16: "ECS-01", P17: "OS-Mistral-01/02", P18: "QC Station Row B", P19: "PLS Line 1", P20: "MET Line 1",
    P21: "BAL-01", P22: "WIRE-TIE-01", P23: "BALE-CV-01", P24: "Bale Yard West", P25: "Dock 4-6",
  };

  /**
   * Staircase batch:
   * - start[i] increases (process order)
   * - end[i] increases (no activity ends after the next one ends)
   * - overlap: start[i+1] < end[i]
   */
  function buildStaircaseBatch(batchStartMs, batchTag, nowMs) {
    const bars = [];
    let start = batchStartMs;
    let prevEnd = null;

    FLOW.forEach((step, i) => {
      const dur = Math.max(60, DURATIONS_MIN[i] || 180) * 60000;
      if (i > 0) {
        // lag ~40–55% of previous duration → clear overlap, staircase
        const prevDur = Math.max(60, DURATIONS_MIN[i - 1] || 180) * 60000;
        const lag = Math.round(prevDur * (0.42 + (i % 5) * 0.02));
        start = bars[i - 1].plannedStart + lag;
      }
      let end = start + dur;
      // enforce end after previous end (staircase finish order)
      if (prevEnd != null && end <= prevEnd) {
        end = prevEnd + 20 * 60000; // at least 20 min after previous finish
      }
      prevEnd = end;

      const id = step.id + "-" + batchTag;
      const isPastEnd = end < nowMs;
      const isFutureStart = start > nowMs;
      const touchesNow = start <= nowMs && nowMs <= end;

      // Default close completed past bars (gray); leave open only if user marks red later
      let closed = isPastEnd && !touchesNow;
      let manualStatus = closed ? "completed" : null;
      let actualEnd = closed ? end : null;
      let actualStart = isFutureStart ? null : start;

      bars.push({
        id,
        processId: step.id,
        batch: batchTag,
        code: step.code,
        name: step.name,
        icon: step.icon,
        line: step.line,
        family: step.family,
        material: step.material,
        equipment: EQUIPMENT[step.id],
        supervisor: SUPERVISORS[i % SUPERVISORS.length],
        operator: OPERATORS[i % OPERATORS.length],
        plannedStart: start,
        plannedEnd: end,
        actualStart,
        actualEnd,
        closed,
        manualStatus,
        progress: 0,
        wo: "WO-" + batchTag + "-" + (100 + i),
        notes: "Process step " + (i + 1) + "/25 · Batch " + batchTag,
        incidents: [],
        photos: 0,
        dependsOn: i === 0 ? null : FLOW[i - 1].id + "-" + batchTag,
        shift: "Day",
      });
    });
    return bars;
  }

  function buildBars(nowMs) {
    // Batch A: staircase centered so "now" hits mid-process (~ step 8–12)
    // Total chain ~ start to last end ≈ sum of lags + last dur ≈ 25–40h; place so now is mid
    const batchAStart = nowMs - 18 * 3600000; // started 18h ago → several running/past/future in staircase
    const batchA = buildStaircaseBatch(batchAStart, "A", nowMs);
    // Batch B: new full process starting 25 hours after batch A starts
    const batchBStart = batchAStart + 25 * 3600000;
    const batchB = buildStaircaseBatch(batchBStart, "B", nowMs);
    return batchA.concat(batchB);
  }

  window.DOMINIUS_FLIGHT_DATA = {
    FLOW,
    SUPERVISORS,
    OPERATORS,
    EQUIPMENT,
    DURATIONS_MIN,
    buildBars,
    buildStaircaseBatch,
    scales: [
      { id: "min", label: "Minutes", pxPerMin: 4 },
      { id: "15m", label: "15 min", pxPerMin: 1.5 },
      { id: "30m", label: "30 min", pxPerMin: 0.9 },
      { id: "hour", label: "Hours", pxPerMin: 0.55 },
      { id: "shift", label: "Shift", pxPerMin: 0.22 },
      { id: "day", label: "Day", pxPerMin: 0.08 },
      { id: "week", label: "Week", pxPerMin: 0.018 },
      { id: "month", label: "Month", pxPerMin: 0.005 },
    ],
  };
})();
