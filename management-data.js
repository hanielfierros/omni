/**
 * DOMINIUS — Management Module Seed Data (English)
 * SWOT · KPI · Strategic Objectives
 * MRF Maintenance / Reliability focus only
 */
(function () {
  "use strict";

  /* ===== Risk formula: Impact(1-5) * Probability(1-5) → score 1-25 ===== */
  function riskLevel(impact, probability) {
    const score = (impact || 1) * (probability || 1);
    if (score >= 15) return { level: "Critical", color: "red", score };
    if (score >= 9) return { level: "High", color: "red", score };
    if (score >= 5) return { level: "Medium", color: "yellow", score };
    return { level: "Low", color: "green", score };
  }

  function priorityFromRisk(score, force) {
    if (force) return force;
    if (score >= 12) return "red";
    if (score >= 6) return "yellow";
    return "green";
  }

  /* ---------- SWOT SEED (expandable industrial MRF content) ---------- */
  const SWOT_STRENGTHS = [
    { code: "F-01", title: "Vibration Monitoring on Critical Rotating Assets", description: "Active vibration analysis program on motors, gearboxes, and bearings of Main Incline Conveyors, Trommel, and Eddy Current. Early detection of unbalance, misalignment, and bearing defects.", impact: 5, probability: 2, owner: "Reliability Engineer", status: "Active", equipment: ["Main Incline Conveyor", "Trommel", "Eddy Current"], maintType: "Predictive", line: "Primary Sort", rootCause: "N/A — preventive capability", costOfInaction: "$0 (active control)", mtbfImpact: "+12% MTBF on monitored drives", mttrImpact: "−15% diagnostic time", oeeImpact: "+1.2 pts availability contribution", actions: [{ title: "Expand vibration routes to Disc Screens", owner: "Reliability Engineer", priority: "yellow", due: "2026-09-30" }] },
    { code: "F-02", title: "High PM Compliance on Critical Assets", description: ">92% PM route compliance on Balers, primary Optical Sorters, and infeed conveyors. Reduces unplanned failures and stabilizes OEE.", impact: 5, probability: 2, owner: "Maintenance Planner", status: "Active", equipment: ["Baler", "Optical Sorter", "Infeed Conveyor"], maintType: "Preventive", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Est. 40+ unplanned hours/year if compliance drops", mtbfImpact: "+8% MTBF", mttrImpact: "Stable", oeeImpact: "+0.8 pts", actions: [{ title: "Raise PM compliance target to 96%", owner: "Maintenance Planner", priority: "green", due: "2026-12-31" }] },
    { code: "F-03", title: "Structured Multi-Year Failure History", description: "3+ years of failure records with cause codes, MTTR, and failed components. Enables reliable Pareto and Weibull analysis.", impact: 5, probability: 1, owner: "Reliability Engineer", status: "Active", equipment: ["Plant-wide"], maintType: "Reliability", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Loss of RCM decision quality", mtbfImpact: "Supports +5–10% MTBF via targeted actions", mttrImpact: "Faster RCA", oeeImpact: "Indirect +0.5 pts", actions: [{ title: "Automate Weibull reports monthly", owner: "Reliability Engineer", priority: "yellow", due: "2026-08-15" }] },
    { code: "F-04", title: "Audited Digital LOTO Procedures", description: "Lockout/Tagout system with semi-annual audits and digital permits. Reduces electrical and mechanical energy exposure during maintenance.", impact: 5, probability: 2, owner: "Maintenance Supervisor", status: "Active", equipment: ["Plant-wide"], maintType: "Safety", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Severe injury risk + regulatory exposure", mtbfImpact: "N/A", mttrImpact: "Slightly longer safe isolation, fewer incidents", oeeImpact: "Protects availability from safety stoppages", actions: [{ title: "Quarterly LOTO random audits", owner: "Maintenance Supervisor", priority: "green", due: "2026-07-31" }] },
    { code: "F-05", title: "In-House Hydraulic Competence (Balers)", description: "Internal team skilled in HPU diagnosis, cylinder rebuilds, and proportional valves. Reduces OEM dependency and MTTR on balers.", impact: 5, probability: 3, owner: "Maintenance Supervisor", status: "Active", equipment: ["Baler", "HPU"], maintType: "Corrective", line: "Baling", rootCause: "N/A", costOfInaction: "OEM call-outs 24–72h", mtbfImpact: "+6% baler MTBF via quality repairs", mttrImpact: "−30% baler hydraulic MTTR", oeeImpact: "+1.0 pt baling line", actions: [{ title: "Document hydraulic skill matrix", owner: "Maintenance Supervisor", priority: "yellow", due: "2026-08-01" }] },
    { code: "F-06", title: "Dedicated Spare Parts Store with FIFO/FEFO", description: "Controlled warehouse with shelf-life tracking for seals, filters, belts, and optical spare kits. Improves parts availability for planned work.", impact: 4, probability: 2, owner: "Spare Parts Coordinator", status: "Active", equipment: ["Warehouse"], maintType: "Spares", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Stockouts inflate MTTR", mtbfImpact: "Indirect", mttrImpact: "−20% waiting-for-parts time", oeeImpact: "+0.6 pts", actions: [{ title: "Min/max review for AA parts", owner: "Spare Parts Coordinator", priority: "yellow", due: "2026-07-20" }] },
    { code: "F-07", title: "Standard Work Cards for Weekly Line Checks", description: "Digital checklists for belt tracking, scraper condition, and guard integrity reduce autonomous defects becoming breakdowns.", impact: 4, probability: 2, owner: "Maintenance Planner", status: "Active", equipment: ["Conveyors"], maintType: "Preventive", line: "Primary Sort", rootCause: "N/A", costOfInaction: "Belt events rise 15–25%", mtbfImpact: "+7% conveyor MTBF", mttrImpact: "Fewer emergency calls", oeeImpact: "+0.5 pts", actions: [] },
    { code: "F-08", title: "Cross-Trained Electrical/Mechanical Crew", description: "Multi-skilled technicians reduce hand-off delays between trades on Optical Sorter and MCC faults.", impact: 4, probability: 2, owner: "Maintenance Supervisor", status: "Active", equipment: ["Optical Sorter", "MCC"], maintType: "Corrective", line: "Optical", rootCause: "N/A", costOfInaction: "Trade wait time +40 min avg", mtbfImpact: "Stable", mttrImpact: "−18% multi-trade MTTR", oeeImpact: "+0.4 pts", actions: [] },
    { code: "F-09", title: "Infrared Thermography Route on MCCs", description: "Quarterly IR scans of MCC buckets, bus connections, and VFD heat sinks prevent electrical failures that stop entire areas.", impact: 5, probability: 2, owner: "Reliability Engineer", status: "Active", equipment: ["MCC", "VFD"], maintType: "Predictive", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Area blackout events", mtbfImpact: "+10% electrical MTBF", mttrImpact: "Planned outages vs failures", oeeImpact: "+0.7 pts", actions: [] },
    { code: "F-10", title: "Baler Wire Tie System PM Discipline", description: "Strict PM on auto-tie heads, cutters, and wire path prevents baler jams that create shipping backlog and line backup.", impact: 4, probability: 2, owner: "Maintenance Planner", status: "Active", equipment: ["Baler", "Wire Tie"], maintType: "Preventive", line: "Baling", rootCause: "N/A", costOfInaction: "2–4h baler stops weekly", mtbfImpact: "+9% baler uptime", mttrImpact: "−25% jam recovery", oeeImpact: "+0.8 pts baling", actions: [] },
    { code: "F-11", title: "Compressed Air Quality Monitoring", description: "Dew point and filter ΔP tracking protects Optical Sorter ejection valves and reduces pneumatic MTTR plant-wide.", impact: 5, probability: 2, owner: "Automation Engineer", status: "Active", equipment: ["Air Compressor", "Air Dryer", "Optical Sorter"], maintType: "Predictive", line: "Utilities", rootCause: "N/A", costOfInaction: "Valve fouling epidemic", mtbfImpact: "+15% sorter valve life", mttrImpact: "−20% pneumatic faults", oeeImpact: "+1.1 pts optical purity & uptime", actions: [] },
    { code: "F-12", title: "Root Cause Analysis Cadence on AA Failures", description: "Mandatory RCA within 72h for critical unplanned stops. Closes chronic failure loops on conveyors and screens.", impact: 5, probability: 2, owner: "Reliability Engineer", status: "Active", equipment: ["AA Assets"], maintType: "Reliability", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Repeat failures", mtbfImpact: "+10% on RCA-closed assets", mttrImpact: "Learning reduces repeat MTTR", oeeImpact: "+0.9 pts", actions: [] },
    { code: "F-13", title: "Condition-Based Oil Analysis on HPUs", description: "Particle count and spectroscopy on baler and dock leveler HPUs drive oil changes by condition, not calendar only.", impact: 4, probability: 2, owner: "Reliability Engineer", status: "Active", equipment: ["HPU", "Baler"], maintType: "Predictive", line: "Baling", rootCause: "N/A", costOfInaction: "Pump seizures", mtbfImpact: "+12% HPU MTBF", mttrImpact: "Fewer catastrophic rebuilds", oeeImpact: "+0.5 pts", actions: [] },
    { code: "F-14", title: "Standardized Conveyor Scraper & Skirting Kits", description: "Pre-kitted scraper blades and skirt rubber cut changeout time and reduce belt edge damage.", impact: 3, probability: 2, owner: "Spare Parts Coordinator", status: "Active", equipment: ["Conveyors"], maintType: "Preventive", line: "Primary Sort", rootCause: "N/A", costOfInaction: "Long belt change windows", mtbfImpact: "+5% belt life", mttrImpact: "−35% scraper PM duration", oeeImpact: "+0.3 pts", actions: [] },
    { code: "F-15", title: "Shift Handover Digital Log", description: "Structured handover captures open defects, temporary repairs, and safety isolations—reduces lost knowledge between shifts.", impact: 3, probability: 2, owner: "Maintenance Supervisor", status: "Active", equipment: ["Plant-wide"], maintType: "Planning", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Missed defects escalate", mtbfImpact: "Indirect +3%", mttrImpact: "Faster start of shift response", oeeImpact: "+0.2 pts", actions: [] },
    { code: "F-16", title: "OEM Support Contract on Pellenc Optical Fleet", description: "Priority response and software recipe support for Mistral+/QC+ fleet protects purity KPIs and sorter availability.", impact: 5, probability: 2, owner: "Maintenance Planner", status: "Active", equipment: ["Optical Sorter", "Pellenc"], maintType: "Predictive", line: "Optical", rootCause: "N/A", costOfInaction: "Extended recipe/camera downtime", mtbfImpact: "+8% optical MTBF", mttrImpact: "−40% complex vision MTTR", oeeImpact: "+1.0 pt quality-linked OEE", actions: [] },
    { code: "F-17", title: "Guard Interlock Integrity Program", description: "Monthly functional tests of interlocks and E-stops prevent forced bypass culture and unplanned safety lockouts.", impact: 4, probability: 2, owner: "Maintenance Supervisor", status: "Active", equipment: ["Plant-wide"], maintType: "Safety", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Safety shutdowns / injuries", mtbfImpact: "N/A", mttrImpact: "Avoids multi-day investigations", oeeImpact: "Protects uptime", actions: [] },
    { code: "F-18", title: "Ultrasonic Thickness Mapping on Trommel Shells", description: "Scheduled UT thickness surveys prevent catastrophic shell failure and unplanned multi-day outages.", impact: 5, probability: 2, owner: "Reliability Engineer", status: "Active", equipment: ["Trommel"], maintType: "Predictive", line: "Primary Sort", rootCause: "N/A", costOfInaction: "Catastrophic shell failure", mtbfImpact: "Avoids rare but severe events", mttrImpact: "Planned vs emergency", oeeImpact: "+0.6 pts risk-adjusted", actions: [] },
    { code: "F-19", title: "Critical VFD Parameter Backups", description: "Offline backups of VFD parameters and PLC programs reduce restore time after hardware failure or corruption.", impact: 4, probability: 2, owner: "Automation Engineer", status: "Active", equipment: ["VFD", "PLC"], maintType: "Reliability", line: "Plant-wide", rootCause: "N/A", costOfInaction: "6–12h reconfiguration", mtbfImpact: "Stable", mttrImpact: "−50% control restore MTTR", oeeImpact: "+0.4 pts", actions: [] },
    { code: "F-20", title: "Weekly Reliability Huddle with Production", description: "Cross-functional 20-minute meeting prioritizes defects by production impact and aligns maintenance windows.", impact: 3, probability: 1, owner: "Maintenance Planner", status: "Active", equipment: ["Plant-wide"], maintType: "Planning", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Mis-prioritized work", mtbfImpact: "Indirect", mttrImpact: "Better resource focus", oeeImpact: "+0.3 pts", actions: [] },
    { code: "F-21", title: "Dust Collector Differential Pressure Control", description: "ΔP-based pulse cleaning and filter PM protects air quality, optical optics, and conveyor bearings from abrasive dust.", impact: 4, probability: 2, owner: "Reliability Engineer", status: "Active", equipment: ["Dust Collector"], maintType: "Preventive", line: "Utilities", rootCause: "N/A", costOfInaction: "Accelerated asset wear", mtbfImpact: "+6% area assets", mttrImpact: "Fewer dust-related faults", oeeImpact: "+0.5 pts", actions: [] },
    { code: "F-22", title: "Magnetic Separator Wrap Inspection Routine", description: "Daily wrap removal on overband magnets prevents belt and drum damage and ferro carryover to ECS rotors.", impact: 5, probability: 2, owner: "Maintenance Supervisor", status: "Active", equipment: ["Overband Magnet", "Eddy Current"], maintType: "Preventive", line: "Metal Recovery", rootCause: "N/A", costOfInaction: "ECS rotor destruction risk", mtbfImpact: "Critical protection of ECS", mttrImpact: "Avoids weeks-long ECS outage", oeeImpact: "+0.9 pts metal line", actions: [] },
    { code: "F-23", title: "Training Matrix for Optical Recipe Operators", description: "Documented competency for recipe changes prevents purity loss events that force rework and unplanned stops.", impact: 4, probability: 2, owner: "Maintenance Planner", status: "Active", equipment: ["Optical Sorter"], maintType: "Quality", line: "Optical", rootCause: "N/A", costOfInaction: "Off-spec product & reprocess", mtbfImpact: "Process stability", mttrImpact: "Fewer recipe recovery events", oeeImpact: "+0.7 pts quality OEE", actions: [] },
  ].map((x) => enrichSwot(x, "Strength"));

  const SWOT_WEAKNESSES = [
    { code: "D-01", title: "No Permanent PdM on Optical / AI Vision Sorters", description: "No permanent vibration, temperature, or image-quality sensors. Lens contamination and degradation failures occur unexpectedly.", impact: 5, probability: 5, owner: "Reliability Engineer", status: "Active", equipment: ["Optical Sorter", "AI Vision"], maintType: "Predictive", line: "Optical", rootCause: "PdM scope historically limited to rotating assets", costOfInaction: "$180k–$350k/year lost throughput", mtbfImpact: "Unplanned optical stops −18% MTBF vs peer plants", mttrImpact: "Long diagnosis on vision faults", oeeImpact: "−2.5 pts OEE risk", actions: [{ title: "Deploy camera window air purge + image QA metrics", owner: "Automation Engineer", priority: "red", due: "2026-08-30" }, { title: "Add thermal sensors on sorter PCs/GPUs", owner: "Reliability Engineer", priority: "yellow", due: "2026-09-15" }] },
    { code: "D-02", title: "CMMS Not Integrated with SCADA/PLC", description: "Work orders are created manually. No automatic triggers from fault codes, runtime hours, or tons processed.", impact: 5, probability: 5, owner: "Automation Engineer", status: "In Progress", equipment: ["PLC", "SCADA", "CMMS"], maintType: "Digital", line: "Plant-wide", rootCause: "Siloed OT/IT projects", costOfInaction: "Delayed response + missed PM by usage", mtbfImpact: "−10% opportunity MTBF", mttrImpact: "+20% admin delay in WO start", oeeImpact: "−1.5 pts", actions: [{ title: "Pilot runtime-hour PM triggers on balers", owner: "Maintenance Planner", priority: "red", due: "2026-10-01" }] },
    { code: "D-03", title: "High Baler MTTR — Missing Hydraulic Kits", description: "No pre-built kits for major HPU maintenance. Each intervention requires parts hunting and delays isolation windows.", impact: 5, probability: 4, owner: "Spare Parts Coordinator", status: "Active", equipment: ["Baler", "HPU"], maintType: "Corrective", line: "Baling", rootCause: "BOM incomplete / kitting not funded", costOfInaction: "4–10 extra hours per major job", mtbfImpact: "Secondary damage risk", mttrImpact: "+40% baler hydraulic MTTR", oeeImpact: "−1.8 pts baling", actions: [{ title: "Build AA hydraulic kits (seals, filters, hoses)", owner: "Spare Parts Coordinator", priority: "red", due: "2026-07-31" }] },
    { code: "D-04", title: "Incomplete Asset BOM Below Subassembly Level", description: "Many conveyors and screens lack component-level BOM, blocking accurate spare planning and digital twin readiness.", impact: 4, probability: 4, owner: "Reliability Engineer", status: "Active", equipment: ["Conveyors", "Screens"], maintType: "Asset Mgmt", line: "Plant-wide", rootCause: "As-built never digitized", costOfInaction: "Wrong parts ordered; delays", mtbfImpact: "Indirect", mttrImpact: "+25% parts-related delay", oeeImpact: "−0.8 pts", actions: [] },
    { code: "D-05", title: "Reactive Culture on Non-Critical Conveyors", description: "B/C conveyors often run-to-failure, creating cascade stops on transfer chutes and unexpected overtime.", impact: 3, probability: 4, owner: "Maintenance Supervisor", status: "Active", equipment: ["Transfer Conveyor"], maintType: "Corrective", line: "Primary Sort", rootCause: "Resource focus on AA only", costOfInaction: "Overtime + spill cleanup", mtbfImpact: "Low conveyor MTBF", mttrImpact: "Emergency response mode", oeeImpact: "−0.6 pts", actions: [] },
    { code: "D-06", title: "Limited Ultrasonic Air-Leak Survey Cadence", description: "Air leaks inflate compressor load and starve sorter ejection banks during peak demand.", impact: 4, probability: 4, owner: "Reliability Engineer", status: "Active", equipment: ["Air Compressor", "Pneumatic Network"], maintType: "Predictive", line: "Utilities", rootCause: "Surveys ad-hoc", costOfInaction: "Energy + sorter miss-ejects", mtbfImpact: "Valve wear up", mttrImpact: "Pressure-related stops", oeeImpact: "−1.0 pt optical", actions: [] },
    { code: "D-07", title: "No Real-Time WO Backlog Aging Dashboard for Supervisors", description: "Backlog age is reviewed weekly in spreadsheets; critical defects age past risk thresholds unnoticed.", impact: 4, probability: 4, owner: "Maintenance Planner", status: "In Progress", equipment: ["CMMS"], maintType: "Planning", line: "Plant-wide", rootCause: "Dashboard not built", costOfInaction: "Defects escalate to failures", mtbfImpact: "−5%", mttrImpact: "Larger repairs", oeeImpact: "−0.7 pts", actions: [] },
    { code: "D-08", title: "Single-Source Dependency for ECS Rotor Bearings", description: "High-speed rotor bearings for Eddy Current have long lead time and no dual source approved.", impact: 5, probability: 3, owner: "Spare Parts Coordinator", status: "Active", equipment: ["Eddy Current"], maintType: "Spares", line: "Metal Recovery", rootCause: "OEM exclusivity", costOfInaction: "Weeks of metal line loss", mtbfImpact: "N/A", mttrImpact: "Catastrophic if no spare", oeeImpact: "−3.0 pts metal line risk", actions: [] },
    { code: "D-09", title: "Inconsistent Lubrication Quantities on Disc Screens", description: "Grease volumes not standardized; over/under greasing accelerates bearing failures in dusty environment.", impact: 4, probability: 4, owner: "Maintenance Supervisor", status: "Active", equipment: ["Disc Screen", "OCC Screen"], maintType: "Preventive", line: "Primary Sort", rootCause: "No lubrication standard work", costOfInaction: "Bearing failures monthly", mtbfImpact: "−15% screen bearing MTBF", mttrImpact: "2–4h changeouts", oeeImpact: "−0.9 pts", actions: [] },
    { code: "D-10", title: "Manual Tracking of Optical Recipe Changes", description: "Recipe edits lack version control in CMMS; purity regressions hard to correlate with maintenance events.", impact: 4, probability: 3, owner: "Automation Engineer", status: "Active", equipment: ["Optical Sorter"], maintType: "Digital", line: "Optical", rootCause: "Process not integrated", costOfInaction: "Quality losses misclassified", mtbfImpact: "Process instability", mttrImpact: "Longer troubleshooting", oeeImpact: "−1.2 pts quality OEE", actions: [] },
    { code: "D-11", title: "Insufficient Night-Shift Specialized Coverage", description: "Hydraulic and automation specialists concentrated on day shift; night failures wait longer.", impact: 4, probability: 4, owner: "Maintenance Supervisor", status: "Active", equipment: ["Plant-wide"], maintType: "Labor", line: "Plant-wide", rootCause: "Crew model", costOfInaction: "Extended night MTTR", mtbfImpact: "Secondary damage", mttrImpact: "+35% night MTTR on specialty faults", oeeImpact: "−1.0 pt", actions: [] },
    { code: "D-12", title: "Chute Wear Liners Not Thickness-Mapped", description: "Impact walls and transfer chutes lack thickness CM points; holes appear as sudden spills and area stops.", impact: 3, probability: 4, owner: "Reliability Engineer", status: "Active", equipment: ["Chutes"], maintType: "Predictive", line: "Primary Sort", rootCause: "No UT plan", costOfInaction: "Spill events + clean-up", mtbfImpact: "Unplanned stops", mttrImpact: "Emergency liner jobs", oeeImpact: "−0.5 pts", actions: [] },
    { code: "D-13", title: "PM Windows Conflict with Peak Inbound Tons", description: "Planning calendar not fully aligned with inbound forecast; PMs deferred then fail during peaks.", impact: 4, probability: 4, owner: "Maintenance Planner", status: "In Progress", equipment: ["Plant-wide"], maintType: "Planning", line: "Plant-wide", rootCause: "Weak ops-maintenance integration", costOfInaction: "Deferred PM risk", mtbfImpact: "−8%", mttrImpact: "Peak-time repairs harder", oeeImpact: "−1.3 pts peak days", actions: [] },
    { code: "D-14", title: "Limited Condition Monitoring on Bag Breaker Rotors", description: "Rotor knives and balance not instrumented; catastrophic knife loss damages downstream belts.", impact: 4, probability: 3, owner: "Reliability Engineer", status: "Active", equipment: ["Bag Breaker"], maintType: "Predictive", line: "Infeed", rootCause: "Asset under-scoped", costOfInaction: "Belt shredding events", mtbfImpact: "Low on bag breaker", mttrImpact: "Major rebuilds", oeeImpact: "−0.8 pts infeed", actions: [] },
    { code: "D-15", title: "Work Order Cause Codes Not Enforced", description: "Technicians close WOs without cause codes; weakens FMEA and FRACAS quality.", impact: 3, probability: 5, owner: "Maintenance Planner", status: "Active", equipment: ["CMMS"], maintType: "Reliability", line: "Plant-wide", rootCause: "Process discipline", costOfInaction: "Blind reliability program", mtbfImpact: "Missed gains", mttrImpact: "Repeat failures", oeeImpact: "−0.4 pts long-term", actions: [] },
    { code: "D-16", title: "No RUL Models for Critical Belts", description: "Belt replacements calendar-based; some belts fail early under glass abrasion without predictive signal.", impact: 4, probability: 4, owner: "Reliability Engineer", status: "Proposed", equipment: ["Conveyors"], maintType: "Predictive", line: "Primary Sort", rootCause: "No thickness/run-hour model", costOfInaction: "Unplanned belt changes", mtbfImpact: "Variable", mttrImpact: "6–12h belt jobs", oeeImpact: "−1.0 pt", actions: [] },
    { code: "D-17", title: "Fire Suppression Inspection Gaps Near Bale Storage", description: "Inspection lag on detectors near combustible bale storage increases fire risk and total plant outage potential.", impact: 5, probability: 3, owner: "Maintenance Supervisor", status: "Active", equipment: ["Fire Suppression"], maintType: "Safety", line: "Storage", rootCause: "Contractor schedule slip", costOfInaction: "Catastrophic outage risk", mtbfImpact: "N/A", mttrImpact: "Plant-wide stop", oeeImpact: "Extreme risk", actions: [] },
    { code: "D-18", title: "Partial Shadow Board Coverage in Tool Crib", description: "Incomplete tool visual control increases FOD risk and search time during breakdowns.", impact: 3, probability: 3, owner: "Spare Parts Coordinator", status: "Active", equipment: ["Tool Crib"], maintType: "Tools", line: "Plant-wide", rootCause: "Program incomplete", costOfInaction: "FOD + MTTR inflation", mtbfImpact: "FOD-induced damage", mttrImpact: "+10–15 min tool search", oeeImpact: "−0.2 pts", actions: [] },
    { code: "D-19", title: "SCADA Alarm Flood Without Maintenance Prioritization", description: "High alarm rates desensitize operators; maintenance-critical alarms buried among process noise.", impact: 4, probability: 4, owner: "Automation Engineer", status: "In Progress", equipment: ["SCADA"], maintType: "Digital", line: "Plant-wide", rootCause: "Alarm rationalization incomplete", costOfInaction: "Missed early warnings", mtbfImpact: "−6%", mttrImpact: "Late detection", oeeImpact: "−0.9 pts", actions: [] },
    { code: "D-20", title: "No Formal Criticality Ranking Refresh Since Commissioning", description: "Asset criticality (AA/A/B/C) outdated after layout changes; PM intensity misaligned to current bottlenecks.", impact: 4, probability: 3, owner: "Reliability Engineer", status: "Proposed", equipment: ["Plant-wide"], maintType: "Reliability", line: "Plant-wide", rootCause: "No annual RCM refresh", costOfInaction: "Wrong PM focus", mtbfImpact: "Suboptimal", mttrImpact: "Wrong spares stocking", oeeImpact: "−1.0 pt potential", actions: [] },
  ].map((x) => enrichSwot(x, "Weakness"));

  const SWOT_OPPORTUNITIES = [
    { code: "O-01", title: "Wireless Vibration Sensors + AI RUL", description: "Deploy wireless sensors on gearboxes/motors/bearings with AI Remaining Useful Life models to shift from calendar PM to CBM.", impact: 5, probability: 3, owner: "Reliability Engineer", status: "Proposed", equipment: ["Gearboxes", "Motors"], maintType: "Predictive", line: "Plant-wide", rootCause: "Technology available", costOfInaction: "Missed 10–15% downtime reduction", mtbfImpact: "+15% target MTBF", mttrImpact: "Planned interventions", oeeImpact: "+1.5–2.0 pts", actions: [{ title: "Pilot 24 sensors on AA drives", owner: "Reliability Engineer", priority: "red", due: "2026-11-30" }] },
    { code: "O-02", title: "Full RCM Study on Top 8 Critical Assets", description: "Apply RCM to Balers, Main Inclines, Optical Sorters, ECS, Trommel, and Disc Screens to optimize PM tasks.", impact: 5, probability: 4, owner: "Reliability Engineer", status: "Proposed", equipment: ["AA Assets"], maintType: "Reliability", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Over/under maintenance", mtbfImpact: "+8–12%", mttrImpact: "Right tasks", oeeImpact: "+1.2 pts", actions: [] },
    { code: "O-03", title: "TPM Autonomous Maintenance Pillar", description: "Train operators with tablets for daily belt tracking, sensor cleaning, and basic lubrication—catch defects early.", impact: 4, probability: 4, owner: "Maintenance Supervisor", status: "Proposed", equipment: ["Conveyors", "Optical Sorter"], maintType: "TPM", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Defects grow overnight", mtbfImpact: "+6%", mttrImpact: "Fewer emergency calls", oeeImpact: "+0.8 pts", actions: [] },
    { code: "O-04", title: "CMMS–SCADA Event Bridge", description: "Auto-create WOs from critical fault codes and runtime counters; reduce human lag in response.", impact: 5, probability: 3, owner: "Automation Engineer", status: "Proposed", equipment: ["SCADA", "CMMS"], maintType: "Digital", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Manual latency", mtbfImpact: "+5%", mttrImpact: "−20% response delay", oeeImpact: "+0.9 pts", actions: [] },
    { code: "O-05", title: "Optical Image Quality KPI to CMMS", description: "Feed sorter image sharpness/contamination metrics into alerts and PM triggers for lens/window cleaning.", impact: 5, probability: 3, owner: "Automation Engineer", status: "Proposed", equipment: ["Optical Sorter"], maintType: "Predictive", line: "Optical", rootCause: "N/A", costOfInaction: "Sudden purity loss", mtbfImpact: "+10% optical process stability", mttrImpact: "Earlier cleaning", oeeImpact: "+1.4 pts quality OEE", actions: [] },
    { code: "O-06", title: "Strategic Consignment Stock for Pellenc Parts", description: "Vendor-managed inventory for cameras, valve banks, and LED modules cuts lead-time risk.", impact: 5, probability: 3, owner: "Spare Parts Coordinator", status: "Proposed", equipment: ["Optical Sorter"], maintType: "Spares", line: "Optical", rootCause: "N/A", costOfInaction: "8–16 week outages", mtbfImpact: "N/A", mttrImpact: "−70% parts wait", oeeImpact: "+1.5 pts risk-adjusted", actions: [] },
    { code: "O-07", title: "Ultrasound Lubrication Program", description: "Grease bearings to ultrasound signal rather than fixed shots; reduce over-greasing failures in dusty zones.", impact: 4, probability: 4, owner: "Reliability Engineer", status: "Proposed", equipment: ["Bearings"], maintType: "Predictive", line: "Primary Sort", rootCause: "N/A", costOfInaction: "Bearing failures", mtbfImpact: "+12% bearing MTBF", mttrImpact: "Fewer changeouts", oeeImpact: "+0.7 pts", actions: [] },
    { code: "O-08", title: "Digital Twin of Baling Line Hydraulics", description: "Model HPU pressure/flow vs cycle time to detect valve degradation before density loss and jams.", impact: 4, probability: 3, owner: "Reliability Engineer", status: "Proposed", equipment: ["Baler", "HPU"], maintType: "Predictive", line: "Baling", rootCause: "N/A", costOfInaction: "Density & stoppage issues", mtbfImpact: "+8%", mttrImpact: "Targeted rebuilds", oeeImpact: "+0.6 pts", actions: [] },
    { code: "O-09", title: "Standard Kitting for All AA Corrective Jobs", description: "Pre-staged kits for top 20 failure modes slash wrench time and parts hunting.", impact: 4, probability: 4, owner: "Spare Parts Coordinator", status: "In Progress", equipment: ["AA Assets"], maintType: "Corrective", line: "Plant-wide", rootCause: "N/A", costOfInaction: "High MTTR", mtbfImpact: "Less secondary damage", mttrImpact: "−25% MTTR", oeeImpact: "+1.0 pt", actions: [] },
    { code: "O-10", title: "Mobile ePTW + LOTO App for Technicians", description: "Electronic permits accelerate safe isolation while improving audit trail completeness.", impact: 3, probability: 4, owner: "Maintenance Supervisor", status: "Proposed", equipment: ["Plant-wide"], maintType: "Safety", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Paper delays", mtbfImpact: "N/A", mttrImpact: "−10% admin MTTR", oeeImpact: "+0.3 pts", actions: [] },
    { code: "O-11", title: "Weibull-Driven Replacement Intervals", description: "Replace calendar intervals with statistical life models for belts, knives, and screen discs.", impact: 4, probability: 3, owner: "Reliability Engineer", status: "Proposed", equipment: ["Wear Parts"], maintType: "Reliability", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Over-maintenance cost", mtbfImpact: "Optimized", mttrImpact: "Fewer emergency wears", oeeImpact: "+0.5 pts", actions: [] },
    { code: "O-12", title: "Centralized Alarm Rationalization Project", description: "Reduce nuisance alarms 60% and promote maintenance-critical alarms to dedicated queue.", impact: 4, probability: 4, owner: "Automation Engineer", status: "Proposed", equipment: ["SCADA"], maintType: "Digital", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Alarm fatigue", mtbfImpact: "+5%", mttrImpact: "Faster detection", oeeImpact: "+0.6 pts", actions: [] },
    { code: "O-13", title: "Contractor KPI Scorecards for Specialty Work", description: "Score OEM/service partners on MTTR, rework, and documentation quality for baler and optical work.", impact: 3, probability: 4, owner: "Maintenance Planner", status: "Proposed", equipment: ["OEM Services"], maintType: "Quality", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Poor vendor MTTR", mtbfImpact: "Rework reduction", mttrImpact: "Vendor accountability", oeeImpact: "+0.4 pts", actions: [] },
    { code: "O-14", title: "Energy-Aware Compressor Sequencing", description: "Optimize compressor cascade to hold pressure for sorters while cutting energy and starts/stops.", impact: 3, probability: 4, owner: "Automation Engineer", status: "Proposed", equipment: ["Air Compressor"], maintType: "Utilities", line: "Utilities", rootCause: "N/A", costOfInaction: "Energy + pressure dips", mtbfImpact: "+ compressor life", mttrImpact: "Fewer pressure stops", oeeImpact: "+0.5 pts optical", actions: [] },
    { code: "O-15", title: "FMEA Library Linked to PM Tasks", description: "Connect failure modes to PM tasks and spares so every PM has a reliability purpose.", impact: 4, probability: 3, owner: "Reliability Engineer", status: "Proposed", equipment: ["Plant-wide"], maintType: "Reliability", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Zombie PMs", mtbfImpact: "+7%", mttrImpact: "Right first time", oeeImpact: "+0.6 pts", actions: [] },
    { code: "O-16", title: "AR Work Instructions for Complex Isolations", description: "Augmented reality guides for LOTO and optical module swaps reduce human error and MTTR.", impact: 3, probability: 3, owner: "Maintenance Planner", status: "Proposed", equipment: ["Optical Sorter", "MCC"], maintType: "Digital", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Error risk", mtbfImpact: "Less rework", mttrImpact: "−15% complex jobs", oeeImpact: "+0.3 pts", actions: [] },
    { code: "O-17", title: "Glass Abrasion Special PM Campaign", description: "Temporary increased inspection frequency for trommel, discs, and belts while glass content is high.", impact: 5, probability: 4, owner: "Maintenance Planner", status: "In Progress", equipment: ["Trommel", "Disc Screen", "Belts"], maintType: "Preventive", line: "Primary Sort", rootCause: "Feedstock change", costOfInaction: "Accelerated wear failures", mtbfImpact: "Stabilizes MTBF", mttrImpact: "Planned wear swaps", oeeImpact: "+1.0 pt defense", actions: [] },
    { code: "O-18", title: "Spare Parts Min/Max AI Optimization", description: "Use consumption + lead time + criticality to set min/max and reduce both stockouts and excess.", impact: 4, probability: 3, owner: "Spare Parts Coordinator", status: "Proposed", equipment: ["Warehouse"], maintType: "Spares", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Capital tied / stockouts", mtbfImpact: "N/A", mttrImpact: "− waiting time", oeeImpact: "+0.7 pts", actions: [] },
    { code: "O-19", title: "Night-Shift Specialist On-Call SLA", description: "Formal 30-minute on-call SLA for hydraulics/automation reduces night MTTR without full staffing.", impact: 4, probability: 4, owner: "Maintenance Supervisor", status: "Proposed", equipment: ["Plant-wide"], maintType: "Labor", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Long night stops", mtbfImpact: "Less secondary damage", mttrImpact: "−30% night specialty MTTR", oeeImpact: "+0.8 pts", actions: [] },
    { code: "O-20", title: "ECS Protection Interlock Upgrade", description: "Enhance ferro-detection interlocks upstream of ECS to protect high-value rotor assemblies.", impact: 5, probability: 3, owner: "Automation Engineer", status: "Proposed", equipment: ["Eddy Current", "Magnet"], maintType: "Reliability", line: "Metal Recovery", rootCause: "N/A", costOfInaction: "Rotor destruction", mtbfImpact: "Protects ECS life", mttrImpact: "Avoids multi-week outage", oeeImpact: "+1.2 pts risk", actions: [] },
    { code: "O-21", title: "Reliability-Centered Spare Criticality Review", description: "Re-rank spares AA/A/B with dual-source strategy for proprietary optical and ECS parts.", impact: 5, probability: 3, owner: "Spare Parts Coordinator", status: "Proposed", equipment: ["Optical Sorter", "ECS"], maintType: "Spares", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Lead time risk", mtbfImpact: "N/A", mttrImpact: "Parts availability", oeeImpact: "+1.0 pt risk", actions: [] },
    { code: "O-22", title: "Integrated Maintenance Cost per Ton KPI", description: "Track maintenance cost / ton processed to link reliability actions to unit economics of the MRF.", impact: 3, probability: 4, owner: "Maintenance Planner", status: "Proposed", equipment: ["Plant-wide"], maintType: "Cost", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Blind cost drivers", mtbfImpact: "Indirect", mttrImpact: "Indirect", oeeImpact: "Better OEE cost tradeoffs", actions: [] },
    { code: "O-23", title: "Predictive Fire Risk Scoring Near Bunkers", description: "Combine thermal cameras + dust levels + bale density for early fire risk alerts.", impact: 5, probability: 3, owner: "Maintenance Supervisor", status: "Proposed", equipment: ["Bunkers", "Storage"], maintType: "Safety", line: "Storage", rootCause: "N/A", costOfInaction: "Catastrophic fire", mtbfImpact: "N/A", mttrImpact: "Plant outage prevention", oeeImpact: "Extreme risk reduction", actions: [] },
    { code: "O-24", title: "Cross-Plant Benchmark of Optical Uptime", description: "Benchmark sorter availability and purity vs peer MRFs to set realistic stretch targets.", impact: 3, probability: 3, owner: "Reliability Engineer", status: "Proposed", equipment: ["Optical Sorter"], maintType: "Reliability", line: "Optical", rootCause: "N/A", costOfInaction: "Low ambition targets", mtbfImpact: "Focus actions", mttrImpact: "Focus actions", oeeImpact: "+0.5 pts via gap close", actions: [] },
    { code: "O-25", title: "Closed-Loop CAPA from SWOT Actions", description: "Every SWOT mitigation becomes tracked CAPA with WO/project links in DOMINIUS.", impact: 4, probability: 4, owner: "Reliability Engineer", status: "In Progress", equipment: ["CMMS"], maintType: "Reliability", line: "Plant-wide", rootCause: "N/A", costOfInaction: "Actions die in slides", mtbfImpact: "Realized gains", mttrImpact: "Realized gains", oeeImpact: "+1.0 pt if executed", actions: [] },
  ].map((x) => enrichSwot(x, "Opportunity"));

  const SWOT_THREATS = [
    { code: "A-01", title: "Long Lead Time Proprietary Optical Spares (8–16 weeks)", description: "Critical Pellenc/AI vision components from single sources; failure can idle optical capacity for months.", impact: 5, probability: 4, owner: "Spare Parts Coordinator", status: "Active", equipment: ["Optical Sorter"], maintType: "Spares", line: "Optical", rootCause: "OEM monopoly + global logistics", costOfInaction: "$0.5M–$2M/year exposure", mtbfImpact: "N/A", mttrImpact: "Weeks of wait", oeeImpact: "−4 to −8 pts if realized", actions: [{ title: "Safety stock + consignment + alternate source R&D", owner: "Spare Parts Coordinator", priority: "red", due: "2026-08-15" }] },
    { code: "A-02", title: "Accelerated Wear from Higher Glass/Abrasives", description: "Current feedstock has higher glass; trommel, disc screens, and belts wear faster without PM redesign.", impact: 5, probability: 5, owner: "Reliability Engineer", status: "Active", equipment: ["Trommel", "Disc Screen", "Belts"], maintType: "Preventive", line: "Primary Sort", rootCause: "Inbound stream change", costOfInaction: "Cascade failures", mtbfImpact: "−20% wear parts MTBF", mttrImpact: "More changeouts", oeeImpact: "−2.0 pts", actions: [{ title: "UT wear study + interval acceleration", owner: "Reliability Engineer", priority: "red", due: "2026-07-25" }] },
    { code: "A-03", title: "OT Cyber Vulnerability (Unsegmented PLC/SCADA)", description: "Automation network lacks OT/IT segmentation; cyber event could stop entire plant simultaneously.", impact: 5, probability: 3, owner: "Automation Engineer", status: "In Progress", equipment: ["PLC", "SCADA"], maintType: "Digital", line: "Plant-wide", rootCause: "Legacy network design", costOfInaction: "Total plant stop", mtbfImpact: "N/A", mttrImpact: "Days–weeks recovery", oeeImpact: "Catastrophic", actions: [{ title: "OT segmentation + offline PLC backups + IR plan", owner: "Automation Engineer", priority: "red", due: "2026-09-30" }] },
    { code: "A-04", title: "Lithium Battery Fire Risk in Inbound Stream", description: "Increasing Li-ion devices in MSW/single stream raise fire risk on tip floor, bunkers, and conveyors.", impact: 5, probability: 4, owner: "Maintenance Supervisor", status: "Active", equipment: ["Tip Floor", "Conveyors", "Bunkers"], maintType: "Safety", line: "Infeed", rootCause: "Feedstock contamination", costOfInaction: "Major fire outage", mtbfImpact: "Asset destruction", mttrImpact: "Weeks of rebuild", oeeImpact: "Extreme", actions: [] },
    { code: "A-05", title: "OEM Firmware Changes Breaking Recipes", description: "Uncontrolled optical firmware updates can invalidate recipes and drop purity overnight.", impact: 4, probability: 3, owner: "Automation Engineer", status: "Active", equipment: ["Optical Sorter"], maintType: "Digital", line: "Optical", rootCause: "Change control gaps", costOfInaction: "Quality crisis", mtbfImpact: "Process instability", mttrImpact: "Long recipe recovery", oeeImpact: "−1.5 pts", actions: [] },
    { code: "A-06", title: "Skilled Labor Shortage for Hydraulics/Automation", description: "Market shortage of multi-skilled techs threatens night coverage and knowledge retention.", impact: 4, probability: 4, owner: "Maintenance Supervisor", status: "Active", equipment: ["Plant-wide"], maintType: "Labor", line: "Plant-wide", rootCause: "Labor market", costOfInaction: "Rising MTTR", mtbfImpact: "Secondary damage", mttrImpact: "+25%", oeeImpact: "−1.0 pt", actions: [] },
    { code: "A-07", title: "Power Quality Events Damaging VFDs", description: "Utility sags/spikes stress VFDs on large conveyors and baler motors without full protection.", impact: 4, probability: 3, owner: "Automation Engineer", status: "Active", equipment: ["VFD", "MCC"], maintType: "Electrical", line: "Plant-wide", rootCause: "Grid + protection gaps", costOfInaction: "VFD failures", mtbfImpact: "− VFD MTBF", mttrImpact: "Long lead VFDs", oeeImpact: "−1.2 pts", actions: [] },
    { code: "A-08", title: "Hydraulic Oil Contamination from Poor Filtration", description: "If kidney loops offline, particle counts rise and baler pumps fail prematurely.", impact: 4, probability: 3, owner: "Reliability Engineer", status: "Active", equipment: ["HPU", "Baler"], maintType: "Predictive", line: "Baling", rootCause: "Filtration discipline", costOfInaction: "Pump rebuilds", mtbfImpact: "−15% HPU", mttrImpact: "Major jobs", oeeImpact: "−0.9 pts", actions: [] },
    { code: "A-09", title: "Extreme Heat Stressing Optical PCs/GPUs", description: "Seasonal heat raises sorter computer temperatures, causing thermal throttling and stops.", impact: 4, probability: 4, owner: "Reliability Engineer", status: "Active", equipment: ["Optical Sorter"], maintType: "Predictive", line: "Optical", rootCause: "HVAC capacity", costOfInaction: "Summer downtime spike", mtbfImpact: "Seasonal drop", mttrImpact: "Cool-down delays", oeeImpact: "−1.0 pt summer", actions: [] },
    { code: "A-10", title: "Regulatory Tightening on Dust/Silica Exposure", description: "Stricter exposure limits may force unplanned engineering controls and downtime for upgrades.", impact: 3, probability: 3, owner: "Maintenance Supervisor", status: "Active", equipment: ["Dust Collector"], maintType: "Safety", line: "Plant-wide", rootCause: "Regulatory trend", costOfInaction: "Forced outages", mtbfImpact: "N/A", mttrImpact: "Project outages", oeeImpact: "Temporary dips", actions: [] },
    { code: "A-11", title: "Single Baler Bottleneck for Multiple Products", description: "One primary baler path; failure backs up entire plant storage and inbound.", impact: 5, probability: 3, owner: "Maintenance Planner", status: "Active", equipment: ["Baler"], maintType: "Reliability", line: "Baling", rootCause: "Layout constraint", costOfInaction: "Plant bottleneck", mtbfImpact: "Critical node", mttrImpact: "Whole plant impact", oeeImpact: "−3.0 pts if down", actions: [] },
    { code: "A-12", title: "Counterfeit or Low-Quality Aftermarket Belts", description: "Cheap belts fail early under glass abrasion, increasing unplanned changeouts.", impact: 3, probability: 3, owner: "Spare Parts Coordinator", status: "Active", equipment: ["Belts"], maintType: "Spares", line: "Primary Sort", rootCause: "Cost pressure", costOfInaction: "Repeat belt jobs", mtbfImpact: "− belt life", mttrImpact: "More jobs", oeeImpact: "−0.6 pts", actions: [] },
    { code: "A-13", title: "Water Ingress into Electrical Rooms", description: "Roof/drain failures threaten MCC rooms; moisture events create multi-day electrical outages.", impact: 5, probability: 2, owner: "Maintenance Supervisor", status: "Active", equipment: ["Electrical Room", "MCC"], maintType: "Facilities", line: "Utilities", rootCause: "Building integrity", costOfInaction: "Major electrical outage", mtbfImpact: "Catastrophic risk", mttrImpact: "Days", oeeImpact: "Severe", actions: [] },
    { code: "A-14", title: "Knowledge Loss from Senior Tech Retirement", description: "Tribal knowledge on baler hydraulics and trommel alignment not fully documented.", impact: 4, probability: 4, owner: "Maintenance Supervisor", status: "Active", equipment: ["Baler", "Trommel"], maintType: "Labor", line: "Plant-wide", rootCause: "Demographics", costOfInaction: "MTTR inflation", mtbfImpact: "Quality of repair down", mttrImpact: "+30%", oeeImpact: "−0.8 pts", actions: [] },
    { code: "A-15", title: "Supply Chain Disruption for Steel & Wire", description: "Baling wire and structural steel lead times volatile; can stop shipping of finished bales.", impact: 4, probability: 3, owner: "Spare Parts Coordinator", status: "Active", equipment: ["Baler"], maintType: "Spares", line: "Baling", rootCause: "Market volatility", costOfInaction: "Cannot bale product", mtbfImpact: "N/A", mttrImpact: "Process stop", oeeImpact: "−2.0 pts", actions: [] },
    { code: "A-16", title: "Unplanned Production Surges Overloading Assets", description: "Inbound campaigns push tph above design; accelerates failures if PM not flexed.", impact: 4, probability: 4, owner: "Maintenance Planner", status: "Active", equipment: ["Plant-wide"], maintType: "Planning", line: "Plant-wide", rootCause: "Commercial peaks", costOfInaction: "Failure clusters", mtbfImpact: "−12% peak periods", mttrImpact: "Resource contention", oeeImpact: "−1.5 pts peaks", actions: [] },
    { code: "A-17", title: "Insurance / Code Changes on Fire Systems", description: "Insurer requirements may mandate system upgrades with forced downtime windows.", impact: 3, probability: 3, owner: "Maintenance Planner", status: "Active", equipment: ["Fire Suppression"], maintType: "Safety", line: "Plant-wide", rootCause: "External requirement", costOfInaction: "Coverage risk", mtbfImpact: "N/A", mttrImpact: "Project outages", oeeImpact: "Temporary", actions: [] },
    { code: "A-18", title: "Sabotage / Unauthorized Bypass of Safety Devices", description: "Pressure to run may tempt interlock bypasses, creating severe injury and multi-day investigations.", impact: 5, probability: 2, owner: "Maintenance Supervisor", status: "Active", equipment: ["Plant-wide"], maintType: "Safety", line: "Plant-wide", rootCause: "Culture risk", costOfInaction: "Catastrophic HSE event", mtbfImpact: "N/A", mttrImpact: "Plant stop for investigation", oeeImpact: "Severe", actions: [] },
  ].map((x) => enrichSwot(x, "Threat"));

  function enrichSwot(item, category) {
    const r = riskLevel(item.impact, item.probability);
    const priority = item.priority || priorityFromRisk(r.score, category === "Strength" ? (r.score >= 10 ? "yellow" : "green") : null);
    // Strengths: invert semantics slightly — high impact + low probability = strong green
    let prio = priority;
    if (category === "Strength") {
      prio = item.impact >= 5 ? "green" : item.impact >= 4 ? "yellow" : "green";
    } else if (category === "Opportunity") {
      prio = r.score >= 12 ? "red" : r.score >= 8 ? "yellow" : "green";
    } else {
      prio = r.score >= 12 ? "red" : r.score >= 6 ? "yellow" : "green";
    }
    return {
      ...item,
      category,
      riskScore: r.score,
      riskLevel: r.level,
      priority: prio,
      impactLabel: impactLabel(item.impact),
      probabilityLabel: probLabel(item.probability),
      history: [
        { date: "2026-01-15", event: "Item created in DOMINIUS SWOT baseline", user: "Reliability Engineer" },
        { date: "2026-03-01", event: "Reviewed in quarterly reliability council", user: "Maintenance Manager" },
      ],
      links: { projects: [], workOrders: [], strategicPlans: [] },
    };
  }

  function impactLabel(n) {
    return { 1: "Very Low", 2: "Low", 3: "Medium", 4: "High", 5: "Very High" }[n] || "Medium";
  }
  function probLabel(n) {
    return { 1: "Very Low", 2: "Low", 3: "Medium", 4: "High", 5: "Very High" }[n] || "Medium";
  }

  /* ---------- KPI SEED ---------- */
  const KPI = {
    updatedAt: "2026-07-14T14:30:00-04:00",
    plant: "OMNI MRF — Single Stream",
    executive: {
      availability: { value: 96.4, unit: "%", target: 98, trend: -0.3, spark: [97.1, 96.8, 97.0, 96.5, 96.2, 96.4] },
      mtbf: { value: 86.5, unit: "h", target: 100, trend: +2.1, spark: [78, 80, 82, 84, 85, 86.5] },
      mttr: { value: 2.8, unit: "h", target: 2.0, trend: -0.2, spark: [3.4, 3.2, 3.0, 2.9, 2.85, 2.8] },
      oee: { value: 72.5, unit: "%", target: 78, trend: +0.8, spark: [70, 70.5, 71, 71.8, 72.1, 72.5] },
      openWOs: { value: 147, unit: "", target: 120, trend: +12 },
      overduePM: { value: 18, unit: "", target: 0, trend: -3 },
      criticalCM: { value: 9, unit: "", target: 0, trend: +2 },
      criticalSparesOut: { value: 6, unit: "", target: 0, trend: 0 },
      monthlyCost: { value: 248000, unit: "USD", target: 230000, trend: +4.2 },
      assetsUp: { value: 412, unit: "", total: 438 },
      assetsDown: { value: 26, unit: "" },
      lostHours: { value: 64.5, unit: "h", target: 40, trend: +5 },
      activeAlerts: { value: 23, unit: "", target: 10, trend: +4 },
    },
    availabilityByLine: [
      { line: "Infeed / Receiving", value: 97.2, target: 98 },
      { line: "Primary Sort", value: 95.8, target: 98 },
      { line: "Optical Sorting", value: 94.1, target: 97 },
      { line: "Metal Recovery", value: 96.9, target: 98 },
      { line: "Baling", value: 93.5, target: 97 },
      { line: "Utilities", value: 98.4, target: 99 },
    ],
    reliability: {
      mtbf: 86.5,
      mttf: 92.0,
      failures30d: 48,
      failureRate: 0.0116,
      repeatFailures: 11,
      topFailureAssets: [
        { asset: "CV-INC-03 Main Incline", failures: 7, mtbf: 42 },
        { asset: "BAL-01 Single Baler", failures: 6, mtbf: 51 },
        { asset: "OS-Mistral-02", failures: 5, mtbf: 58 },
        { asset: "TRM-01 Trommel", failures: 4, mtbf: 70 },
        { asset: "DS-OCC-01 OCC Screen", failures: 4, mtbf: 68 },
        { asset: "ECS-01 Eddy Current", failures: 3, mtbf: 95 },
        { asset: "CV-SRT-12 Sorting", failures: 3, mtbf: 88 },
        { asset: "BB-01 Bag Breaker", failures: 3, mtbf: 90 },
        { asset: "HPU-BAL-01", failures: 2, mtbf: 120 },
        { asset: "MAG-OVB-02", failures: 2, mtbf: 140 },
      ],
      paretoCauses: [
        { cause: "Bearing failure", count: 12 },
        { cause: "Belt tracking / tear", count: 9 },
        { cause: "Hydraulic leak", count: 7 },
        { cause: "Sensor fouling", count: 6 },
        { cause: "VFD fault", count: 5 },
        { cause: "Other", count: 9 },
      ],
    },
    maintainability: {
      mttr: 2.8,
      responseTime: 0.45,
      diagnosisTime: 0.75,
      repairTime: 1.2,
      waitParts: 0.3,
      waitAuth: 0.1,
      trend: [3.4, 3.2, 3.1, 2.95, 2.85, 2.8],
    },
    preventive: {
      scheduled: 220,
      executed: 202,
      compliance: 91.8,
      overdue: 18,
      upcoming7d: 34,
      hours: 860,
    },
    corrective: {
      open: 62,
      closed30d: 89,
      urgent: 9,
      pending: 14,
      backlog: [
        { age: "0–3d", count: 22 },
        { age: "4–7d", count: 18 },
        { age: "8–14d", count: 12 },
        { age: "15–30d", count: 7 },
        { age: ">30d", count: 3 },
      ],
    },
    predictive: {
      vibration: { routes: 48, alarms: 5 },
      thermography: { routes: 12, alarms: 2 },
      ultrasound: { routes: 8, alarms: 3 },
      oil: { samples: 16, alarms: 1 },
      iot: { sensors: 36, alarms: 4 },
    },
    spares: {
      criticalSKUs: 186,
      belowMin: 6,
      stockouts: 3,
      avgLeadTime: 18,
      topRotation: [
        { sku: "BLT-EP-1200", name: "Belt EP 1200mm", qty: 4 },
        { sku: "BRG-22220", name: "Spherical bearing", qty: 11 },
        { sku: "FLT-HPU-10", name: "HPU return filter", qty: 22 },
        { sku: "SCR-DISC-PU", name: "PU disc OCC", qty: 48 },
        { sku: "NOZ-OS-01", name: "Sorter nozzle", qty: 30 },
      ],
    },
    costs: {
      total: 248000,
      preventive: 98000,
      corrective: 112000,
      predictive: 18000,
      labor: 95000,
      parts: 102000,
      external: 51000,
      byLine: [
        { line: "Baling", cost: 62000 },
        { line: "Optical", cost: 54000 },
        { line: "Primary Sort", cost: 48000 },
        { line: "Infeed", cost: 32000 },
        { line: "Metal", cost: 28000 },
        { line: "Utilities", cost: 24000 },
      ],
    },
    labor: {
      techsAvailable: 22,
      techsTotal: 26,
      manHours: 3520,
      overtime: 280,
      avgOTPerTech: 1.9,
      productivity: 78,
      avgHoursPerWO: 2.4,
      topTechs: [
        { name: "J. Rivera", wos: 42, hours: 96 },
        { name: "A. Chen", wos: 39, hours: 91 },
        { name: "M. Ortiz", wos: 37, hours: 88 },
        { name: "S. Patel", wos: 35, hours: 84 },
        { name: "L. Brooks", wos: 33, hours: 80 },
      ],
    },
    safety: {
      accidents: 0,
      nearMiss: 4,
      electrical: 1,
      mechanical: 2,
      lotoCompliance: 98.5,
      ppeCompliance: 99.1,
      trendNearMiss: [6, 5, 5, 4, 3, 4],
    },
    productionImpact: {
      lostHours: 64.5,
      estLostTons: 820,
      estEconomicImpact: 98400,
      oee: 72.5,
      utilization: 88,
      performance: 84,
      quality: 97.5,
    },
    quality: {
      reworkRate: 3.2,
      repeatRepairs: 11,
      auditFindings: 7,
      firstTimeFix: 91.4,
    },
    alerts: [
      { id: "AL-01", severity: "red", text: "OS-Mistral-02 image quality KPI below threshold (lens contamination suspected)", asset: "OS-Mistral-02" },
      { id: "AL-02", severity: "red", text: "BAL-01 HPU particle count ISO 4406 out of band", asset: "HPU-BAL-01" },
      { id: "AL-03", severity: "red", text: "Critical spare NOZ-OS-01 below minimum (2 left, min 8)", asset: "Warehouse" },
      { id: "AL-04", severity: "yellow", text: "CV-INC-03 vibration overall velocity trending up 18% / 14d", asset: "CV-INC-03" },
      { id: "AL-05", severity: "yellow", text: "18 PM routes overdue — 4 on AA assets", asset: "Plant-wide" },
      { id: "AL-06", severity: "yellow", text: "Compressed air dew point approaching limit (+2°C margin)", asset: "Air Dryer" },
      { id: "AL-07", severity: "red", text: "ECS-01 ferro detection near trip — inspect overband wraps", asset: "ECS-01" },
      { id: "AL-08", severity: "yellow", text: "Night shift open critical CM > 8h without specialist", asset: "Plant-wide" },
    ],
    rankings: {
      mostFailures: [
        { name: "CV-INC-03", value: 7 },
        { name: "BAL-01", value: 6 },
        { name: "OS-Mistral-02", value: 5 },
        { name: "TRM-01", value: 4 },
        { name: "DS-OCC-01", value: 4 },
      ],
      mostCostly: [
        { name: "BAL-01", value: 42000 },
        { name: "OS-Mistral-02", value: 38000 },
        { name: "TRM-01", value: 29000 },
        { name: "ECS-01", value: 24000 },
        { name: "CV-INC-03", value: 18000 },
      ],
      lowestAvailability: [
        { name: "BAL-01", value: 91.2 },
        { name: "OS-Mistral-02", value: 92.4 },
        { name: "CV-INC-03", value: 93.1 },
        { name: "BB-01", value: 94.0 },
        { name: "DS-OCC-01", value: 94.5 },
      ],
      componentsReplaced: [
        { name: "Conveyor bearings", value: 28 },
        { name: "Belt scrapers", value: 22 },
        { name: "PU discs", value: 48 },
        { name: "Hydraulic seals", value: 16 },
        { name: "Photoeyes", value: 19 },
      ],
      rootCauses: [
        { name: "Contamination / dust", value: 14 },
        { name: "Lubrication issues", value: 11 },
        { name: "Misalignment", value: 9 },
        { name: "Wear (abrasion)", value: 12 },
        { name: "Electrical / VFD", value: 8 },
      ],
    },
  };

  /* ---------- STRATEGIC OBJECTIVES SEED (40) ---------- */
  const OBJECTIVES = [
    obj("CON-001", "Reliability", "Increase plant-wide MTBF above 100 hours", "Raise average MTBF from 86.5h to ≥100h within 12 months via RCM, PdM expansion, and RCA closure on top 10 chronic assets.", "Chronic failures on inclines, baler, optical fleet dominate downtime.", "+16% MTBF; fewer unplanned stops", ["MTBF", "Failure count"], "red", 5, "High", "High", "Reliability", "Reliability Engineer", "2027-07-01", "In Progress", 42, ["RCM top 8", "Vibration expansion"], ["Risk of resource dilution"]),
    obj("CON-002", "Reliability", "Cut repeat failures by 40%", "Reduce repeat failure WOs (same asset + cause within 90 days) by 40% vs baseline through mandatory RCA on AA assets.", "11 repeat failures in last 30 days indicate incomplete corrective actions.", "Higher MTBF; lower corrective cost", ["Repeat failures", "RCA closure %"], "red", 5, "High", "Medium", "Reliability", "Reliability Engineer", "2027-01-15", "In Progress", 35, ["FRACAS rollout"], ["Data quality of cause codes"]),
    obj("CON-003", "Reliability", "Complete Weibull analysis for top 20 wear parts", "Publish Weibull life models for belts, knives, discs, bearings, and hydraulic seals for AA assets.", "Calendar replacements misaligned to real life under abrasive feed.", "Optimized intervals; fewer surprises", ["Models published", "PM updates"], "yellow", 4, "Medium", "Medium", "Reliability", "Reliability Engineer", "2026-12-31", "In Progress", 20, ["Failure history cleanse"], ["Incomplete history"]),
    obj("DIS-001", "Operational Availability", "Achieve ≥98% plant availability", "Drive overall equipment availability from 96.4% to ≥98% within 12 months.", "Availability gaps concentrated in baling and optical lines.", "+1.6 pts availability; more processing hours", ["Availability %", "Lost hours"], "red", 5, "High", "High", "Maintenance Mgmt", "Maintenance Manager", "2027-07-01", "In Progress", 38, ["Baler reliability program"], ["Inbound peaks"]),
    obj("DIS-002", "Operational Availability", "Raise baling line availability to 97%", "Improve baler + wire-tie + bale conveyor availability to ≥97%.", "Single baler bottleneck multiplies any stop across plant.", "Removes plant bottleneck risk", ["Baling availability", "Baler MTTR"], "red", 5, "High", "High", "Baling", "Maintenance Supervisor", "2027-03-01", "In Progress", 30, ["Hydraulic kitting"], ["Parts lead time"]),
    obj("DIS-003", "Operational Availability", "Optical fleet availability ≥97%", "Stabilize Mistral+/QC+ availability with image QA, air quality, and OEM SLA.", "Optical downtime hits purity and OEE quality component.", "+ purity & uptime", ["Optical availability", "Sorter OEE"], "red", 5, "High", "High", "Optical", "Automation Engineer", "2027-04-01", "In Progress", 28, ["Image KPI project"], ["Proprietary spares"]),
    obj("SEG-001", "Operational Safety", "Zero maintenance-related recordable injuries", "Achieve zero OSHA-recordable injuries related to maintenance activities for rolling 12 months.", "High energy systems (hydraulic, electrical, rotating) present residual risk.", "Protect people; avoid stoppages from incidents", ["Recordables", "LOTO compliance"], "red", 5, "High", "Medium", "Safety", "Maintenance Supervisor", "2027-07-01", "In Progress", 85, ["LOTO audits"], ["Bypass culture risk"]),
    obj("SEG-002", "Operational Safety", "LOTO compliance ≥99.5%", "Sustain digital LOTO permit compliance ≥99.5% with quarterly audits.", "Bypasses are a latent catastrophic risk.", "Safe isolations; audit readiness", ["LOTO %", "Audit findings"], "yellow", 4, "High", "Low", "Safety", "Maintenance Supervisor", "2026-12-31", "In Progress", 70, ["ePTW"], ["Training gaps"]),
    obj("SEG-003", "Operational Safety", "Reduce near misses by 50%", "Cut maintenance near misses from 4/month baseline path to ≤2/month average.", "Near misses predict future incidents.", "Proactive safety culture", ["Near miss rate"], "yellow", 4, "Medium", "Medium", "Safety", "Maintenance Supervisor", "2027-01-31", "In Progress", 40, ["Safety observation program"], ["Under-reporting"]),
    obj("COS-001", "Maintenance Cost", "Reduce corrective cost share below 40%", "Shift cost mix so corrective ≤40% of total maintenance spend (now ~45%).", "High corrective share signals low proactive maturity.", "Lower emergency premiums; better OEE", ["CM/PM cost ratio"], "yellow", 4, "Medium", "High", "Planning", "Maintenance Planner", "2027-06-30", "In Progress", 25, ["PM optimization"], ["Abrasion spike"]),
    obj("COS-002", "Maintenance Cost", "Maintenance cost per ton ≤ baseline −8%", "Reduce maintenance cost per processed ton by 8% without harming availability.", "Unit cost links reliability to plant economics.", "Cost competitiveness", ["Cost/ton"], "yellow", 4, "Medium", "High", "Management", "Maintenance Manager", "2027-07-01", "Not Started", 5, ["Cost dashboard"], ["Price inflation parts"]),
    obj("COS-003", "Maintenance Cost", "Cut external service spend 15% via in-house hydraulics", "Leverage internal HPU skills to reduce OEM call-outs 15%.", "OEM response inflates MTTR and cost.", "Lower cost + MTTR", ["External $", "Baler MTTR"], "green", 3, "Medium", "Medium", "Baling", "Maintenance Supervisor", "2027-02-28", "In Progress", 45, ["Skill matrix"], ["Training time"]),
    obj("PRO-001", "Productivity & Efficiency", "First-time fix rate ≥95%", "Improve first-time fix from 91.4% to ≥95% via kitting, procedures, and diagnostics.", "Rework consumes labor and extends downtime.", "Lower MTTR; higher productivity", ["FTF %", "Rework WOs"], "yellow", 4, "Medium", "Medium", "Execution", "Maintenance Supervisor", "2027-03-31", "In Progress", 33, ["AA kits"], ["Skill gaps"]),
    obj("PRO-002", "Productivity & Efficiency", "Technician wrench time ≥65%", "Increase value-added wrench time share to ≥65% by cutting travel, search, and admin.", "Admin and parts search dominate some shifts.", "More work completed per hour", ["Wrench time %"], "yellow", 3, "Medium", "High", "Execution", "Maintenance Planner", "2027-05-31", "Not Started", 10, ["Mobile CMMS"], ["Wi-Fi coverage"]),
    obj("QUA-001", "Maintenance Quality", "Rework rate ≤2%", "Reduce rework rate from 3.2% to ≤2% of closed WOs.", "Rework indicates procedure or skill gaps.", "Higher reliability of repairs", ["Rework %"], "yellow", 4, "Medium", "Medium", "QC", "QC Inspector", "2027-01-31", "In Progress", 22, ["Post-job audits"], ["Time pressure"]),
    obj("SPA-001", "Spare Parts Management", "Zero stockouts on AA critical spares", "Eliminate stockouts on AA-critical SKUs through min/max and consignment.", "6 SKUs currently below min including optical nozzles.", "Protect MTTR on critical assets", ["AA stockouts", "Fill rate"], "red", 5, "High", "Medium", "Warehouse", "Spare Parts Coordinator", "2026-12-01", "In Progress", 40, ["Consignment Pellenc"], ["Capital limits"]),
    obj("SPA-002", "Spare Parts Management", "Average critical lead time ≤10 days effective", "Using safety stock + dual source, effective lead time for critical parts ≤10 days.", "Optical/ECS parts at 8–16 weeks raw lead time.", "Outage risk reduction", ["Effective lead time"], "red", 5, "High", "High", "Warehouse", "Spare Parts Coordinator", "2027-06-30", "In Progress", 18, ["Dual source ECS bearings"], ["OEM contracts"]),
    obj("SPA-003", "Spare Parts Management", "100% shelf-life compliance FEFO", "No expired critical consumables issued; FEFO compliance 100%.", "Sealants and chemicals risk if expired.", "Quality of maintenance materials", ["FEFO compliance"], "green", 3, "Low", "Low", "Warehouse", "Spare Parts Coordinator", "2026-10-31", "In Progress", 75, ["FEFO scan process"], ["None major"]),
    obj("PLA-001", "Planning & Scheduling", "PM compliance ≥96%", "Raise PM compliance from 91.8% to ≥96% with focus on AA routes.", "18 overdue PMs include AA assets.", "Fewer unplanned failures", ["PM compliance", "Overdue AA"], "red", 5, "High", "Medium", "Planning", "Maintenance Planner", "2027-01-31", "In Progress", 48, ["Schedule lock process"], ["Production conflicts"]),
    obj("PLA-002", "Planning & Scheduling", "Schedule attainment ≥90%", "Achieve ≥90% weekly schedule attainment for planned maintenance.", "Peaks and parts shortages break schedules.", "Predictable execution", ["Schedule attainment"], "yellow", 4, "Medium", "High", "Planning", "Maintenance Planner", "2027-04-30", "In Progress", 30, ["Parts kitting before schedule"], ["Inbound volatility"]),
    obj("PLA-003", "Planning & Scheduling", "WO backlog age >30 days ≤2%", "Keep WOs older than 30 days at ≤2% of open backlog.", "Aged defects become failures.", "Risk control", ["Backlog age profile"], "yellow", 4, "Medium", "Medium", "Planning", "Maintenance Planner", "2026-12-31", "In Progress", 55, ["Aging dashboard"], ["Resource limits"]),
    obj("PER-001", "People & Competencies", "100% critical skill coverage per shift", "Ensure each shift has coverage for hydraulics, electrical, and mechanical critical skills.", "Night specialty gaps inflate MTTR.", "Stable night MTTR", ["Skill coverage matrix"], "red", 5, "High", "High", "Supervision", "Maintenance Supervisor", "2027-03-31", "In Progress", 35, ["On-call SLA", "Cross-training"], ["Labor market"]),
    obj("PER-002", "People & Competencies", "Document tribal knowledge for top 15 jobs", "Capture procedures/video for top 15 complex jobs before senior retirements.", "Knowledge loss threat on baler/trommel.", "Sustainable MTTR", ["Jobs documented"], "yellow", 4, "High", "Medium", "Engineering", "Reliability Engineer", "2026-12-31", "In Progress", 25, ["Video SOP project"], ["Time of seniors"]),
    obj("TRN-001", "Training & Development", "Optical recipe competency certified for 12 operators", "Certify 12 operators/engineers on recipe change control and image QA.", "Recipe errors drive quality OEE loss.", "Stable purity", ["Certifications"], "yellow", 4, "Medium", "Medium", "Training", "Maintenance Planner", "2027-02-28", "In Progress", 40, ["OEM training"], ["Schedule"]),
    obj("TRN-002", "Training & Development", "Annual RCM/PdM training for planners & supervisors", "Complete advanced RCM/PdM curriculum for planning and supervision staff.", "Capability gap limits reliability program speed.", "Better decisions", ["Training completion"], "green", 3, "Medium", "Low", "Training", "Reliability Engineer", "2027-05-31", "Not Started", 0, ["Vendor course"], ["Budget"]),
    obj("AUT-001", "Automation & Industry 4.0", "Integrate CMMS triggers from SCADA for AA assets", "Auto-generate WOs from AA fault codes and runtime thresholds.", "Manual WO creation delays response.", "Faster response; usage-based PM", ["Auto WO count", "Response time"], "red", 5, "High", "High", "Automation", "Automation Engineer", "2027-04-30", "In Progress", 15, ["Pilot bridge pilot"], ["OT security"]),
    obj("AUT-002", "Automation & Industry 4.0", "Alarm rationalization −60% nuisance alarms", "Reduce nuisance alarms 60% and elevate maintenance-critical queue.", "Alarm flood hides real faults.", "Earlier detection", ["Alarm rate", "Missed alarms"], "yellow", 4, "Medium", "High", "Automation", "Automation Engineer", "2027-02-28", "Not Started", 5, ["Alarm philosophy"], ["Ops buy-in"]),
    obj("PDM-001", "Predictive Maintenance", "100% AA rotating assets under vibration CBM", "Cover all AA rotating assets with vibration CBM routes or continuous sensors.", "Partial coverage leaves blind spots.", "Higher MTBF", ["AA coverage %"], "red", 5, "High", "Medium", "Reliability", "Reliability Engineer", "2027-06-30", "In Progress", 55, ["Wireless pilot"], ["Sensor budget"]),
    obj("PDM-002", "Predictive Maintenance", "Image quality monitoring on 100% optical machines", "Deploy continuous image QA metrics on all optical sorters.", "No permanent PdM on vision assets is a top weakness.", "Prevent sudden purity/uptime loss", ["Sorters covered", "Contamination events"], "red", 5, "High", "High", "Optical", "Automation Engineer", "2027-03-31", "In Progress", 20, ["Air purge + software KPI"], ["OEM API access"]),
    obj("PDM-003", "Predictive Maintenance", "Oil analysis on 100% critical HPUs quarterly", "Ensure every critical HPU sampled quarterly with action thresholds.", "Contamination is a top baler threat.", "HPU MTBF", ["Samples on time", "ISO 4406"], "yellow", 4, "Medium", "Low", "Reliability", "Reliability Engineer", "2026-12-31", "In Progress", 65, ["Lab contract"], ["None major"]),
    obj("SUS-001", "Sustainability & Energy", "Reduce compressed air specific energy 10%", "Cut kWh per scfm through leak program and compressor sequencing.", "Air quality/pressure critical to sorters; leaks waste energy and capacity.", "Energy + optical stability", ["kWh/scfm", "Leak count"], "yellow", 3, "Medium", "Medium", "Utilities", "Automation Engineer", "2027-06-30", "In Progress", 30, ["Ultrasound leak survey"], ["Production access"]),
    obj("SUS-002", "Sustainability & Energy", "Dust collector efficiency compliance 100%", "Maintain dust collector performance within design ΔP and emissions limits.", "Dust accelerates wear and health risk.", "Asset life + compliance", ["ΔP", "Compliance events"], "yellow", 4, "Medium", "Medium", "Utilities", "Reliability Engineer", "2027-01-31", "In Progress", 60, ["Filter PM"], ["Abrasion load"]),
    obj("MCI-001", "Continuous Improvement (TPM/Lean)", "Launch TPM autonomous pillar on Primary Sort", "Implement operator care checklists on Primary Sort conveyors and screens.", "Defects grow between maintenance shifts.", "MTBF + engagement", ["Checklist compliance", "Defects found"], "yellow", 4, "Medium", "Medium", "TPM", "Maintenance Supervisor", "2027-02-28", "In Progress", 25, ["Tablet checklists"], ["Operator time"]),
    obj("MCI-002", "Continuous Improvement (TPM/Lean)", "Close 12 Kaizen events on downtime causes", "Run 12 focused Kaizens on top Pareto downtime causes in 12 months.", "Need structured improvement velocity.", "Sustained OEE gains", ["Kaizens closed", "Hours saved"], "green", 3, "Medium", "Medium", "CI", "Reliability Engineer", "2027-07-01", "In Progress", 16, ["CI board"], ["Facilitation capacity"]),
    obj("CMP-001", "Compliance & Regulations", "100% statutory inspection compliance", "No overdue statutory inspections (pressure vessels, lifting, fire, electrical).", "Compliance failures can stop the plant.", "License to operate", ["Overdue statutory"], "red", 5, "High", "Low", "Compliance", "Maintenance Planner", "2026-12-31", "In Progress", 80, ["Statutory calendar"], ["Contractor lag"]),
    obj("DIG-001", "Digital Transformation", "100% work executed on mobile CMMS", "Eliminate paper WOs; 100% technician execution via tablets.", "Paper breaks data feedback loops.", "Data quality for KPI/RCM", ["Mobile adoption %"], "yellow", 4, "Medium", "High", "Digital", "Maintenance Planner", "2027-05-31", "In Progress", 45, ["Tablet rollout"], ["Network coverage"]),
    obj("DIG-002", "Digital Transformation", "Single source of truth for asset hierarchy", "Complete ISO 14224-style hierarchy for all maintainable assets in DOMINIUS.", "Fragmented hierarchy blocks analytics.", "Foundation for twin & KPI", ["Assets coded %"], "yellow", 4, "Medium", "High", "Engineering", "Reliability Engineer", "2027-04-30", "In Progress", 50, ["Hierarchy project"], ["As-built gaps"]),
    obj("DOC-001", "Document & Knowledge Mgmt", "Digital manuals for 100% AA assets", "Ensure OEM manuals, electrical drawings, and hydraulic schematics linked in CMMS for all AA assets.", "Missing docs inflate MTTR.", "Faster diagnosis", ["AA docs linked %"], "yellow", 4, "Medium", "Medium", "Documentation", "Reliability Engineer", "2027-03-31", "In Progress", 55, ["Scan & link campaign"], ["OEM IP"]),
    obj("ENG-001", "Maintenance Engineering", "Criticality ranking refresh complete", "Revalidate AA/A/B/C criticality for all assets post-layout changes.", "Outdated criticality misguides PM intensity.", "Right maintenance strategy", ["Assets re-ranked %"], "red", 5, "High", "Medium", "Engineering", "Reliability Engineer", "2026-11-30", "In Progress", 20, ["Criticality workshop"], ["Data prep"]),
    obj("AST-001", "Asset Management (ISO 55000)", "ISO 55000 gap assessment completed", "Complete gap assessment against ISO 55000 and approve roadmap.", "Need formal asset management system maturity.", "Strategic alignment", ["Gap score", "Roadmap approved"], "yellow", 4, "Medium", "Medium", "Management", "Maintenance Manager", "2027-01-31", "Not Started", 0, ["Consultant support"], ["Budget"]),
    obj("AST-002", "Asset Management (ISO 55000)", "Life-cycle plans for top 15 AA assets", "Publish life-cycle maintenance & capital plans for top 15 AA assets.", "Capital surprises from worn critical assets.", "Predictable CAPEX/OPEX", ["Plans approved"], "yellow", 4, "Medium", "High", "Engineering", "Reliability Engineer", "2027-06-30", "Not Started", 0, ["Condition baselines"], ["Engineering capacity"]),
  ];

  function obj(code, category, name, smart, justification, benefit, kpis, priority, impact, urgency, complexity, area, owner, due, status, progress, projects, risks) {
    return {
      code, category, name,
      description: smart,
      smart, justification, benefit,
      kpis, priority, impact, urgency, complexity,
      area, owner, due, status, progress,
      actions: projects.map((p) => ({ title: p, owner, priority, due })),
      projects, risks,
      dependencies: [],
      comments: "Aligned to OMNI MRF maintenance strategy — DOMINIUS Management module.",
      history: [{ date: "2026-02-01", event: "Objective registered", user: "Maintenance Manager" }],
    };
  }

  window.DOMINIUS_MGMT = {
    riskLevel,
    swot: {
      strengths: SWOT_STRENGTHS,
      weaknesses: SWOT_WEAKNESSES,
      opportunities: SWOT_OPPORTUNITIES,
      threats: SWOT_THREATS,
    },
    kpi: KPI,
    objectives: OBJECTIVES,
    colorLegend: [
      { color: "green", label: "Green", meaning: "Excellent / On target / Low risk / Controlled" },
      { color: "yellow", label: "Yellow", meaning: "Watch / Moderate risk / In progress / Needs follow-up" },
      { color: "red", label: "Red", meaning: "Critical / Off target / High risk / Immediate action" },
    ],
  };
})();
