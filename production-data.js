/**
 * DOMINIUS — Production Control seed (English)
 * Work Tracking · Technician Assignment · Progress · Release · Area Coordination · Priority
 */
(function () {
  "use strict";

  const TECHS = [
    { id: "T01", name: "J. Rivera", shift: "Day", skills: ["Mechanical", "Hydraulics"], load: 88, scoreBase: 92 },
    { id: "T02", name: "A. Chen", shift: "Day", skills: ["Electrical", "PLC"], load: 72, scoreBase: 90 },
    { id: "T03", name: "M. Ortiz", shift: "Day", skills: ["Optical", "Pneumatics"], load: 80, scoreBase: 94 },
    { id: "T04", name: "S. Patel", shift: "Day", skills: ["PdM", "Mechanical"], load: 65, scoreBase: 88 },
    { id: "T05", name: "L. Brooks", shift: "Swing", skills: ["Hydraulics", "Safety"], load: 90, scoreBase: 91 },
    { id: "T06", name: "R. Diaz", shift: "Swing", skills: ["Mechanical", "Conveyors"], load: 95, scoreBase: 82 },
    { id: "T07", name: "K. Walsh", shift: "Night", skills: ["Electrical", "Safety"], load: 60, scoreBase: 85 },
    { id: "T09", name: "C. Reed", shift: "Day", skills: ["Optical", "PLC"], load: 78, scoreBase: 95 },
  ];

  const LINES = ["Infeed", "Primary", "Optical", "Metal", "Baling", "Utilities", "Plant-wide"];

  const WOS = [
    { id: "WO-6201", title: "Baler HPU filter & seal service", asset: "MRF-21-BAL-PL3-001", line: "Baling", type: "PM", priority: "Critical", crit: "red", status: "In Progress", progress: 55, techId: "T01", plannedH: 4, actualH: 2.2, slaH: 6, blocked: false, materials: true, tools: true, safety: true, release: "released", impactTph: 45, phase: "Execution", notes: "Hydraulic pressure stable" },
    { id: "WO-6202", title: "Optical sorter window clean + image QA", asset: "MRF-17-OS-MISP-001", line: "Optical", type: "INSP", priority: "Critical", crit: "red", status: "In Progress", progress: 70, techId: "T03", plannedH: 2.5, actualH: 1.8, slaH: 4, blocked: false, materials: true, tools: true, safety: true, release: "released", impactTph: 80, phase: "Testing", notes: "Image quality recovering" },
    { id: "WO-6203", title: "Main incline belt tracking repair", asset: "MRF-04-FED-RCV-001", line: "Infeed", type: "CM", priority: "High", crit: "yellow", status: "Blocked", progress: 30, techId: "T06", plannedH: 3, actualH: 2.5, slaH: 8, blocked: true, blockReason: "Awaiting belt stock BLT-EP-1200", materials: false, tools: true, safety: true, release: "released", impactTph: 120, phase: "Wait parts", notes: "Line slowed 15%" },
    { id: "WO-6204", title: "Trommel vibration route + trunnion check", asset: "MRF-09-SCR-TRM-001", line: "Primary", type: "PdM", priority: "High", crit: "red", status: "Planned", progress: 0, techId: "T04", plannedH: 3, actualH: 0, slaH: 12, blocked: false, materials: true, tools: true, safety: true, release: "ready", impactTph: 60, phase: "Not started", notes: "" },
    { id: "WO-6205", title: "MCC IR anomaly follow-up", asset: "MRF-28-ELE-MCC-001", line: "Utilities", type: "PdM", priority: "High", crit: "yellow", status: "In Progress", progress: 40, techId: "T02", plannedH: 3, actualH: 1.2, slaH: 10, blocked: false, materials: true, tools: true, safety: true, release: "released", impactTph: 0, phase: "Diagnosis", notes: "Bucket B12 elevated" },
    { id: "WO-6206", title: "Wire-tie cutter replacement", asset: "MRF-22-BAL-WTR-001", line: "Baling", type: "CM", priority: "Medium", crit: "yellow", status: "Paused", progress: 50, techId: "T05", plannedH: 2, actualH: 1.0, slaH: 16, blocked: false, materials: true, tools: false, safety: true, release: "released", impactTph: 30, phase: "Wait tools", notes: "Torque wrench still checked out" },
    { id: "WO-6207", title: "ECS ferro protection interlock test", asset: "MRF-16-ECS-ECS-001", line: "Metal", type: "PM", priority: "Critical", crit: "red", status: "Planned", progress: 0, techId: null, plannedH: 3, actualH: 0, slaH: 8, blocked: false, materials: false, tools: true, safety: true, release: "hold", impactTph: 40, phase: "Not started", notes: "Awaiting high-speed bearing PR" },
    { id: "WO-6208", title: "OCC disc row partial replace", asset: "MRF-10-SCR-OCC-001", line: "Primary", type: "PM", priority: "Medium", crit: "yellow", status: "Planned", progress: 0, techId: "T01", plannedH: 4, actualH: 0, slaH: 24, blocked: false, materials: true, tools: true, safety: true, release: "ready", impactTph: 25, phase: "Not started", notes: "" },
    { id: "WO-6209", title: "LOTO audit — Optical zone", asset: "Plant-wide", line: "Optical", type: "INSP", priority: "Critical", crit: "red", status: "Completed", progress: 100, techId: "T07", plannedH: 2, actualH: 1.9, slaH: 8, blocked: false, materials: true, tools: true, safety: true, release: "closed", impactTph: 0, phase: "Done", notes: "No findings" },
    { id: "WO-6210", title: "Air dryer dew-point inspection", asset: "MRF-29-PNE-DRY-001", line: "Utilities", type: "INSP", priority: "High", crit: "red", status: "In Progress", progress: 25, techId: "T02", plannedH: 1.5, actualH: 0.4, slaH: 6, blocked: false, materials: true, tools: true, safety: true, release: "released", impactTph: 50, phase: "Execution", notes: "Sorter air quality dependent" },
    { id: "WO-6211", title: "Chute liner weld repair", asset: "MRF-07-CV-TRF-001", line: "Primary", type: "CM", priority: "Medium", crit: "yellow", status: "Planned", progress: 0, techId: null, plannedH: 4, actualH: 0, slaH: 20, blocked: false, materials: true, tools: true, safety: true, release: "draft", impactTph: 15, phase: "Not started", notes: "Needs hot-work permit" },
    { id: "WO-6212", title: "PLC program backup verification", asset: "MRF-27-AUT-PLC-001", line: "Plant-wide", type: "PM", priority: "Low", crit: "green", status: "Planned", progress: 0, techId: "T02", plannedH: 2, actualH: 0, slaH: 48, blocked: false, materials: true, tools: true, safety: true, release: "ready", impactTph: 0, phase: "Not started", notes: "" },
    { id: "WO-6213", title: "Ejection valve bank partial rebuild", asset: "MRF-17-OS-GEN-001", line: "Optical", type: "CM", priority: "Critical", crit: "red", status: "Blocked", progress: 15, techId: "T09", plannedH: 5, actualH: 0.8, slaH: 10, blocked: true, blockReason: "Nozzle stock below min", materials: false, tools: true, safety: true, release: "released", impactTph: 70, phase: "Wait parts", notes: "Purity risk rising" },
    { id: "WO-6214", title: "Weekly safety beacon & interlock tour", asset: "Plant-wide", line: "Plant-wide", type: "INSP", priority: "High", crit: "red", status: "Planned", progress: 0, techId: "T05", plannedH: 2, actualH: 0, slaH: 12, blocked: false, materials: true, tools: true, safety: true, release: "ready", impactTph: 0, phase: "Not started", notes: "" },
    { id: "WO-6215", title: "Bag breaker knife inspection", asset: "MRF-08-BB-BBK-001", line: "Infeed", type: "PM", priority: "Medium", crit: "yellow", status: "Completed", progress: 100, techId: "T06", plannedH: 2, actualH: 2.1, slaH: 24, blocked: false, materials: true, tools: true, safety: true, release: "closed", impactTph: 10, phase: "Done", notes: "Knives within wear limit" },
  ];

  // Matching suggestions for unassigned / planned
  const MATCHES = [
    { woId: "WO-6207", techId: "T01", score: 78, reasons: ["Hydraulics/Mech strong", "Day shift free later", "Parts hold reduces score"] },
    { woId: "WO-6207", techId: "T04", score: 72, reasons: ["PdM experience", "Lower load"] },
    { woId: "WO-6211", techId: "T10", score: 88, reasons: ["Welding skill", "Bay available Thu"] },
    { woId: "WO-6211", techId: "T01", score: 70, reasons: ["Mechanical", "Already baling-loaded"] },
  ];

  const AREAS = [
    { id: "AR-INF", name: "Infeed / Receiving", owner: "Ops Lead A", maintContact: "R. Diaz", status: "yellow", activeWOs: 2, windowOpen: false, nextWindow: "Tonight 22:00–02:00", note: "Belt repair slowing feed" },
    { id: "AR-PRI", name: "Primary Sort", owner: "Ops Lead B", maintContact: "S. Patel", status: "green", activeWOs: 2, gateOpen: true, nextWindow: "Wed 06:00–10:00", note: "Trommel PdM planned" },
    { id: "AR-OPT", name: "Optical Sorting", owner: "Ops Lead C", maintContact: "C. Reed", status: "red", activeWOs: 3, gateOpen: false, nextWindow: "ASAP — quality risk", note: "Valve bank blocked on parts" },
    { id: "AR-MET", name: "Metal Recovery", owner: "Ops Lead B", maintContact: "J. Rivera", status: "yellow", activeWOs: 1, gateOpen: true, nextWindow: "Thu AM", note: "ECS protection PM hold" },
    { id: "AR-BAL", name: "Baling", owner: "Ops Lead D", maintContact: "L. Brooks", status: "yellow", activeWOs: 2, gateOpen: true, nextWindow: "Rolling", note: "HPU work in progress" },
    { id: "AR-UTL", name: "Utilities / Electrical", owner: "Utilities Lead", maintContact: "A. Chen", status: "green", activeWOs: 2, gateOpen: true, nextWindow: "Continuous", note: "IR follow-up active" },
  ];

  const COORD_REQUESTS = [
    { id: "CR1", from: "Maintenance", to: "Production", area: "Optical", title: "30-min sorter stop for valve bank", status: "pending", when: "Today 14:30", crit: "red" },
    { id: "CR2", from: "Production", to: "Maintenance", area: "Infeed", title: "Request priority on belt tracking", status: "approved", when: "Now", crit: "red" },
    { id: "CR3", from: "Maintenance", to: "Production", area: "Primary", title: "Trommel PdM window", status: "negotiating", when: "Wed 06:00", crit: "yellow" },
    { id: "CR4", from: "Safety", to: "Both", area: "Baling", title: "LOTO verification before HPU open", status: "approved", when: "Before work", crit: "red" },
  ];

  // Priority scoring weights (RCM-style)
  const PRIORITY_RULES = [
    { id: "R1", name: "Safety / regulatory lock", weight: 100, locked: true },
    { id: "R2", name: "Asset criticality AA/red", weight: 40 },
    { id: "R3", name: "Production impact (tph)", weight: 30 },
    { id: "R4", name: "SLA breach risk", weight: 20 },
    { id: "R5", name: "Parts/tools ready", weight: 10 },
  ];

  window.DOMINIUS_PRODUCTION = {
    version: "1.0",
    module: "Production Control",
    plant: "OMNI MRF — Single Stream",
    technicians: TECHS,
    lines: LINES,
    workOrders: WOS,
    matches: MATCHES,
    areas: AREAS,
    coordination: COORD_REQUESTS,
    priorityRules: PRIORITY_RULES,
    statusFlow: ["Planned", "In Progress", "Paused", "Blocked", "Completed", "Cancelled"],
    releaseStates: ["draft", "ready", "hold", "released", "closed"],
    dbSchema: {
      workTracking: ["work_order", "wo_status_hist", "wo_progress", "wo_evidence", "wo_alert"],
      assignment: ["tech_assignment", "match_score", "crew_team", "assignment_notif"],
      progress: ["progress_snapshot", "production_impact", "delay_propagation"],
      release: ["wo_release", "release_checklist", "release_approval", "digital_sign"],
      coordination: ["coord_request", "maint_window", "area_gate", "handoff_log"],
      priority: ["priority_rule", "priority_score", "priority_history", "whatif_scenario"],
    },
    integrations: {
      planning: "Labor/Material/Tools readiness gates",
      inspections: "INSP type WOs from tree",
      timeControl: "actualH and categories",
      kpi: "MTTR, backlog, open WOs, OEE impact",
      assets: "Asset status yellow/red while WO open",
    },
  };
})();
