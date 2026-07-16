/**
 * DOMINIUS — Corrective Maintenance (m08) seed data
 * English only · Manufacturer circular–style packages · Critical assets · Max 3 per submodule
 */
(function () {
  "use strict";

  function steps(prefix, texts) {
    return texts.map((text, i) => ({ id: prefix + "-K" + (i + 1), text, done: false }));
  }

  /**
   * Packages framed as OEM/manufacturer service circulars (improvement / field corrective actions)
   * applied to critical plant equipment.
   */
  const REPAIRS = [
    {
      id: "CIR-RPR-BAL-014",
      title: "Circular RPR-BAL-014 · Baler ram seal housing repair",
      assetTag: "BAL-01",
      assetName: "Horizontal Baler",
      chapter: "21 Baling",
      line: "Baling",
      systems: "Hydraulic / Mechanical",
      circular: "OEM Field Circular RPR-BAL-014",
      severity: "Critical",
      focus: "Repair seal housing scoring and restore ram sealing after circular directive",
      checklist: steps("CIR-RPR-BAL-014", [
        "Read OEM circular RPR-BAL-014 scope, parts list, and torque table",
        "LOTO baler and HPU; verify zero hydraulic energy including accumulators",
        "Disassemble seal housing per circular steps; photograph as-found damage",
        "Machine or replace housing per OEM limit; install seal kit from circular BOM",
        "Reassemble, pressure-test, and cycle empty then loaded",
        "Record circular compliance ID on WO and release to production",
      ]),
    },
    {
      id: "CIR-RPR-TRM-008",
      title: "Circular RPR-TRM-008 · Trommel trunnion stand repair",
      assetTag: "TRM-01",
      assetName: "Trommel Screen",
      chapter: "09 Trommel",
      line: "Primary",
      systems: "Mechanical / Structure",
      circular: "OEM Field Circular RPR-TRM-008",
      severity: "Critical",
      focus: "Structural repair of cracked trunnion stand per manufacturer bulletin",
      checklist: steps("CIR-RPR-TRM-008", [
        "Review circular crack map and temporary support requirements",
        "Isolate trommel and adjacent conveyors; install temporary supports if specified",
        "Excavate crack, weld repair per WPS in circular, NDT if required",
        "Replace fasteners called out in circular; re-torque after cool-down",
        "Remove temporary supports; rotate empty and inspect",
        "Close circular action with photos and NDT report attached",
      ]),
    },
    {
      id: "CIR-RPR-XFR-021",
      title: "Circular RPR-XFR-021 · Conveyor head pulley shaft repair",
      assetTag: "XFR-CV-01",
      assetName: "Primary Transfer Conveyor",
      chapter: "07 Conveyors",
      line: "Primary",
      systems: "Mechanical / Drive",
      circular: "OEM Field Circular RPR-XFR-021",
      severity: "High",
      focus: "Repair or rework pulley shaft wear at bearing seat per circular",
      checklist: steps("CIR-RPR-XFR-021", [
        "Confirm shaft diameter against circular scrap limits",
        "LOTO conveyor; lock out related transfer equipment",
        "Remove pulley assembly; perform repair/replace per circular method",
        "Reinstall bearings and pulley; set tracking and belt tension",
        "Run empty and loaded observation window",
        "Mark circular closed on asset history",
      ]),
    },
  ];

  const FAULT_DIAGNOSIS = [
    {
      id: "CIR-FDX-OS-033",
      title: "Circular FDX-OS-033 · Optical eject miss diagnosis tree",
      assetTag: "OS-Mistral-01",
      assetName: "Optical Sorter Pellenc Mistral",
      chapter: "17 Optical Sorting Pellenc ST",
      line: "Optical",
      systems: "Machine Vision / Pneumatic / Automation",
      circular: "OEM Diagnostic Circular FDX-OS-033",
      severity: "Critical",
      focus: "Structured diagnosis for high eject error / no-eject events from manufacturer tree",
      checklist: steps("CIR-FDX-OS-033", [
        "Capture fault codes, recipe ID, and last good production stats",
        "Follow circular branch A: air pressure and knife manifold checks",
        "Follow branch B: camera/lighting health and contamination",
        "Follow branch C: PLC I/O and solenoid bank force tests",
        "Document root cause code from circular matrix",
        "Recommend repair circular or component change package",
      ]),
    },
    {
      id: "CIR-FDX-ECS-011",
      title: "Circular FDX-ECS-011 · ECS weak separation diagnosis",
      assetTag: "ECS-01",
      assetName: "Eddy Current Separator",
      chapter: "16 Eddy Current",
      line: "Metal",
      systems: "Drive / Mechanical / Electrical",
      circular: "OEM Diagnostic Circular FDX-ECS-011",
      severity: "High",
      focus: "Diagnose low aluminum recovery using OEM measurement points",
      checklist: steps("CIR-FDX-ECS-011", [
        "Record belt speed, feed depth, and product split samples",
        "Measure rotor gap and compare to circular table",
        "Check VFD output, motor amps, and vibration vs limits",
        "Inspect belt condition and splitter geometry",
        "Select probable cause from circular decision chart",
        "Issue corrective WO linked to circular ID",
      ]),
    },
    {
      id: "CIR-FDX-HPU-007",
      title: "Circular FDX-HPU-007 · Low pressure / overheat diagnosis",
      assetTag: "HPU-01",
      assetName: "Hydraulic Power Unit",
      chapter: "30 Hydraulic Systems",
      line: "Utilities",
      systems: "Hydraulic / Electrical",
      circular: "OEM Diagnostic Circular FDX-HPU-007",
      severity: "Critical",
      focus: "Manufacturer diagnostic path for pressure loss and thermal alarms",
      checklist: steps("CIR-FDX-HPU-007", [
        "Log oil temperature, pressure, and filter indicators",
        "Execute circular pump health and relief valve checks",
        "Inspect cooler circuit and oil level/contamination clues",
        "Megger / electrical checks on pump motor if indicated",
        "Assign fault family from circular (mechanical / fluid / electrical)",
        "Plan repair or component change under linked circular",
      ]),
    },
  ];

  const COMPONENT_CHANGE = [
    {
      id: "CIR-CC-OS-019",
      title: "Circular CC-OS-019 · NIR camera module change",
      assetTag: "OS-Mistral-01",
      assetName: "Optical Sorter Pellenc Mistral",
      chapter: "17 Optical Sorting Pellenc ST",
      line: "Optical",
      systems: "Machine Vision / Electronic",
      circular: "OEM Component Circular CC-OS-019",
      severity: "Critical",
      focus: "Replace NIR camera module per manufacturer improvement circular",
      checklist: steps("CIR-CC-OS-019", [
        "Verify circular supersedes prior camera revision; match serial range",
        "Backup recipe and configuration; LOTO electrical supply",
        "Remove failed module; install new module orientation per circular",
        "Torque mounts; reconnect data/power harnesses correctly",
        "Run calibration / teach sequence from circular appendix",
        "Validate eject quality; close circular with new serial numbers",
      ]),
    },
    {
      id: "CIR-CC-BAL-005",
      title: "Circular CC-BAL-005 · Proportional valve change",
      assetTag: "BAL-01 / HPU-01",
      assetName: "Horizontal Baler / HPU",
      chapter: "21 Baling / 30 Hydraulic",
      line: "Baling",
      systems: "Hydraulic",
      circular: "OEM Component Circular CC-BAL-005",
      severity: "Critical",
      focus: "Change proportional valve to improved revision in circular",
      checklist: steps("CIR-CC-BAL-005", [
        "Confirm valve part number against circular improved BOM",
        "Depressurize HPU; catch oil; protect contamination",
        "Replace valve; set electrical connector and grounding",
        "Bleed circuit; set parameters per circular table",
        "Cycle baler functions; check response and leaks",
        "Update component registry with old/new IDs",
      ]),
    },
    {
      id: "CIR-CC-MCC-002",
      title: "Circular CC-MCC-002 · Contactor upgrade change-out",
      assetTag: "MCC-MAIN",
      assetName: "Main MCC / Power Distribution",
      chapter: "28 Electrical Systems",
      line: "Power",
      systems: "Electrical / Safety",
      circular: "OEM Component Circular CC-MCC-002",
      severity: "High",
      focus: "Replace size-2 contactor with upgraded model from field circular",
      checklist: steps("CIR-CC-MCC-002", [
        "Qualified electrician only; arc-flash PPE and LOTO feeder",
        "Verify circular applies to installed contactor series",
        "Replace contactor and check auxiliary contacts wiring",
        "Torque power lugs to circular values; dress cables",
        "Functional test start/stop and overload path",
        "IR scan after return to load; file circular compliance",
      ]),
    },
  ];

  const SYSTEM_RECOVERY = [
    {
      id: "CIR-REC-PLC-004",
      title: "Circular REC-PLC-004 · PLC / SCADA recovery after fault",
      assetTag: "PLC-MAIN",
      assetName: "Plant PLC / SCADA Node",
      chapter: "27 Automation",
      line: "Controls",
      systems: "Automation / Electronic",
      circular: "OEM Recovery Circular REC-PLC-004",
      severity: "Critical",
      focus: "Controlled system recovery and integrity checks after CPU/fault event",
      checklist: steps("CIR-REC-PLC-004", [
        "Do not force RUN until circular recovery prerequisites are met",
        "Collect fault buffer, last program checksum, and network status",
        "Restore power sequence per circular (PSU → CPU → I/O → network)",
        "Verify program integrity / compare to approved backup",
        "Bring subsystems online in order; watch scan time and faults",
        "Sign recovery complete with controls lead; open follow-up if unstable",
      ]),
    },
    {
      id: "CIR-REC-AIR-006",
      title: "Circular REC-AIR-006 · Plant air system recovery",
      assetTag: "AIR-01",
      assetName: "Plant Air Compressor / Dryer",
      chapter: "29 Pneumatic Systems",
      line: "Utilities",
      systems: "Pneumatic / Electrical",
      circular: "OEM Recovery Circular REC-AIR-006",
      severity: "Critical",
      focus: "Restore compressed air to optical and actuators after outage or trip",
      checklist: steps("CIR-REC-AIR-006", [
        "Identify trip cause (electrical, thermal, dryer, demand) using circular",
        "Inspect compressor and dryer for damage before restart",
        "Start compressors in staged sequence; open receivers carefully",
        "Confirm dewpoint and header pressure within circular limits",
        "Release optical eject air last; monitor pressure drop",
        "Document recovery time and residual defects",
      ]),
    },
    {
      id: "CIR-REC-OS-012",
      title: "Circular REC-OS-012 · Optical line recovery to AUTO",
      assetTag: "OS-Mistral-01",
      assetName: "Optical Sorter Pellenc Mistral",
      chapter: "17 Optical Sorting Pellenc ST",
      line: "Optical",
      systems: "Machine Vision / Automation / Pneumatic",
      circular: "OEM Recovery Circular REC-OS-012",
      severity: "Critical",
      focus: "Return optical sorting line to automatic production after stoppage",
      checklist: steps("CIR-REC-OS-012", [
        "Clear material and confirm safety devices healthy",
        "Verify air, power, and network per circular start checklist",
        "Load approved recipe; confirm camera ready LEDs",
        "Start in manual/local test eject, then AUTO",
        "Watch first 15 minutes of quality and air demand",
        "Hand back to Operations with recovery note",
      ]),
    },
  ];

  const DISCREPANCY = [
    {
      id: "CIR-DIS-OS-003",
      title: "Circular DIS-OS-003 · Recipe vs hardware discrepancy",
      assetTag: "OS-Mistral-01",
      assetName: "Optical Sorter Pellenc Mistral",
      chapter: "17 Optical Sorting Pellenc ST",
      line: "Optical",
      systems: "Automation / Machine Vision",
      circular: "OEM Discrepancy Circular DIS-OS-003",
      severity: "High",
      focus: "Correct mismatch between installed hardware revision and active recipe",
      checklist: steps("CIR-DIS-OS-003", [
        "Compare installed camera/firmware revision to circular compatibility matrix",
        "Identify active recipe version and last change author",
        "Apply circular-approved recipe or firmware alignment steps",
        "Run material trial; record purity/eject KPIs",
        "Update configuration baseline and lock unauthorized edits",
        "Close discrepancy record with before/after evidence",
      ]),
    },
    {
      id: "CIR-DIS-MCC-009",
      title: "Circular DIS-MCC-009 · Protection setting discrepancy",
      assetTag: "MCC-MAIN",
      assetName: "Main MCC / Power Distribution",
      chapter: "28 Electrical Systems",
      line: "Power",
      systems: "Electrical / Safety",
      circular: "OEM Discrepancy Circular DIS-MCC-009",
      severity: "Critical",
      focus: "Align breaker trip settings with manufacturer coordination circular",
      checklist: steps("CIR-DIS-MCC-009", [
        "Export as-found trip unit settings for affected feeders",
        "Compare to circular coordination table for motor/feeder type",
        "Correct deviations only under qualified authorization",
        "Functional trip test if circular requires",
        "Update single-line / setting sheets",
        "Close discrepancy with signed settings sheet",
      ]),
    },
    {
      id: "CIR-DIS-BAL-016",
      title: "Circular DIS-BAL-016 · Interlock logic discrepancy",
      assetTag: "BAL-01",
      assetName: "Horizontal Baler",
      chapter: "21 Baling",
      line: "Baling",
      systems: "Safety / Automation",
      circular: "OEM Discrepancy Circular DIS-BAL-016",
      severity: "Critical",
      focus: "Correct door/ram interlock logic deviation from OEM safety circular",
      checklist: steps("CIR-DIS-BAL-016", [
        "Do not bypass interlocks; review circular safety intent",
        "Map actual PLC/safety relay logic vs circular diagram",
        "Correct wiring or program discrepancy with change control",
        "Perform full safety validation sequence from circular",
        "Document residual risk and training note for operators",
        "Close discrepancy with safety sign-off",
      ]),
    },
  ];

  const SUBMODULE_META = {
    "m08-s01": {
      key: "repairs",
      title: "Repairs",
      subtitle: "Manufacturer circular–driven corrective repairs on critical equipment",
      icon: "corrective",
      color: "#C62828",
      listKey: "repairs",
    },
    "m08-s02": {
      key: "faultDiagnosis",
      title: "Fault Diagnosis",
      subtitle: "OEM diagnostic circulars and decision trees for critical faults",
      icon: "ndt",
      color: "#EF6C00",
      listKey: "faultDiagnosis",
    },
    "m08-s03": {
      key: "componentChange",
      title: "Component Change",
      subtitle: "Component change-outs mandated by manufacturer circulars",
      icon: "components",
      color: "#1565C0",
      listKey: "componentChange",
    },
    "m08-s04": {
      key: "systemRecovery",
      title: "System Recovery",
      subtitle: "Controlled recovery sequences after critical system failures",
      icon: "bolt",
      color: "#6A1B9A",
      listKey: "systemRecovery",
    },
    "m08-s05": {
      key: "discrepancy",
      title: "Discrepancy Correction",
      subtitle: "Close technical discrepancies against OEM circular baselines",
      icon: "qc",
      color: "#00838F",
      listKey: "discrepancy",
    },
  };

  function cloneList(list) {
    return list.map((item) => ({
      ...item,
      checklist: item.checklist.map((c) => ({ ...c, done: false })),
    }));
  }

  window.DOMINIUS_CORRECTIVE_DATA = {
    SUBMODULE_META,
    lists: {
      repairs: REPAIRS,
      faultDiagnosis: FAULT_DIAGNOSIS,
      componentChange: COMPONENT_CHANGE,
      systemRecovery: SYSTEM_RECOVERY,
      discrepancy: DISCREPANCY,
    },
    cloneList,
    getList(key) {
      return cloneList(this.lists[key] || []);
    },
  };
})();
