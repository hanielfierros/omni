/**
 * DOMINIUS — Planning extra submodules seed (English)
 * Labor · Materials · Tools · Hangar/Work Bays · Time Control
 */
(function () {
  "use strict";

  const SKILLS = [
    { id: "SK-MECH", name: "Mechanical" },
    { id: "SK-ELEC", name: "Electrical" },
    { id: "SK-HYD", name: "Hydraulics" },
    { id: "SK-PNEU", name: "Pneumatics" },
    { id: "SK-AUTO", name: "Automation / PLC" },
    { id: "SK-OPT", name: "Optical / Vision" },
    { id: "SK-WELD", name: "Welding" },
    { id: "SK-NDT", name: "NDT / PdM" },
    { id: "SK-SAFE", name: "LOTO / Safety" },
    { id: "SK-INST", name: "Instrumentation" },
  ];

  const TECHS = [
    { id: "T01", name: "J. Rivera", shift: "Day", crew: "A", cert: { "SK-MECH": 5, "SK-HYD": 5, "SK-SAFE": 4 }, util: 88, prod: 91, otPending: 2, status: "available", vac: [] },
    { id: "T02", name: "A. Chen", shift: "Day", crew: "A", cert: { "SK-ELEC": 5, "SK-AUTO": 5, "SK-INST": 4 }, util: 76, prod: 89, otPending: 0, status: "available", vac: [] },
    { id: "T03", name: "M. Ortiz", shift: "Day", crew: "B", cert: { "SK-OPT": 5, "SK-PNEU": 4, "SK-MECH": 3 }, util: 84, prod: 87, otPending: 1, status: "on_job", vac: [] },
    { id: "T04", name: "S. Patel", shift: "Day", crew: "B", cert: { "SK-NDT": 5, "SK-MECH": 3, "SK-SAFE": 4 }, util: 68, prod: 92, otPending: 0, status: "available", vac: ["Fri"] },
    { id: "T05", name: "L. Brooks", shift: "Swing", crew: "C", cert: { "SK-HYD": 5, "SK-MECH": 4, "SK-SAFE": 5 }, util: 90, prod: 88, otPending: 4, status: "overloaded", vac: [] },
    { id: "T06", name: "R. Diaz", shift: "Swing", crew: "C", cert: { "SK-MECH": 4, "SK-PNEU": 4, "SK-ELEC": 3 }, util: 94, prod: 82, otPending: 6, status: "overloaded", vac: [] },
    { id: "T07", name: "K. Walsh", shift: "Night", crew: "D", cert: { "SK-ELEC": 4, "SK-AUTO": 3, "SK-SAFE": 4 }, util: 62, prod: 85, otPending: 0, status: "available", vac: [] },
    { id: "T08", name: "N. Ortega", shift: "Night", crew: "D", cert: { "SK-MECH": 2, "SK-SAFE": 3 }, util: 50, prod: 78, otPending: 0, status: "training", vac: [] },
    { id: "T09", name: "C. Reed", shift: "Day", crew: "A", cert: { "SK-OPT": 5, "SK-AUTO": 4, "SK-INST": 4 }, util: 79, prod: 93, otPending: 1, status: "available", vac: [] },
    { id: "T10", name: "P. Singh", shift: "Swing", crew: "C", cert: { "SK-WELD": 5, "SK-MECH": 4 }, util: 71, prod: 86, otPending: 0, status: "available", vac: ["Mon"] },
    { id: "T11", name: "H. Nguyen", shift: "Day", crew: "B", cert: { "SK-AUTO": 4, "SK-ELEC": 4 }, util: 58, prod: 80, otPending: 0, status: "available", vac: [] },
    { id: "T12", name: "E. Morales", shift: "Night", crew: "D", cert: { "SK-MECH": 5, "SK-HYD": 4, "SK-SAFE": 5 }, util: 81, prod: 90, otPending: 2, status: "available", vac: [] },
  ];

  const LABOR_ASSIGN = [
    { id: "LA01", techId: "T01", day: "Mon", start: 7, end: 11, title: "Baler HPU PM", wo: "WO-5101", crit: "red", type: "PM" },
    { id: "LA02", techId: "T01", day: "Mon", start: 12, end: 15, title: "Hydraulic kit install", wo: "WO-5102", crit: "red", type: "CM" },
    { id: "LA03", techId: "T02", day: "Mon", start: 8, end: 12, title: "MCC IR follow-up", wo: "WO-5103", crit: "yellow", type: "PdM" },
    { id: "LA04", techId: "T03", day: "Mon", start: 7, end: 10, title: "Optical window QA", wo: "WO-5104", crit: "red", type: "INSP" },
    { id: "LA05", techId: "T05", day: "Mon", start: 14, end: 18, title: "Wire-tie repair", wo: "WO-5105", crit: "yellow", type: "CM" },
    { id: "LA06", techId: "T06", day: "Tue", start: 14, end: 20, title: "Infeed belt tracking", wo: "WO-5106", crit: "yellow", type: "CM" },
    { id: "LA07", techId: "T09", day: "Tue", start: 8, end: 12, title: "Valve bank test", wo: "WO-5107", crit: "red", type: "INSP" },
    { id: "LA08", techId: "T04", day: "Wed", start: 9, end: 13, title: "Trommel vibration", wo: "WO-5108", crit: "red", type: "PdM" },
    { id: "LA09", techId: "T12", day: "Wed", start: 22, end: 26, title: "Night LOTO audit", wo: "WO-5109", crit: "red", type: "INSP" },
    { id: "LA10", techId: "T07", day: "Thu", start: 22, end: 25, title: "PLC backup verify", wo: "WO-5110", crit: "yellow", type: "PM" },
    { id: "LA11", techId: "T10", day: "Thu", start: 15, end: 19, title: "Chute liner weld", wo: "WO-5111", crit: "yellow", type: "CM" },
    { id: "LA12", techId: "T02", day: "Fri", start: 8, end: 11, title: "Air dryer check", wo: "WO-5112", crit: "red", type: "INSP" },
  ];

  const MATERIALS = [
    { sku: "BRG-22220", name: "Spherical bearing 22220", cat: "Bearings", abc: "A", ved: "V", stock: 6, min: 4, max: 12, reorder: 5, lead: 7, unitCost: 185, weeklyUse: 2.1, reserved: 2, location: "WH-A1", crit: "yellow", asset: "Conveyors / Trommel" },
    { sku: "BLT-EP-1200", name: "Belt EP 1200mm cut-resist", cat: "Belts", abc: "A", ved: "V", stock: 1, min: 2, max: 4, reorder: 2, lead: 14, unitCost: 2400, weeklyUse: 0.4, reserved: 1, location: "WH-B2", crit: "red", asset: "Main inclines" },
    { sku: "SEAL-BAL-MAIN", name: "Baler main seal kit", cat: "Hydraulics", abc: "A", ved: "V", stock: 2, min: 2, max: 6, reorder: 3, lead: 10, unitCost: 920, weeklyUse: 0.3, reserved: 1, location: "WH-H1", crit: "red", asset: "Baler" },
    { sku: "FLT-HPU-10", name: "HPU return filter 10µ", cat: "Filters", abc: "B", ved: "E", stock: 3, min: 6, max: 20, reorder: 8, lead: 5, unitCost: 48, weeklyUse: 4, reserved: 2, location: "WH-H2", crit: "yellow", asset: "HPU" },
    { sku: "NOZ-OS-01", name: "Optical ejection nozzle", cat: "Optical", abc: "A", ved: "V", stock: 2, min: 8, max: 24, reorder: 12, lead: 21, unitCost: 65, weeklyUse: 6, reserved: 4, location: "WH-O1", crit: "red", asset: "Pellenc sorters" },
    { sku: "CAM-NIR-WIN", name: "NIR camera window kit", cat: "Optical", abc: "A", ved: "V", stock: 1, min: 2, max: 4, reorder: 2, lead: 28, unitCost: 1100, weeklyUse: 0.2, reserved: 0, location: "WH-O1", crit: "red", asset: "Optical" },
    { sku: "SCR-DISC-PU", name: "PU disc OCC/Fiber", cat: "Screens", abc: "B", ved: "E", stock: 48, min: 30, max: 80, reorder: 40, lead: 12, unitCost: 22, weeklyUse: 12, reserved: 10, location: "WH-S1", crit: "yellow", asset: "OCC/Fiber" },
    { sku: "LIN-HARDOX-12", name: "Hardox liner 12mm plate", cat: "Liners", abc: "A", ved: "V", stock: 4, min: 6, max: 15, reorder: 8, lead: 18, unitCost: 340, weeklyUse: 1.5, reserved: 2, location: "WH-S2", crit: "red", asset: "Chutes/Trommel" },
    { sku: "ECS-BRG-HS", name: "ECS high-speed rotor bearing", cat: "Bearings", abc: "A", ved: "V", stock: 0, min: 1, max: 2, reorder: 1, lead: 45, unitCost: 4800, weeklyUse: 0.05, reserved: 0, location: "WH-M1", crit: "red", asset: "Eddy Current" },
    { sku: "VFD-75KW", name: "VFD 75kW spare", cat: "Electrical", abc: "A", ved: "V", stock: 1, min: 1, max: 2, reorder: 1, lead: 30, unitCost: 6200, weeklyUse: 0.02, reserved: 0, location: "WH-E1", crit: "yellow", asset: "Drives" },
    { sku: "GRS-EP2", name: "EP2 grease cartridge", cat: "Lubricants", abc: "C", ved: "D", stock: 80, min: 20, max: 100, reorder: 40, lead: 3, unitCost: 8, weeklyUse: 15, reserved: 5, location: "WH-C1", crit: "green", asset: "Plant-wide" },
    { sku: "WIRE-BAL-12", name: "Baling wire 12ga coil", cat: "Consumable", abc: "B", ved: "E", stock: 18, min: 10, max: 40, reorder: 15, lead: 7, unitCost: 95, weeklyUse: 8, reserved: 3, location: "WH-B3", crit: "yellow", asset: "Baler" },
  ];

  const KITS = [
    { id: "KIT-BAL-HYD", name: "Baler hydraulic service kit", jobs: "PM / CM Baler HPU", items: ["SEAL-BAL-MAIN", "FLT-HPU-10", "GRS-EP2"], ready: true },
    { id: "KIT-CV-BELT", name: "Conveyor belt change kit", jobs: "Belt replacement", items: ["BLT-EP-1200", "BRG-22220", "GRS-EP2"], ready: false },
    { id: "KIT-OS-CLEAN", name: "Optical sorter care kit", jobs: "Inspection / PM Optical", items: ["NOZ-OS-01", "CAM-NIR-WIN"], ready: false },
    { id: "KIT-OCC-DISC", name: "OCC disc refresh kit", jobs: "Screen PM", items: ["SCR-DISC-PU"], ready: true },
  ];

  const MAT_RESERVATIONS = [
    { id: "MR1", sku: "SEAL-BAL-MAIN", qty: 1, wo: "WO-5101", when: "Mon", status: "reserved" },
    { id: "MR2", sku: "NOZ-OS-01", qty: 4, wo: "WO-5107", when: "Tue", status: "partial" },
    { id: "MR3", sku: "BLT-EP-1200", qty: 1, wo: "WO-5106", when: "Tue", status: "reserved" },
    { id: "MR4", sku: "ECS-BRG-HS", qty: 1, wo: "WO-5115", when: "Fri", status: "blocked" },
  ];

  const TOOLS = [
    { id: "TL01", name: "Calibrated torque wrench 50-250 Nm", type: "Calibrated", status: "available", loc: "Crib-1", calDue: "2026-08-15", util: 72, assigned: null },
    { id: "TL02", name: "Calibrated torque wrench 50-250 Nm #2", type: "Calibrated", status: "in_use", loc: "Bay-2", calDue: "2026-07-20", util: 80, assigned: "T01" },
    { id: "TL03", name: "Laser shaft alignment kit", type: "Special", status: "available", loc: "Crib-1", calDue: "2026-11-01", util: 45, assigned: null },
    { id: "TL04", name: "Vibration analyzer (route)", type: "PdM", status: "available", loc: "Crib-PdM", calDue: "2026-09-10", util: 60, assigned: null },
    { id: "TL05", name: "Thermal imaging camera", type: "PdM", status: "in_use", loc: "MCC", calDue: "2026-10-01", util: 55, assigned: "T02" },
    { id: "TL06", name: "Hydraulic test manifold 350 bar", type: "Hydraulics", status: "available", loc: "Crib-H", calDue: "N/A", util: 40, assigned: null },
    { id: "TL07", name: "Bearing induction heater", type: "Mechanical", status: "available", loc: "Crib-1", calDue: "N/A", util: 35, assigned: null },
    { id: "TL08", name: "Optical sensor calibration plate", type: "Optical", status: "cal_due", loc: "Crib-O", calDue: "2026-07-10", util: 30, assigned: null },
    { id: "TL09", name: "Industrial multimeter CAT IV", type: "Electrical", status: "available", loc: "Crib-E", calDue: "2026-12-01", util: 70, assigned: null },
    { id: "TL10", name: "Belt tracking jack set", type: "Conveyor", status: "in_use", loc: "Infeed", calDue: "N/A", util: 65, assigned: "T06" },
    { id: "TL11", name: "Manlift 40ft", type: "Access", status: "available", loc: "Yard", calDue: "2026-08-01", util: 50, assigned: null },
    { id: "TL12", name: "Ultrasonic thickness gauge", type: "NDT", status: "available", loc: "Crib-PdM", calDue: "2026-09-20", util: 42, assigned: null },
  ];

  const TOOL_RES = [
    { id: "TR1", toolId: "TL04", day: "Wed", start: 9, end: 13, wo: "WO-5108", tech: "T04" },
    { id: "TR2", toolId: "TL06", day: "Mon", start: 7, end: 11, wo: "WO-5101", tech: "T01" },
    { id: "TR3", toolId: "TL08", day: "Tue", start: 8, end: 12, wo: "WO-5107", tech: "T09" },
    { id: "TR4", toolId: "TL11", day: "Thu", start: 15, end: 19, wo: "WO-5111", tech: "T10" },
    { id: "TR5", toolId: "TL03", day: "Fri", start: 8, end: 12, wo: "WO-5118", tech: "T01" },
  ];

  const TOOL_KITS = [
    { id: "TK-HYD", name: "Hydraulic Baler kit", tools: ["TL01", "TL06", "TL07"], job: "Baler HPU work" },
    { id: "TK-ALIGN", name: "Conveyor alignment kit", tools: ["TL03", "TL10", "TL01"], job: "Belt / pulley alignment" },
    { id: "TK-OPT", name: "Optical service kit", tools: ["TL08", "TL09"], job: "Sorter calibration / QA" },
    { id: "TK-PDM", name: "PdM route kit", tools: ["TL04", "TL05", "TL12"], job: "Vibration + IR + UT" },
  ];

  const BAYS = [
    { id: "BAY-1", name: "Heavy Bay 1 (Baler / HPU)", capacity: "Heavy", status: "occupied", util: 85 },
    { id: "BAY-2", name: "Mechanical Bay 2", capacity: "Medium", status: "available", util: 40 },
    { id: "BAY-3", name: "Electrical / MCC Bay", capacity: "Light", status: "available", util: 55 },
    { id: "BAY-4", name: "Optical staging bay", capacity: "Clean", status: "reserved", util: 70 },
    { id: "BAY-5", name: "Welding / Fabrication", capacity: "Hot work", status: "available", util: 35 },
    { id: "BAY-6", name: "Component rebuild shop", capacity: "Medium", status: "occupied", util: 90 },
    { id: "YARD-A", name: "Outdoor pad A (oversize)", capacity: "Outdoor", status: "available", util: 20 },
    { id: "STG-1", name: "Parts staging lane 1", capacity: "Staging", status: "available", util: 50 },
  ];

  const BAY_BOOK = [
    { id: "BB1", bayId: "BAY-1", day: "Mon", start: 7, end: 15, title: "Baler cylinder rebuild", wo: "WO-5101", crit: "red" },
    { id: "BB2", bayId: "BAY-4", day: "Tue", start: 8, end: 14, title: "Sorter module swap", wo: "WO-5107", crit: "red" },
    { id: "BB3", bayId: "BAY-6", day: "Wed", start: 8, end: 16, title: "Gearbox rebuild", wo: "WO-5120", crit: "yellow" },
    { id: "BB4", bayId: "BAY-5", day: "Thu", start: 14, end: 19, title: "Liner fabrication", wo: "WO-5111", crit: "yellow" },
    { id: "BB5", bayId: "BAY-2", day: "Fri", start: 8, end: 12, title: "Motor change staging", wo: "WO-5122", crit: "green" },
    { id: "BB6", bayId: "BAY-1", day: "Wed", start: 8, end: 12, title: "HPU flush (conflict risk)", wo: "WO-5125", crit: "red" },
  ];

  const TIME_CATS = [
    { id: "diag", name: "Diagnosis", color: "#1565C0" },
    { id: "wait_parts", name: "Wait parts", color: "#C62828" },
    { id: "wait_tools", name: "Wait tools", color: "#EF6C00" },
    { id: "exec", name: "Execution", color: "#2E7D32" },
    { id: "test", name: "Testing", color: "#00838F" },
    { id: "docs", name: "Documentation", color: "#6A1B9A" },
    { id: "travel", name: "Travel / move", color: "#455A64" },
  ];

  const TIME_ENTRIES = [
    { id: "TE1", techId: "T01", wo: "WO-5101", asset: "MRF-21-BAL-PL3-001", planned: 4, actual: 4.5, cats: { diag: 0.5, wait_parts: 0.5, exec: 3, test: 0.3, docs: 0.2 }, status: "pending_approval", running: false },
    { id: "TE2", techId: "T03", wo: "WO-5104", asset: "MRF-17-OS-MISP-001", planned: 2.5, actual: 2.2, cats: { diag: 0.3, exec: 1.5, test: 0.3, docs: 0.1 }, status: "approved", running: false },
    { id: "TE3", techId: "T06", wo: "WO-5106", asset: "MRF-04-FED-RCV-001", planned: 3, actual: 5.1, cats: { diag: 0.4, wait_tools: 1.2, wait_parts: 0.8, exec: 2.2, docs: 0.5 }, status: "pending_approval", running: true },
    { id: "TE4", techId: "T04", wo: "WO-5108", asset: "MRF-09-SCR-TRM-001", planned: 3, actual: 2.8, cats: { diag: 0.5, exec: 1.8, test: 0.3, docs: 0.2 }, status: "approved", running: false },
    { id: "TE5", techId: "T02", wo: "WO-5103", asset: "MRF-28-ELE-MCC-001", planned: 3, actual: 3.2, cats: { diag: 0.6, exec: 2, test: 0.4, docs: 0.2 }, status: "approved", running: false },
    { id: "TE6", techId: "T09", wo: "WO-5107", asset: "MRF-17-OS-GEN-001", planned: 2, actual: 1.1, cats: { exec: 0.8, wait_parts: 0.3 }, status: "open", running: true },
    { id: "TE7", techId: "T05", wo: "WO-5105", asset: "MRF-22-BAL-WTR-001", planned: 3, actual: 3.6, cats: { diag: 0.4, exec: 2.5, wait_tools: 0.4, docs: 0.3 }, status: "pending_approval", running: false },
    { id: "TE8", techId: "T12", wo: "WO-5109", asset: "Plant-wide", planned: 2, actual: 2.0, cats: { exec: 1.5, docs: 0.5 }, status: "approved", running: false },
  ];

  const LABOR_FORECAST = [
    { week: "W+1", required: 420, available: 380, ot: 40 },
    { week: "W+2", required: 400, available: 380, ot: 20 },
    { week: "W+4", required: 460, available: 360, ot: 80 },
    { week: "W+8", required: 390, available: 380, ot: 15 },
  ];

  const MAT_FORECAST = [
    { week: "W+1", demandCost: 18500, stockoutRisk: 3 },
    { week: "W+2", demandCost: 14200, stockoutRisk: 2 },
    { week: "W+4", demandCost: 22100, stockoutRisk: 4 },
    { week: "W+8", demandCost: 12800, stockoutRisk: 1 },
  ];

  window.DOMINIUS_PLANNING_EXTRA = {
    version: "1.0",
    plant: "OMNI MRF — Single Stream",
    skills: SKILLS,
    labor: {
      technicians: TECHS,
      assignments: LABOR_ASSIGN,
      forecast: LABOR_FORECAST,
      alerts: [
        { s: "red", t: "R. Diaz & L. Brooks overloaded — Swing skill bottleneck" },
        { s: "yellow", t: "S. Patel off Friday — PdM coverage gap" },
        { s: "red", t: "Optical night skill thin — only Day specialists strong" },
        { s: "yellow", t: "OT approval backlog: 16h pending" },
      ],
    },
    materials: {
      items: MATERIALS,
      kits: KITS,
      reservations: MAT_RESERVATIONS,
      forecast: MAT_FORECAST,
      alerts: [
        { s: "red", t: "ECS-BRG-HS stockout — 45-day lead time" },
        { s: "red", t: "NOZ-OS-01 below min (2 vs 8)" },
        { s: "yellow", t: "BLT-EP-1200 only 1 left — reorder pending" },
        { s: "yellow", t: "LIN-HARDOX-12 under min — glass abrasion demand up" },
        { s: "green", t: "GRS-EP2 grease stock healthy" },
      ],
    },
    tools: {
      items: TOOLS,
      reservations: TOOL_RES,
      kits: TOOL_KITS,
      alerts: [
        { s: "red", t: "Optical calibration plate past due (TL08)" },
        { s: "yellow", t: "Torque wrench #2 due soon — 2026-07-20" },
        { s: "yellow", t: "Manlift high demand Thu — only one unit free" },
        { s: "green", t: "Vibration analyzer free for Wed trommel route" },
      ],
    },
    hangar: {
      // Work bays / staging spaces (MRF equivalent of hangar planning)
      bays: BAYS,
      bookings: BAY_BOOK,
      alerts: [
        { s: "red", t: "Heavy Bay 1 double-book risk Wed AM" },
        { s: "yellow", t: "Optical staging bay reserved — sorter module work" },
        { s: "yellow", t: "Rebuild shop at 90% utilization" },
        { s: "green", t: "Welding bay open for liner fab Thu" },
      ],
    },
    timeControl: {
      categories: TIME_CATS,
      entries: TIME_ENTRIES,
      alerts: [
        { s: "red", t: "WO-5106 actual 5.1h vs plan 3.0h — wait tools/parts" },
        { s: "yellow", t: "3 time cards pending supervisor approval" },
        { s: "yellow", t: "Wait-parts category trending up on optical jobs" },
        { s: "green", t: "Optical QA job under planned time" },
      ],
    },
    dbSchema: {
      labor: ["labor_plan", "labor_assignment", "labor_absence", "labor_ot_request", "skill_certification"],
      materials: ["material_item", "material_forecast", "material_reservation", "material_kit", "purchase_req"],
      tools: ["tool_asset", "tool_reservation", "tool_calibration", "tool_kit", "tool_checkout"],
      hangar: ["work_bay", "bay_booking", "bay_constraint", "bay_conflict"],
      timeControl: ["time_entry", "time_category", "time_approval", "efficiency_metric"],
    },
    integrations: {
      inspections: "Demand from Inspection Scheduling tree",
      resource: "Tools/spares gates from Resource Planning",
      swotKpiObj: "Priority from SWOT / KPI / Strategic Objectives",
      workOrders: "Assignments and time post to WOs",
    },
  };
})();
