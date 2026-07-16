/**
 * DOMINIUS — Module & submodule catalog (ENGLISH)
 * Source structure: Estructura.docx
 * Platform language: English only
 */
window.DOMINIUS_MODULES = [
  {
    id: "m01",
    number: 1,
    name: "Maintenance Management",
    short: "Management",
    icon: "strategy",
    color: "#1B5E20",
    description: "Strategic direction of maintenance: SWOT analysis, KPIs, and strategic objectives.",
    submodules: [
      { id: "m01-s01", name: "SWOT", description: "Strengths, Weaknesses, Opportunities, and Threats analysis.", icon: "strategy" },
      { id: "m01-s02", name: "KPI", description: "Key performance indicators for maintenance.", icon: "reliability" },
      { id: "m01-s03", name: "Strategic Objectives", description: "Define and track strategic objectives.", icon: "star" }
    ]
  },
  {
    id: "m02",
    number: 2,
    name: "Maintenance Engineering Department",
    short: "Engineering",
    icon: "engineering",
    color: "#2E7D32",
    description: "Maintenance engineering and schedule supervision (Flight Watch / Gantt).",
    submodules: [
      { id: "m02-s01", name: "Flight Watch", description: "Supervision and Gantt chart of maintenance activities.", icon: "calendar" }
    ]
  },
  {
    id: "m03",
    number: 3,
    name: "Maintenance Planning",
    short: "Planning",
    icon: "calendar",
    color: "#388E3C",
    description: "Planning of inspections, resources, labor, materials, tools, hangars, and time.",
    submodules: [
      { id: "m03-s01", name: "Inspection Scheduling", description: "Calendar and scheduling of inspections.", icon: "calendar" },
      { id: "m03-s02", name: "Resource Planning", description: "Resource allocation and availability.", icon: "layers" },
      { id: "m03-s03", name: "Labor Planning", description: "Technician capacity and workload.", icon: "training" },
      { id: "m03-s04", name: "Materials Planning", description: "Planned materials and spare parts.", icon: "warehouse" },
      { id: "m03-s05", name: "Tools Planning", description: "Tools and special equipment planning.", icon: "tools" },
      { id: "m03-s06", name: "Hangar Planning", description: "Work bays and hangar spaces.", icon: "base" },
      { id: "m03-s07", name: "Maintenance Time Control", description: "Planned vs actual time control.", icon: "clock" }
    ]
  },
  {
    id: "m04",
    number: 4,
    name: "Production Control",
    short: "Production",
    icon: "production",
    color: "#43A047",
    description: "Work tracking, technician assignment, progress, release, and priorities.",
    submodules: [
      { id: "m04-s01", name: "Work Tracking", description: "Status and flow of work orders.", icon: "line" },
      { id: "m04-s02", name: "Technician Assignment", description: "Assign personnel to tasks.", icon: "training" },
      { id: "m04-s03", name: "Progress Monitoring", description: "Real-time progress monitoring.", icon: "reliability" },
      { id: "m04-s04", name: "Work Release", description: "Close and release work packages.", icon: "qc" },
      { id: "m04-s05", name: "Area Coordination", description: "Coordination across operational areas.", icon: "ops" },
      { id: "m04-s06", name: "Priority Management", description: "Prioritization of critical work.", icon: "bolt" }
    ]
  },
  {
    id: "m05",
    number: 5,
    name: "Line Maintenance",
    short: "Line Mx",
    icon: "line",
    color: "#66BB6A",
    description: "Line maintenance: hierarchical live checks (MRF ch. 01–30), troubleshooting, unplanned replacements, AOG contacts.",
    submodules: [
      { id: "m05-s01", name: "Transit Check", description: "Assets in maintenance due to reported failures — live timeline.", icon: "ops" },
      { id: "m05-s02", name: "Daily Check", description: "Scheduled daily routine checks — live timeline.", icon: "calendar" },
      { id: "m05-s03", name: "Weekly Check", description: "Scheduled weekly maintenance — live timeline.", icon: "calendar" },
      { id: "m05-s04", name: "Service Check", description: "OEM / hours-based service tasks — live timeline.", icon: "preventive" },
      { id: "m05-s05", name: "Replenishment", description: "Scheduled consumable and part replacements — live timeline.", icon: "input" },
      { id: "m05-s06", name: "Visual Inspections", description: "Scheduled visual inspections — live timeline.", icon: "qc" },
      { id: "m05-s07", name: "Ramp Defect Handling", description: "Operational work-area inspections — live timeline.", icon: "failures" },
      { id: "m05-s08", name: "Troubleshooting", description: "Top 20 common failures with solution checklists.", icon: "corrective" },
      { id: "m05-s09", name: "Component Replacement", description: "Unplanned replacements due to breakage or damage.", icon: "components" },
      { id: "m05-s10", name: "AOG Support", description: "OEM and supplier emergency contacts (line-down).", icon: "bolt" },
      { id: "m05-s11", name: "MEL / CDL Handling", description: "Under construction.", icon: "docs" },
      { id: "m05-s12", name: "Deferred Items", description: "Under construction.", icon: "records" }
    ]
  },
  {
    id: "m06",
    number: 6,
    name: "Base Maintenance",
    short: "Base Mx",
    icon: "base",
    color: "#81C784",
    description: "Base maintenance: A/B/C/D depth checks, structural and corrosion inspections, major repairs, partial overhaul on critical assets.",
    submodules: [
      { id: "m06-s01", name: "A Check", description: "General / visual service checklists on critical equipment.", icon: "qc" },
      { id: "m06-s02", name: "B Check", description: "Measurements and light access checklists.", icon: "qc" },
      { id: "m06-s03", name: "C Check", description: "Subassembly and functional test checklists.", icon: "audit" },
      { id: "m06-s04", name: "D Check (Heavy Maintenance)", description: "Heavy / partial disassembly checklists.", icon: "base" },
      { id: "m06-s05", name: "Structural Inspection", description: "Critical structures, frames, and platforms.", icon: "engineering" },
      { id: "m06-s06", name: "Corrosion Inspection", description: "Wet, outdoor, and aggressive corrosion zones.", icon: "corrosion" },
      { id: "m06-s07", name: "Major Repairs", description: "Very critical equipment major repair packages.", icon: "corrective" },
      { id: "m06-s08", name: "Partial Overhaul", description: "Planned partial overhaul on very critical assets.", icon: "workshop" }
    ]
  },
  {
    id: "m07",
    number: 7,
    name: "Preventive Maintenance",
    short: "Preventive",
    icon: "preventive",
    color: "#A5D6A7",
    description: "Preventive procedures on critical equipment: lubrication, technical cleaning, and adjustments.",
    submodules: [
      { id: "m07-s01", name: "Lubrication", description: "General lubrication procedure checklists on critical assets.", icon: "spark" },
      { id: "m07-s02", name: "Technical Cleaning", description: "Technical cleaning procedure checklists on critical assets.", icon: "environment" },
      { id: "m07-s03", name: "Adjustments", description: "Scheduled adjustment procedure checklists on critical assets.", icon: "tools" }
    ]
  },
  {
    id: "m08",
    number: 8,
    name: "Corrective Maintenance",
    short: "Corrective",
    icon: "corrective",
    color: "#C8E6C9",
    description: "OEM/manufacturer circular–driven repairs, diagnosis, component changes, recovery, and discrepancy correction.",
    submodules: [
      { id: "m08-s01", name: "Repairs", description: "Manufacturer circular–driven corrective repairs on critical equipment.", icon: "corrective" },
      { id: "m08-s02", name: "Fault Diagnosis", description: "OEM diagnostic circulars and decision trees.", icon: "ndt" },
      { id: "m08-s03", name: "Component Change", description: "Component change-outs mandated by manufacturer circulars.", icon: "components" },
      { id: "m08-s04", name: "System Recovery", description: "Controlled recovery after critical system failures.", icon: "bolt" },
      { id: "m08-s05", name: "Discrepancy Correction", description: "Close technical discrepancies against OEM circular baselines.", icon: "qc" }
    ]
  },
  {
    id: "m09",
    number: 9,
    name: "Predictive Maintenance",
    short: "Predictive",
    icon: "predictive",
    color: "#00C853",
    description: "Condition monitoring, vibration, trends, oil analysis, and CBM. Submodules pending to connect.",
    submodules: [
      { id: "m09-s01", name: "Health Monitoring", description: "Asset health monitoring. Pending to connect.", icon: "reliability" },
      { id: "m09-s02", name: "Vibration Analysis", description: "Vibration analysis. Pending to connect.", icon: "line" },
      { id: "m09-s03", name: "Engine Trends", description: "Engine parameter trends. Pending to connect.", icon: "predictive" },
      { id: "m09-s04", name: "Oil Analysis", description: "Lubricant analysis. Pending to connect.", icon: "corrosion" },
      { id: "m09-s05", name: "Condition Monitoring", description: "General condition monitoring. Pending to connect.", icon: "ops" },
      { id: "m09-s06", name: "Condition-Based Maintenance (CBM)", description: "CBM strategy management. Pending to connect.", icon: "engineering" }
    ]
  },
  {
    id: "m10",
    number: 10,
    name: "Specialized Workshops",
    short: "Workshops",
    icon: "workshop",
    color: "#1B5E20",
    description: "Specialized shops catalog. Submodules pending to connect.",
    submodules: [
      { id: "m10-s01", name: "Engines", description: "Engine workshop. Pending to connect.", icon: "engineering" },
      { id: "m10-s02", name: "Components", description: "Component workshop. Pending to connect.", icon: "components" },
      { id: "m10-s03", name: "Actuators", description: "Actuator workshop. Pending to connect.", icon: "tools" },
      { id: "m10-s04", name: "Pumps", description: "Pump workshop. Pending to connect.", icon: "reliability" },
      { id: "m10-s05", name: "Valves", description: "Valve workshop. Pending to connect.", icon: "corrective" },
      { id: "m10-s06", name: "Hydraulic", description: "Hydraulic shop. Pending to connect.", icon: "line" },
      { id: "m10-s07", name: "Hydraulic Test Benches", description: "Hydraulic test benches. Pending to connect.", icon: "digital" },
      { id: "m10-s08", name: "Actuator Repair", description: "Specialized actuator repair. Pending to connect.", icon: "workshop" },
      { id: "m10-s09", name: "Hydraulic Testing", description: "Hydraulic testing. Pending to connect.", icon: "qc" },
      { id: "m10-s10", name: "Pneumatic", description: "Pneumatic shop. Pending to connect.", icon: "spark" },
      { id: "m10-s11", name: "Fuel", description: "Fuel systems shop. Pending to connect.", icon: "bolt" },
      { id: "m10-s12", name: "Electrical", description: "Electrical shop. Pending to connect.", icon: "bolt" },
      { id: "m10-s13", name: "Instruments", description: "Instrument shop. Pending to connect.", icon: "ndt" },
      { id: "m10-s14", name: "Lighting", description: "Lighting systems. Pending to connect.", icon: "sun" },
      { id: "m10-s15", name: "Structures", description: "Structures shop. Pending to connect.", icon: "base" },
      { id: "m10-s16", name: "Sheet Metal", description: "Sheet metal work. Pending to connect.", icon: "layers" },
      { id: "m10-s17", name: "Specialized Welding", description: "Specialized welding. Pending to connect.", icon: "corrective" }
    ]
  },
  {
    id: "m11",
    number: 11,
    name: "Quality Control (QC)",
    short: "QC",
    icon: "qc",
    color: "#2E7D32",
    description: "Receiving, in-process, final inspection, release, and technical audits.",
    submodules: [
      { id: "m11-s01", name: "Receiving Inspection", description: "Inspection of received materials and components.", icon: "warehouse" },
      { id: "m11-s02", name: "In-Process Inspection", description: "Inspection during execution.", icon: "qc" },
      { id: "m11-s03", name: "Final Inspection", description: "Final work inspection.", icon: "star" },
      { id: "m11-s04", name: "Aircraft Release", description: "Release / return to service.", icon: "ops" },
      { id: "m11-s05", name: "Document Verification", description: "Technical documentation verification.", icon: "docs" },
      { id: "m11-s06", name: "Technical Audits", description: "Technical quality audits.", icon: "audit" }
    ]
  },
  {
    id: "m12",
    number: 12,
    name: "Quality Assurance (QA)",
    short: "QA",
    icon: "qa",
    color: "#388E3C",
    description: "Maintenance quality assurance: system checklists, regulatory compliance, document control, audit indicators, continuous improvement.",
    submodules: [
      { id: "m12-s01", name: "Quality System", description: "Maintenance quality assurance checklists by process area.", icon: "qa" },
      { id: "m12-s02", name: "Regulatory Compliance", description: "Applicable legislation and standards for maintenance.", icon: "safety" },
      { id: "m12-s03", name: "Document Control", description: "Manuals, work orders, and controlled documents that assure the work.", icon: "docs" },
      { id: "m12-s04", name: "Indicators", description: "Audit results and progress of quality assurance actions.", icon: "reliability" },
      { id: "m12-s05", name: "Continuous Improvement", description: "Hierarchical list of maintenance quality improvements.", icon: "spark" }
    ]
  },
  {
    id: "m13",
    number: 13,
    name: "Safety Management System (SMS)",
    short: "SMS",
    icon: "sms",
    color: "#43A047",
    description: "Operational safety for maintenance: risks, hazards, investigation, human factors, promotion, assurance.",
    submodules: [
      { id: "m13-s01", name: "Risk Management", description: "Identified operational risks with mitigation activity checklists.", icon: "sms" },
      { id: "m13-s02", name: "Hazard Reporting", description: "Hazard reports submitted by personnel.", icon: "failures" },
      { id: "m13-s03", name: "Incident Investigation", description: "Investigation summaries with recommendations.", icon: "ndt" },
      { id: "m13-s04", name: "Human Factors", description: "Human factors driving errors — causes and mitigations.", icon: "training" },
      { id: "m13-s05", name: "Safety Promotion", description: "Personnel SMS training matrix.", icon: "star" },
      { id: "m13-s06", name: "Safety Assurance", description: "Assurance areas with execution checklists for safety quality.", icon: "preventive" }
    ]
  },
  {
    id: "m14",
    number: 14,
    name: "Airworthiness / Operability",
    short: "Operability",
    icon: "ops",
    color: "#66BB6A",
    description: "Service Bulletins with PDF links and technical records (manuals with validity).",
    submodules: [
      { id: "m14-s01", name: "Service Bulletins (SB)", description: "OEM / field service bulletins for critical equipment — PDF documents.", icon: "docs" },
      { id: "m14-s02", name: "Technical Records", description: "Maintenance manuals and controlled documents with validity dates.", icon: "records" }
    ]
  },
  {
    id: "m15",
    number: 15,
    name: "Technical Training",
    short: "Training",
    icon: "training",
    color: "#81C784",
    description: "Maintenance training: initial, recurrent, equipment, SMS, and New Jersey/US regulations — theory, review, exams.",
    submodules: [
      { id: "m15-s01", name: "Initial Training", description: "Foundation courses for maintenance in industrial recycling.", icon: "training" },
      { id: "m15-s02", name: "Recurrent Training", description: "Condensed, higher-complexity refreshers of initial topics.", icon: "calendar" },
      { id: "m15-s03", name: "Equipment & Component Courses", description: "Priority equipment courses from technical manual ch. 01–30.", icon: "engineering" },
      { id: "m15-s04", name: "SMS Training", description: "SMS culture, risk/hazard identification, reporting culture.", icon: "sms" },
      { id: "m15-s05", name: "Regulations", description: "Work hours, industrial safety, recycling — New Jersey / US.", icon: "license" }
    ]
  },
  {
    id: "m16",
    number: 16,
    name: "Certification & Licenses",
    short: "Licenses",
    icon: "license",
    color: "#A5D6A7",
    description: "Maintenance personnel licenses, certifications, equipment ratings, renewals, and technical competencies.",
    submodules: [
      { id: "m16-s01", name: "License", description: "Technicians with licenses / work authorizations — click for detail.", icon: "license" },
      { id: "m16-s02", name: "Certification", description: "Technicians with certifications — click for detail.", icon: "qa" },
      { id: "m16-s03", name: "Ratings", description: "Technicians with equipment ratings — click for detail.", icon: "star" },
      { id: "m16-s04", name: "Renewal", description: "Renewal schedule by technician — click for due dates.", icon: "clock" },
      { id: "m16-s05", name: "Technical Competencies", description: "Assessed competencies by technician — click for matrix.", icon: "training" }
    ]
  },
  {
    id: "m17",
    number: 17,
    name: "Warehouse",
    short: "Warehouse",
    icon: "warehouse",
    color: "#1B5E20",
    description: "Spares, consumables, tools, hazardous materials, repairables, rotables, and shelf life.",
    submodules: [
      { id: "m17-s01", name: "Spare Parts", description: "Spare parts inventory for maintenance.", icon: "components" },
      { id: "m17-s02", name: "Consumables", description: "Maintenance consumables.", icon: "layers" },
      { id: "m17-s03", name: "Tools Inventory", description: "Warehouse tools inventory.", icon: "tools" },
      { id: "m17-s04", name: "Hazardous Materials", description: "Hazardous material control.", icon: "sms" },
      { id: "m17-s05", name: "Repairable Components", description: "Repairables in warehouse.", icon: "corrective" },
      { id: "m17-s06", name: "Rotable Components", description: "Rotables and pool control.", icon: "ops" },
      { id: "m17-s07", name: "Shelf Life", description: "Shelf-life control.", icon: "clock" }
    ]
  },
  {
    id: "m20",
    number: 20,
    name: "Technical Documentation",
    short: "Documentation",
    icon: "docs",
    color: "#43A047",
    description: "Maintenance manuals with PDF access.",
    submodules: [
      { id: "m20-s01", name: "Manuals", description: "Technical and maintenance manuals (PDF).", icon: "docs" }
    ]
  },
  {
    id: "m21",
    number: 21,
    name: "Technical Records",
    short: "Records",
    icon: "records",
    color: "#66BB6A",
    description: "Critical component life control: logs, history, hours, cycles, life limits, work cards.",
    submodules: [
      { id: "m21-s01", name: "Logs", description: "Technical logs by critical component.", icon: "records" },
      { id: "m21-s02", name: "Component History", description: "History by critical component.", icon: "components" },
      { id: "m21-s03", name: "Hours", description: "Hours life tracking (N/A if not applicable).", icon: "clock" },
      { id: "m21-s04", name: "Cycles", description: "Cycles life tracking (N/A if not applicable).", icon: "reliability" },
      { id: "m21-s05", name: "Life Limits", description: "Combined life-limit status.", icon: "sms" },
      { id: "m21-s06", name: "Work Cards", description: "Work cards linked to components.", icon: "docs" }
    ]
  },
  {
    id: "m26",
    number: 26,
    name: "Failure Investigation",
    short: "Failures",
    icon: "failures",
    color: "#2E7D32",
    description: "RCA, FMEA, FRACAS, troubleshooting, and technical report methodologies with checklists.",
    submodules: [
      { id: "m26-s01", name: "Root Cause Analysis", description: "5 Whys and Fishbone methodology checklists.", icon: "ndt" },
      { id: "m26-s02", name: "FMEA", description: "Design and process FMEA checklists.", icon: "layers" },
      { id: "m26-s03", name: "FRACAS", description: "Failure reporting and corrective action loop.", icon: "records" },
      { id: "m26-s04", name: "Troubleshooting", description: "System troubleshooting methodologies by discipline.", icon: "corrective" },
      { id: "m26-s05", name: "Technical Reports", description: "Investigation report checklist.", icon: "docs" }
    ]
  },
  {
    id: "m31",
    number: 31,
    name: "Engineering Assistant",
    short: "AI Assistant",
    icon: "assistant",
    color: "#00C853",
    description: "Engineering assistant for technical support and applied intelligence. Under construction.",
    submodules: [
      { id: "m31-s01", name: "Engineering Assistant", description: "Under construction.", icon: "assistant" }
    ]
  },
  {
    id: "m32",
    number: 32,
    name: "Data Entry",
    short: "Data Entry",
    icon: "input",
    color: "#1B5E20",
    description: "Capture and entry of information into the ERP system. Under construction.",
    submodules: [
      { id: "m32-s01", name: "Data Entry", description: "Under construction.", icon: "input" }
    ]
  }
];
