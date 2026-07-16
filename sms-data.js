/**
 * DOMINIUS — Safety Management System (m13) seed data
 * English only · MRF maintenance operations · SMS philosophy
 */
(function () {
  "use strict";

  function steps(prefix, texts) {
    return texts.map((text, i) => ({ id: prefix + "-K" + (i + 1), text, done: false }));
  }

  /** Risk Management — identified operational risks + mitigation activities */
  const RISKS = [
    {
      id: "RSK-001",
      title: "Entanglement on unguarded conveyors during troubleshooting",
      area: "Primary conveyors / Line Mx",
      severity: "Critical",
      likelihood: "Medium",
      residual: "High",
      owner: "Safety + Line Supervisor",
      description: "Personnel reach into running or partially energized conveyors to clear jams.",
      mitigations: steps("RSK-001", [
        "Enforce full LOTO before any jam clearance on powered conveyors",
        "Install/verify fixed and interlocked guards on all access points",
        "Train night-shift crews on no-bypass policy with competency check",
        "Add pull-cord and E-stop functional tests to weekly line checks",
        "Audit random shift for guard integrity and tag open findings",
      ]),
    },
    {
      id: "RSK-002",
      title: "Hydraulic injection / high-pressure leak at baler HPU",
      area: "Baling / HPU-01",
      severity: "Critical",
      likelihood: "Low",
      residual: "Medium",
      owner: "Base Mx Lead",
      description: "Pinhole leaks or hose failure during pressure work can cause injection injury.",
      mitigations: steps("RSK-002", [
        "Depressurize and lock out HPU before hose or valve work",
        "Use cardboard/paper to detect leaks — never hands on pressurized lines",
        "Replace hoses at interval; mark due dates on HPU skid",
        "Provide injection-injury first-aid awareness in toolbox talks",
        "Require face shield and gloves for live hydraulic troubleshooting",
      ]),
    },
    {
      id: "RSK-003",
      title: "Arc flash exposure at MCC during contactor change",
      area: "Electrical Systems / MCC-MAIN",
      severity: "Critical",
      likelihood: "Low",
      residual: "Medium",
      owner: "Electrical Supervisor",
      description: "Work on or near energized MCC cubicles without proper boundaries.",
      mitigations: steps("RSK-003", [
        "Only qualified electricians; verify arc-flash labels and PPE category",
        "Prefer dead-front LOTO; energized work only under permit",
        "Maintain 1-line diagrams and short-circuit study current",
        "IR scan after major electrical Mx within 48 h",
        "Barrier and spotter when panels are open",
      ]),
    },
    {
      id: "RSK-004",
      title: "Airborne dust / silica-like fines during trommel service",
      area: "Trommel / Glass / Fines areas",
      severity: "High",
      likelihood: "High",
      residual: "Medium",
      owner: "EHS",
      description: "Dust exposure during screen changes and under-frame cleaning.",
      mitigations: steps("RSK-004", [
        "Require respirator per area assessment during dry cleaning",
        "Use HEPA vacuum; ban dry sweeping of fines under trommel",
        "Run dust collection during service windows when safe",
        "Post exposure controls at access points",
        "Include dust controls in job hazard analysis for TRM-01",
      ]),
    },
    {
      id: "RSK-005",
      title: "Stored energy — compressed air knives on optical sorters",
      area: "Optical Sorting Pellenc",
      severity: "High",
      likelihood: "Medium",
      residual: "Medium",
      owner: "Optical Lead",
      description: "Unexpected air discharge or residual pressure during nozzle service.",
      mitigations: steps("RSK-005", [
        "Isolate and bleed plant air to optical banks before work",
        "Lock air valves; verify zero pressure at manifold gauge",
        "Tag optical line out of AUTO during maintenance",
        "Train on unexpected eject behavior after restore",
        "Include air isolation on optical LOTO checklist",
      ]),
    },
    {
      id: "RSK-006",
      title: "Struck-by from bale yard forklift and mobile equipment",
      area: "Storage / Shipping",
      severity: "High",
      likelihood: "Medium",
      residual: "Medium",
      owner: "Operations Manager",
      description: "Maintenance personnel working near bale handling traffic.",
      mitigations: steps("RSK-006", [
        "Establish exclusion zones with cones/spotter for yard Mx",
        "High-visibility PPE mandatory in yard",
        "Coordinate yard traffic freeze for elevated or under-rack work",
        "Radio check-in with yard lead before entry",
        "Review near-misses monthly in safety committee",
      ]),
    },
    {
      id: "RSK-007",
      title: "Falls from elevated platforms on screens and optical decks",
      area: "Elevated walkways plant-wide",
      severity: "High",
      likelihood: "Low",
      residual: "Low",
      owner: "Facilities + Safety",
      description: "Missing handrails, open floor holes, or unsecured access during Mx.",
      mitigations: steps("RSK-007", [
        "Inspect handrails and kick plates before elevated work",
        "Harness/anchor where fall potential remains after engineering controls",
        "Close floor openings with rated covers during service",
        "Housekeeping to remove oil and fines from grating",
        "Pre-task brief for work above 4 ft (or site standard)",
      ]),
    },
    {
      id: "RSK-008",
      title: "Human error after extended overtime on critical repairs",
      area: "All maintenance shifts",
      severity: "Medium",
      likelihood: "High",
      residual: "Medium",
      owner: "Maintenance Manager",
      description: "Fatigue increases skipped steps on LOTO and dual inspection.",
      mitigations: steps("RSK-008", [
        "Limit consecutive night critical jobs without relief",
        "Mandatory dual verification on safety-critical steps when overtime > threshold",
        "Fatigue self-declaration option without retaliation",
        "Rotate high-focus tasks; schedule complex work earlier in shift",
        "Track overtime vs incident correlation in SMS metrics",
      ]),
    },
  ];

  /** Hazard Reporting — personnel reports (min 4) */
  const HAZARDS = [
    {
      id: "HZ-2401",
      date: "2026-06-12",
      reporter: "R. Diaz (Technician)",
      shift: "Day",
      location: "XFR-CV-01 head pulley",
      category: "Guarding",
      severity: "High",
      status: "Open",
      summary: "Guard panel left unbolted after belt tracking adjustment; gap large enough for hand entry while conveyor can start in AUTO.",
      actions: "Temp chain/lock installed; WO opened for permanent fasteners; toolbox talk issued.",
    },
    {
      id: "HZ-2402",
      date: "2026-06-28",
      reporter: "L. Chen (Controls Tech)",
      shift: "Swing",
      location: "OS-Mistral-01 air manifold",
      category: "Stored energy",
      severity: "Critical",
      status: "In progress",
      summary: "Air isolation valve hard to reach and unlabeled; residual pressure after “isolation” during nozzle cleaning.",
      actions: "Label valves; update LOTO sheet; train optical crew on bleed points.",
    },
    {
      id: "HZ-2403",
      date: "2026-07-03",
      reporter: "K. Walsh (Operator → Mx request)",
      shift: "Day",
      location: "Bale yard west aisle",
      category: "Struck-by",
      severity: "High",
      status: "Closed",
      summary: "Forklift path crosses maintenance staging for wire-tie parts with no high-vis cone zone.",
      actions: "Painted staging box; cones required; yard SOP updated.",
    },
    {
      id: "HZ-2404",
      date: "2026-07-10",
      reporter: "P. Singh (Electrician)",
      shift: "Day",
      location: "MCC-MAIN cubicle 4",
      category: "Electrical",
      severity: "Critical",
      status: "Open",
      summary: "Arc-flash label missing after panel work; PPE category unclear for contactor replacement.",
      actions: "Cubicle tagged restricted; engineering to re-label; work deferred until labeled.",
    },
    {
      id: "HZ-2405",
      date: "2026-07-14",
      reporter: "N. Ortega (Technician)",
      shift: "Night",
      location: "TRM-01 under-frame",
      category: "Housekeeping / dust",
      severity: "Medium",
      status: "In progress",
      summary: "Deep fines accumulation and poor lighting under trommel increase trip and dust exposure during unplanned clears.",
      actions: "Portable lighting kit staged; dust clean on planned window; respirator reminder posted.",
    },
  ];

  /** Safety Promotion — personnel SMS course matrix */
  const PERSONNEL = [
    { id: "P01", name: "M. Torres", role: "Maintenance Supervisor", dept: "Maintenance", smsIntro: true, riskMgmt: true, humanFactors: true, reporting: true, lastTraining: "2026-05-10" },
    { id: "P02", name: "J. Alvarez", role: "Base Mx Lead", dept: "Base Maintenance", smsIntro: true, riskMgmt: true, humanFactors: true, reporting: true, lastTraining: "2026-04-22" },
    { id: "P03", name: "R. Diaz", role: "Technician", dept: "Line Mx", smsIntro: true, riskMgmt: true, humanFactors: false, reporting: true, lastTraining: "2026-03-15" },
    { id: "P04", name: "L. Chen", role: "Controls Technician", dept: "Engineering", smsIntro: true, riskMgmt: true, humanFactors: true, reporting: true, lastTraining: "2026-06-01" },
    { id: "P05", name: "P. Singh", role: "Electrician", dept: "Electrical", smsIntro: true, riskMgmt: true, humanFactors: true, reporting: false, lastTraining: "2026-02-18" },
    { id: "P06", name: "K. Walsh", role: "Technician", dept: "Line Mx", smsIntro: true, riskMgmt: false, humanFactors: false, reporting: true, lastTraining: "2026-01-30" },
    { id: "P07", name: "N. Ortega", role: "Technician", dept: "Preventive", smsIntro: true, riskMgmt: true, humanFactors: true, reporting: true, lastTraining: "2026-05-28" },
    { id: "P08", name: "C. Reed", role: "Warehouse Associate", dept: "Spares", smsIntro: true, riskMgmt: false, humanFactors: false, reporting: true, lastTraining: "2025-11-12" },
    { id: "P09", name: "S. Kim", role: "Production Supervisor", dept: "Operations", smsIntro: true, riskMgmt: true, humanFactors: true, reporting: true, lastTraining: "2026-06-15" },
    { id: "P10", name: "A. Brooks", role: "QA Inspector", dept: "Quality", smsIntro: true, riskMgmt: true, humanFactors: true, reporting: true, lastTraining: "2026-04-05" },
    { id: "P11", name: "D. Morales", role: "Night Shift Tech", dept: "Line Mx", smsIntro: true, riskMgmt: false, humanFactors: false, reporting: false, lastTraining: "2025-09-20" },
    { id: "P12", name: "H. Patel", role: "Hydraulic Specialist", dept: "Workshops", smsIntro: true, riskMgmt: true, humanFactors: true, reporting: true, lastTraining: "2026-03-02" },
  ];

  const SMS_COURSES = [
    { key: "smsIntro", label: "SMS Introduction" },
    { key: "riskMgmt", label: "Risk Management" },
    { key: "humanFactors", label: "Human Factors" },
    { key: "reporting", label: "Hazard Reporting" },
  ];

  /** Safety Assurance — quality/safety assurance areas with checklists */
  const ASSURANCE = [
    {
      id: "SA-LOTO",
      area: "LOTO & energy isolation assurance",
      severity: "Critical",
      focus: "Assure isolation quality before maintenance on critical assets",
      checklist: steps("SA-LOTO", [
        "Sample audit of LOTO permits vs actual locks on equipment",
        "Verify try-start performed and documented",
        "Check multi-craft isolation coordination on shared energy",
        "Confirm removed locks only by applying employee or equivalent process",
        "Close findings within defined SMS corrective action time",
      ]),
    },
    {
      id: "SA-GUARD",
      area: "Machine guarding & interlocks",
      severity: "Critical",
      focus: "Assure guards and safety devices remain effective after Mx",
      checklist: steps("SA-GUARD", [
        "Inspect fixed guards after any access for service",
        "Test interlocks on doors/gates before return to AUTO",
        "Verify E-stops and pull-cords reset and functional",
        "Tag out any defeated interlock — zero tolerance",
        "Log assurance checks on optical, baler, trommel weekly sample",
      ]),
    },
    {
      id: "SA-PERMIT",
      area: "Permit-to-work & hot work",
      severity: "High",
      focus: "Assure elevated risk jobs use controlled permits",
      checklist: steps("SA-PERMIT", [
        "Confirm hot work, confined space, or elevated permits when required",
        "Check fire watch and gas test records where applicable",
        "Verify area owner authorization signature",
        "Audit expired permits still posted on equipment",
        "Review permit quality in monthly safety assurance meeting",
      ]),
    },
    {
      id: "SA-RTS",
      area: "Return-to-service safety quality",
      severity: "Critical",
      focus: "Assure equipment is safe to operate after maintenance",
      checklist: steps("SA-RTS", [
        "Tools and rags accounted for before start",
        "Guards and covers restored; temporary supports removed",
        "Functional safety test recorded on critical assets",
        "Ops handoff brief completed for changed conditions",
        "Independent check when procedure requires dual inspection",
      ]),
    },
    {
      id: "SA-CHEM",
      area: "Chemicals, oils & spill readiness",
      severity: "High",
      focus: "Assure hazardous materials controls during Mx",
      checklist: steps("SA-CHEM", [
        "SDS available for oils, solvents, cleaners in use",
        "Secondary containment for open oil work on HPU",
        "Spill kits stocked near baler, HPU, and oil store",
        "Used oil labeled and stored per procedure",
        "Spill drill or briefing quarterly for Mx teams",
      ]),
    },
    {
      id: "SA-YARD",
      area: "Mobile equipment & yard interface",
      severity: "High",
      focus: "Assure safe interface between Mx and yard traffic",
      checklist: steps("SA-YARD", [
        "Staging zones marked and free of conflicting traffic",
        "Spotter used when required for forklift near open work",
        "High-vis PPE compliance spot checks",
        "Near-miss yard reports reviewed weekly",
        "Coordinate large Mx windows with Ops schedule",
      ]),
    },
  ];

  /** Human Factors — Dirty Dozen style / MRF maintenance HF */
  const HUMAN_FACTORS = [
    {
      id: "HF-01",
      title: "Fatigue",
      severity: "Critical",
      description: "Reduced attention after long shifts or consecutive nights.",
      errorDrivers: [
        "Extended overtime on line-down repairs",
        "Skipping rest breaks during AOG-style recovery",
        "Night shift + complex electrical diagnosis",
        "Pressure to finish before next production window",
      ],
      mitigations: [
        "Limit consecutive high-risk tasks without relief",
        "Buddy check on LOTO and critical torque steps when fatigued",
        "Schedule complex work earlier in the shift when possible",
        "Encourage fatigue reporting without blame",
      ],
    },
    {
      id: "HF-02",
      title: "Distraction / interruption",
      severity: "High",
      description: "Radio calls, production pressure, or multi-tasking mid-procedure.",
      errorDrivers: [
        "Ops radio requests during isolation sequence",
        "Multiple WOs open at once on the same technician",
        "Phone use in restricted areas",
        "Crowded work zone around critical equipment",
      ],
      mitigations: [
        "Sterile cockpit for LOTO and energy verification",
        "One critical task at a time; park secondary WOs",
        "Designate lead communicator for the job",
        "Resume procedure from a written checkpoint after interrupt",
      ],
    },
    {
      id: "HF-03",
      title: "Complacency",
      severity: "High",
      description: "Familiar tasks done by memory without referring to procedure.",
      errorDrivers: [
        "Repeated PM routes on same assets",
        "Assumption that 'we always skip that step'",
        "New temporary workers following informal norms",
        "Success without incident reinforces shortcuts",
      ],
      mitigations: [
        "Use job cards and sign-off even for familiar jobs",
        "Rotate auditors on routine routes",
        "Celebrate procedure compliance, not only speed",
        "Refresh training after near-misses involving shortcuts",
      ],
    },
    {
      id: "HF-04",
      title: "Lack of knowledge / training gaps",
      severity: "Critical",
      description: "Task exceeds current competence or certification.",
      errorDrivers: [
        "Unfamiliar OEM circular steps",
        "New hire on optical or high-voltage tasks",
        "Missing SMS or LOTO refreshers",
        "Language barriers on procedure understanding",
      ],
      mitigations: [
        "Match skill matrix to WO before assignment",
        "Mentor/shadow on first critical jobs",
        "Just-in-time briefing for circular work",
        "Document competency sign-off in training records",
      ],
    },
    {
      id: "HF-05",
      title: "Pressure (production / time)",
      severity: "High",
      description: "Urgency to restore throughput overrides safety steps.",
      errorDrivers: [
        "Line-down optical or baler events",
        "Supervisor push without resource support",
        "End-of-shift deadline for planned windows",
        "Customer shipping pressure on yard equipment",
      ],
      mitigations: [
        "Stop-work authority reinforced by management",
        "Pre-agree minimum safety steps that cannot be skipped",
        "Escalate resource needs early (extra tech, parts)",
        "Post-event review if pressure contributed to risk-taking",
      ],
    },
    {
      id: "HF-06",
      title: "Poor communication",
      severity: "High",
      description: "Incomplete handoffs between shifts, crafts, or Ops–Mx.",
      errorDrivers: [
        "Verbal-only handoff of incomplete isolation",
        "Unclear WO notes on residual hazards",
        "Language or radio discipline issues",
        "Assumptions about who removed locks",
      ],
      mitigations: [
        "Written shift handoff for open energy isolation",
        "Standard radio phraseology for LOTO status",
        "Joint Ops–Mx briefing at start of major windows",
        "Close-loop read-back for critical instructions",
      ],
    },
    {
      id: "HF-07",
      title: "Lack of resources / tools",
      severity: "Medium",
      description: "Missing correct tools or PPE leads to improvisation.",
      errorDrivers: [
        "Wrong torque tools or meters unavailable",
        "PPE stockouts (arc flash, respirators)",
        "Scaffold or lighting not staged",
        "Parts not kitted forcing multiple trips and fatigue",
      ],
      mitigations: [
        "Pre-job kit verification against job card",
        "Critical PPE min/max in warehouse",
        "Stop work if required resource missing",
        "Feed resource gaps into Planning and Safety actions",
      ],
    },
    {
      id: "HF-08",
      title: "Stress / team norms",
      severity: "Medium",
      description: "Conflict, blame culture, or stress reduces speaking-up.",
      errorDrivers: [
        "Fear of reporting hazards",
        "Conflict between crafts on method",
        "Personal stress carried into high-risk tasks",
        "Normalization of deviance in the team",
      ],
      mitigations: [
        "Just culture principles for honest reporting",
        "Facilitate multi-craft pre-job alignment",
        "Supervisor modeling of stop-work and listening",
        "Confidential EAP/support awareness (site policy)",
      ],
    },
  ];

  /** Incident Investigation — min 7 reports */
  const INCIDENTS = [
    {
      id: "INV-2026-01",
      date: "2026-01-18",
      title: "Near miss — hand near running disc screen",
      area: "DSC-01",
      severity: "High",
      summary: "Technician attempted to remove wrap while disc screen coasted; pull-cord stopped machine; no injury. Guard was partially open from prior shift.",
      recommendations: [
        "Full stop and LOTO before any wrap removal",
        "Interlock guard so machine cannot run with panel open",
        "Shift handoff must include guard status",
        "Retrain on coast-down hazards",
      ],
    },
    {
      id: "INV-2026-02",
      date: "2026-02-09",
      title: "Minor injury — hydraulic oil spray to forearm",
      area: "HPU-01 / BAL-01",
      severity: "High",
      summary: "Hose fitting loosened under residual pressure during seal job; oil spray caused skin irritation. Isolation incomplete.",
      recommendations: [
        "Mandatory accumulator dump verification on HPU LOTO",
        "Bleed checklist laminated at HPU",
        "Face shield requirement for pressurized hydraulic work",
        "Refresh hydraulic energy training for baler crew",
      ],
    },
    {
      id: "INV-2026-03",
      date: "2026-03-22",
      title: "Property damage — forklift struck conveyor support",
      area: "Bale transport lane",
      severity: "Medium",
      summary: "Forklift diverted around staged wire spools and contacted conveyor leg; structural inspection required; no injury.",
      recommendations: [
        "Define permanent staging areas outside travel lanes",
        "Spotter when loads pass active Mx zones",
        "Repair structural leg per engineering; add bollard",
        "Yard traffic management brief for contractors",
      ],
    },
    {
      id: "INV-2026-04",
      date: "2026-04-14",
      title: "Electrical flash — secondary arc during meter use",
      area: "MCC feeder (non-main)",
      severity: "Critical",
      summary: "Meter probe slip during voltage check on panel believed de-energized; small arc; PPE prevented injury. Isolation point incorrect.",
      recommendations: [
        "Verify isolation at source with approved test-before-touch",
        "Use rated PPE for all voltage testing",
        "Two-person rule for MCC troubleshooting",
        "Update one-line clarity and lock points labeling",
      ],
    },
    {
      id: "INV-2026-05",
      date: "2026-05-06",
      title: "Dust exposure event — trommel under-frame clean",
      area: "TRM-01",
      severity: "Medium",
      summary: "Unplanned dry cleaning without respirator during night jam; multiple workers reported irritation.",
      recommendations: [
        "Ban dry sweeping under trommel; HEPA only",
        "Respirator requirement posted and enforced",
        "Add dust control to emergency jam SOP",
        "Improve fixed lighting for safer controlled clean",
      ],
    },
    {
      id: "INV-2026-06",
      date: "2026-06-11",
      title: "Optical line unexpected eject during service",
      area: "OS-Mistral-01",
      severity: "High",
      summary: "Air residual caused eject bank pulse while technician cleaned knives; startle near moving belt; no contact injury.",
      recommendations: [
        "Air isolation and gauge zero on LOTO card",
        "Physical lock on air drop to optical",
        "Service only in MANUAL with air confirmed dead",
        "Include event in hazard reporting KPI review",
      ],
    },
    {
      id: "INV-2026-07",
      date: "2026-07-02",
      title: "Slip — oil on walkway after baler service",
      area: "Baler mezzanine",
      severity: "Medium",
      summary: "Oil drips from incomplete drip-pan setup; second-shift technician slipped; minor sprain.",
      recommendations: [
        "Mandatory drip containment before opening hydraulic joints",
        "Housekeeping sign-off before leaving job",
        "Non-slip mats staged at baler service points",
        "Include slip hazards in post-job QA walk",
      ],
    },
  ];

  const SUBMODULE_META = {
    "m13-s01": {
      key: "risks",
      title: "Risk Management",
      subtitle: "Identified operational risks with mitigation activity checklists",
      icon: "sms",
      color: "#C62828",
      mode: "risks",
    },
    "m13-s02": {
      key: "hazards",
      title: "Hazard Reporting",
      subtitle: "Hazard reports submitted by personnel",
      icon: "failures",
      color: "#EF6C00",
      mode: "hazards",
    },
    "m13-s03": {
      key: "incidents",
      title: "Incident Investigation",
      subtitle: "Investigation summaries with recommendations",
      icon: "ndt",
      color: "#6A1B9A",
      mode: "incidents",
    },
    "m13-s04": {
      key: "humanFactors",
      title: "Human Factors",
      subtitle: "Human factors that can drive maintenance errors — causes and mitigations",
      icon: "training",
      color: "#1565C0",
      mode: "humanFactors",
    },
    "m13-s05": {
      key: "promotion",
      title: "Safety Promotion",
      subtitle: "Personnel SMS training matrix",
      icon: "star",
      color: "#2E7D32",
      mode: "promotion",
    },
    "m13-s06": {
      key: "assurance",
      title: "Safety Assurance",
      subtitle: "Assurance areas with execution checklists for maintenance safety quality",
      icon: "preventive",
      color: "#00838F",
      mode: "assurance",
    },
  };

  function cloneRisks() {
    return RISKS.map((r) => ({
      ...r,
      mitigations: r.mitigations.map((m) => ({ ...m, done: false })),
    }));
  }
  function cloneAssurance() {
    return ASSURANCE.map((a) => ({
      ...a,
      checklist: a.checklist.map((c) => ({ ...c, done: false })),
    }));
  }

  window.DOMINIUS_SMS_DATA = {
    SUBMODULE_META,
    RISKS,
    HAZARDS,
    PERSONNEL,
    SMS_COURSES,
    ASSURANCE,
    HUMAN_FACTORS,
    INCIDENTS,
    cloneRisks,
    cloneAssurance,
  };
})();
