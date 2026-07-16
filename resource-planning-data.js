/**
 * DOMINIUS — Resource Planning seed data (English)
 * Integrates with SWOT, KPI, Strategic Objectives, Inspection Scheduling
 */
(function () {
  "use strict";

  const SKILLS = [
    { id: "SK-MECH", name: "Mechanical", color: "#2E7D32" },
    { id: "SK-ELEC", name: "Electrical", color: "#1565C0" },
    { id: "SK-HYD", name: "Hydraulics", color: "#6A1B9A" },
    { id: "SK-PNEU", name: "Pneumatics", color: "#00838F" },
    { id: "SK-AUTO", name: "Automation / PLC", color: "#EF6C00" },
    { id: "SK-OPT", name: "Optical / Vision", color: "#C62828" },
    { id: "SK-WELD", name: "Welding / Sheet Metal", color: "#455A64" },
    { id: "SK-NDT", name: "NDT / PdM", color: "#00897B" },
    { id: "SK-SAFE", name: "LOTO / Safety", color: "#F9A825" },
    { id: "SK-INST", name: "Instrumentation", color: "#5D4037" },
  ];

  const TECHS = [
    { id: "T01", name: "J. Rivera", shift: "Day", crew: "Crew A", level: "Senior", util: 92, otHours: 6, skills: { "SK-MECH": 5, "SK-HYD": 5, "SK-SAFE": 4, "SK-PNEU": 3 }, location: "Baling", status: "available" },
    { id: "T02", name: "A. Chen", shift: "Day", crew: "Crew A", level: "Senior", util: 78, otHours: 2, skills: { "SK-ELEC": 5, "SK-AUTO": 5, "SK-INST": 4, "SK-SAFE": 4 }, location: "MCC / Optical", status: "available" },
    { id: "T03", name: "M. Ortiz", shift: "Day", crew: "Crew B", level: "Journeyman", util: 85, otHours: 4, skills: { "SK-MECH": 4, "SK-OPT": 4, "SK-PNEU": 4, "SK-SAFE": 3 }, location: "Optical", status: "on_job" },
    { id: "T04", name: "S. Patel", shift: "Day", crew: "Crew B", level: "Journeyman", util: 70, otHours: 0, skills: { "SK-NDT": 5, "SK-MECH": 3, "SK-INST": 4, "SK-SAFE": 4 }, location: "Primary Sort", status: "available" },
    { id: "T05", name: "L. Brooks", shift: "Swing", crew: "Crew C", level: "Senior", util: 88, otHours: 5, skills: { "SK-HYD": 5, "SK-MECH": 4, "SK-SAFE": 5, "SK-WELD": 3 }, location: "Baling", status: "available" },
    { id: "T06", name: "R. Diaz", shift: "Swing", crew: "Crew C", level: "Journeyman", util: 95, otHours: 8, skills: { "SK-MECH": 4, "SK-ELEC": 3, "SK-PNEU": 4, "SK-SAFE": 3 }, location: "Infeed", status: "overloaded" },
    { id: "T07", name: "K. Walsh", shift: "Night", crew: "Crew D", level: "Journeyman", util: 65, otHours: 0, skills: { "SK-ELEC": 4, "SK-AUTO": 3, "SK-SAFE": 4, "SK-MECH": 3 }, location: "Plant-wide", status: "available" },
    { id: "T08", name: "N. Ortega", shift: "Night", crew: "Crew D", level: "Apprentice", util: 55, otHours: 0, skills: { "SK-MECH": 2, "SK-SAFE": 3, "SK-PNEU": 2 }, location: "Primary Sort", status: "available" },
    { id: "T09", name: "C. Reed", shift: "Day", crew: "Crew A", level: "Specialist", util: 80, otHours: 3, skills: { "SK-OPT": 5, "SK-AUTO": 4, "SK-INST": 4, "SK-SAFE": 4 }, location: "Optical", status: "available" },
    { id: "T10", name: "P. Singh", shift: "Swing", crew: "Crew C", level: "Specialist", util: 72, otHours: 1, skills: { "SK-WELD": 5, "SK-MECH": 4, "SK-SAFE": 4 }, location: "Workshops", status: "available" },
    { id: "T11", name: "H. Nguyen", shift: "Day", crew: "Crew B", level: "Journeyman", util: 60, otHours: 0, skills: { "SK-AUTO": 4, "SK-ELEC": 4, "SK-INST": 3, "SK-SAFE": 3 }, location: "Automation", status: "training" },
    { id: "T12", name: "E. Morales", shift: "Night", crew: "Crew D", level: "Senior", util: 82, otHours: 4, skills: { "SK-MECH": 5, "SK-HYD": 4, "SK-SAFE": 5, "SK-NDT": 3 }, location: "Plant-wide", status: "available" },
  ];

  const TOOLS = [
    { id: "TL-01", name: "Laser alignment kit", type: "Special tool", available: 1, total: 2, status: "limited" },
    { id: "TL-02", name: "Vibration analyzer", type: "PdM", available: 2, total: 2, status: "ok" },
    { id: "TL-03", name: "Thermal camera", type: "PdM", available: 1, total: 2, status: "limited" },
    { id: "TL-04", name: "Hydraulic test manifold", type: "Hydraulics", available: 1, total: 1, status: "ok" },
    { id: "TL-05", name: "Optical cleaning kit", type: "Optical", available: 3, total: 3, status: "ok" },
    { id: "TL-06", name: "Torque wrench set (calibrated)", type: "Calibrated", available: 0, total: 2, status: "out" },
    { id: "TL-07", name: "Ultrasonic thickness gauge", type: "NDT", available: 1, total: 1, status: "ok" },
    { id: "TL-08", name: "Mobile lift / manlift", type: "Access", available: 1, total: 2, status: "limited" },
  ];

  const SPARES = [
    { sku: "NOZ-OS-01", name: "Sorter ejection nozzle", stock: 2, min: 8, crit: "red", leadDays: 21 },
    { sku: "BRG-22220", name: "Spherical bearing", stock: 6, min: 4, crit: "green", leadDays: 7 },
    { sku: "FLT-HPU-10", name: "HPU return filter", stock: 3, min: 6, crit: "yellow", leadDays: 5 },
    { sku: "BLT-EP-1200", name: "Belt EP 1200mm", stock: 1, min: 2, crit: "yellow", leadDays: 14 },
    { sku: "ECS-BRG-HS", name: "ECS high-speed bearing", stock: 0, min: 1, crit: "red", leadDays: 45 },
    { sku: "SEAL-BAL-MAIN", name: "Baler main cylinder seal kit", stock: 2, min: 2, crit: "yellow", leadDays: 10 },
  ];

  // Assignments: day slots relative to "now" (hours offset start, duration hours)
  const ASSIGNMENTS = [
    { id: "AS-01", techId: "T01", title: "Baler HPU PM + filter kit", wo: "WO-4812", asset: "MRF-21-BAL-PL3-001", line: "Baling", type: "PM", crit: "red", skill: "SK-HYD", startH: -2, durH: 4, status: "in_progress", partsOk: true, inspLink: null },
    { id: "AS-02", techId: "T02", title: "MCC IR follow-up + VFD check", wo: "WO-4815", asset: "MRF-28-ELE-MCC-001", line: "Electrical", type: "PdM", crit: "yellow", skill: "SK-ELEC", startH: 0, durH: 3, status: "planned", partsOk: true, inspLink: null },
    { id: "AS-03", techId: "T03", title: "Optical sorter window clean + image QA", wo: "WO-4820", asset: "MRF-17-OS-MISP-001", line: "Optical", type: "Inspection", crit: "red", skill: "SK-OPT", startH: -1, durH: 2.5, status: "in_progress", partsOk: true, inspLink: "insp-optical" },
    { id: "AS-04", techId: "T04", title: "Trommel trunnion vibration route", wo: "WO-4822", asset: "MRF-09-SCR-TRM-001", line: "Primary", type: "PdM", crit: "red", skill: "SK-NDT", startH: 2, durH: 3, status: "planned", partsOk: true, inspLink: null },
    { id: "AS-05", techId: "T05", title: "Wire-tie system corrective", wo: "WO-4825", asset: "MRF-22-BAL-WTR-001", line: "Baling", type: "CM", crit: "yellow", skill: "SK-MECH", startH: 1, durH: 3, status: "planned", partsOk: true, inspLink: null },
    { id: "AS-06", techId: "T06", title: "Infeed conveyor belt tracking + scrapers", wo: "WO-4828", asset: "MRF-04-FED-RCV-001", line: "Infeed", type: "CM", crit: "yellow", skill: "SK-MECH", startH: -3, durH: 5, status: "in_progress", partsOk: false, inspLink: null },
    { id: "AS-07", techId: "T09", title: "Pellenc valve bank response test", wo: "WO-4830", asset: "MRF-17-OS-GEN-001", line: "Optical", type: "Inspection", crit: "red", skill: "SK-OPT", startH: 3, durH: 2, status: "planned", partsOk: false, inspLink: "insp-optical" },
    { id: "AS-08", techId: "T07", title: "Night LOTO audit + interlock test", wo: "WO-4833", asset: "Plant-wide", line: "Safety", type: "Inspection", crit: "red", skill: "SK-SAFE", startH: 8, durH: 2, status: "planned", partsOk: true, inspLink: null },
    { id: "AS-09", techId: "T12", title: "ECS ferro protection check", wo: "WO-4835", asset: "MRF-16-ECS-ECS-001", line: "Metal", type: "PM", crit: "red", skill: "SK-MECH", startH: 6, durH: 3, status: "planned", partsOk: false, inspLink: null },
    { id: "AS-10", techId: "T10", title: "Chute liner weld repair", wo: "WO-4838", asset: "MRF-07-CV-TRF-001", line: "Primary", type: "CM", crit: "yellow", skill: "SK-WELD", startH: 4, durH: 4, status: "planned", partsOk: true, inspLink: null },
    { id: "AS-11", techId: "T01", title: "Baler cylinder seal kit prep", wo: "WO-4840", asset: "MRF-21-BAL-PL3-001", line: "Baling", type: "PM", crit: "red", skill: "SK-HYD", startH: 5, durH: 2, status: "planned", partsOk: true, inspLink: null },
    { id: "AS-12", techId: "T11", title: "PLC backup verification (shadow)", wo: "WO-4842", asset: "MRF-27-AUT-PLC-001", line: "Automation", type: "PM", crit: "yellow", skill: "SK-AUTO", startH: 2, durH: 2, status: "planned", partsOk: true, inspLink: null },
    { id: "AS-13", techId: "T08", title: "Assist belt scraper PM (train)", wo: "WO-4844", asset: "MRF-07-CV-INC-001", line: "Primary", type: "PM", crit: "green", skill: "SK-MECH", startH: 1, durH: 3, status: "planned", partsOk: true, inspLink: null },
    { id: "AS-14", techId: "T05", title: "HPU oil sample run", wo: "WO-4846", asset: "MRF-30-HYD-HPU-001", line: "Hydraulics", type: "PdM", crit: "yellow", skill: "SK-HYD", startH: 7, durH: 1.5, status: "planned", partsOk: true, inspLink: null },
    { id: "AS-15", techId: "T02", title: "Air dryer dew-point check", wo: "WO-4848", asset: "MRF-29-PNE-DRY-001", line: "Utilities", type: "Inspection", crit: "red", skill: "SK-PNEU", startH: 4, durH: 1.5, status: "unassigned_skill", statusNote: "Needs pneumatics skill cover", skill: "SK-PNEU", partsOk: true, inspLink: null },
  ];

  // Pending pool (unassigned)
  const PENDING = [
    { id: "PN-01", title: "OCC screen disc row replacement", wo: "WO-4850", asset: "MRF-10-SCR-OCC-001", line: "Fiber", type: "CM", crit: "yellow", skill: "SK-MECH", durH: 4, partsOk: true },
    { id: "PN-02", title: "Critical nozzle bank replace (stock risk)", wo: "WO-4851", asset: "MRF-17-OS-MISP-001", line: "Optical", type: "CM", crit: "red", skill: "SK-OPT", durH: 3, partsOk: false },
    { id: "PN-03", title: "Weekly safety LOTO sample audit", wo: "WO-4852", asset: "Plant-wide", line: "Safety", type: "Inspection", crit: "red", skill: "SK-SAFE", durH: 2, partsOk: true },
    { id: "PN-04", title: "Compressor cascade optimization check", wo: "WO-4853", asset: "MRF-29-PNE-CMP-001", line: "Utilities", type: "PM", crit: "yellow", skill: "SK-AUTO", durH: 2, partsOk: true },
    { id: "PN-05", title: "Bag breaker knife set change", wo: "WO-4854", asset: "MRF-08-BB-BBK-001", line: "Infeed", type: "PM", crit: "yellow", skill: "SK-MECH", durH: 3, partsOk: true },
    { id: "PN-06", title: "Inspection tree: Optical vision leaves", wo: "INSP-OPT-01", asset: "MRF-17-OS-*", line: "Optical", type: "Inspection", crit: "red", skill: "SK-OPT", durH: 5, partsOk: true },
  ];

  // Forecast weeks: demand hours by skill
  const FORECAST = [
    { week: "W+1", label: "Week +1", demand: { "SK-MECH": 120, "SK-ELEC": 48, "SK-HYD": 56, "SK-OPT": 40, "SK-AUTO": 32, "SK-SAFE": 24, "SK-NDT": 28, "SK-PNEU": 20, "SK-WELD": 16, "SK-INST": 18 }, capacity: 380 },
    { week: "W+2", label: "Week +2", demand: { "SK-MECH": 110, "SK-ELEC": 52, "SK-HYD": 40, "SK-OPT": 48, "SK-AUTO": 36, "SK-SAFE": 20, "SK-NDT": 30, "SK-PNEU": 22, "SK-WELD": 12, "SK-INST": 20 }, capacity: 380 },
    { week: "W+4", label: "Week +4", demand: { "SK-MECH": 140, "SK-ELEC": 60, "SK-HYD": 72, "SK-OPT": 36, "SK-AUTO": 40, "SK-SAFE": 28, "SK-NDT": 24, "SK-PNEU": 26, "SK-WELD": 20, "SK-INST": 22 }, capacity: 360 },
    { week: "W+8", label: "Week +8", demand: { "SK-MECH": 100, "SK-ELEC": 44, "SK-HYD": 48, "SK-OPT": 32, "SK-AUTO": 28, "SK-SAFE": 22, "SK-NDT": 36, "SK-PNEU": 18, "SK-WELD": 14, "SK-INST": 16 }, capacity: 380 },
    { week: "W+12", label: "Week +12", demand: { "SK-MECH": 130, "SK-ELEC": 50, "SK-HYD": 64, "SK-OPT": 44, "SK-AUTO": 38, "SK-SAFE": 26, "SK-NDT": 32, "SK-PNEU": 24, "SK-WELD": 18, "SK-INST": 20 }, capacity: 370 },
  ];

  const ALERTS = [
    { id: "RA-01", severity: "red", text: "R. Diaz at 95% utilization — overload risk on Swing shift" },
    { id: "RA-02", severity: "red", text: "ECS high-speed bearing stockout blocks AS-09 (WO-4835)" },
    { id: "RA-03", severity: "red", text: "Sorter nozzles below min — PN-02 / AS-07 parts risk" },
    { id: "RA-04", severity: "yellow", text: "Torque wrench set fully checked out — calibrated tool gap" },
    { id: "RA-05", severity: "yellow", text: "Skill gap: night optical coverage limited (only Day specialists strong)" },
    { id: "RA-06", severity: "yellow", text: "Hydraulics demand peaks Week +4 — plan overtime or contractor" },
    { id: "RA-07", severity: "green", text: "PdM tools (vibration) fully available for trommel route" },
  ];

  window.DOMINIUS_RESOURCE_DATA = {
    version: "1.0",
    module: "Resource Planning",
    plant: "OMNI MRF — Single Stream",
    timezone: "America/New_York",
    skills: SKILLS,
    technicians: TECHS,
    tools: TOOLS,
    spares: SPARES,
    assignments: ASSIGNMENTS,
    pending: PENDING,
    forecast: FORECAST,
    alerts: ALERTS,
    dbSchema: {
      tables: [
        "res_technician",
        "res_skill",
        "res_tech_skill",
        "res_tool",
        "res_assignment",
        "res_availability",
        "res_forecast",
        "res_alert",
        "res_whatif_scenario",
      ],
      note: "Assignments link to WO / Inspection nodes; spares checked via inventory service",
    },
    integrations: {
      swot: "Critical weaknesses raise assignment priority",
      kpi: "Utilization, OT, MTTR, PM compliance",
      strategicObjectives: "Labor coverage & skill matrix goals",
      inspections: "Inspection Scheduling tree generates resource demand",
      workOrders: "Primary assignment target",
      assets: "Critical assets (Optical, Baler, Trommel, ECS, HPU) get first claim on scarce skills",
    },
    autoAssignRules: [
      "Match required skill ≥ level 3",
      "Prefer same shift and lowest utilization under 90%",
      "Block assign if critical spare stockout",
      "Prefer specialist for Optical / Hydraulics on red assets",
    ],
  };
})();
