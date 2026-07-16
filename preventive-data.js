/**
 * DOMINIUS — Preventive Maintenance (m07) seed data
 * English only · Critical assets · Checklist procedures · Independent seed
 */
(function () {
  "use strict";

  const CRITICAL_ASSETS = [
    { id: "EQ-TRM", tag: "TRM-01", name: "Trommel Screen", chapter: "09 Trommel", line: "Primary", systems: "Mechanical, Drive" },
    { id: "EQ-OS", tag: "OS-Mistral-01", name: "Optical Sorter Pellenc Mistral", chapter: "17 Optical Sorting Pellenc ST", line: "Optical", systems: "Machine Vision, Pneumatic, Electrical" },
    { id: "EQ-BAL", tag: "BAL-01", name: "Horizontal Baler", chapter: "21 Baling", line: "Baling", systems: "Hydraulic, Mechanical" },
    { id: "EQ-ECS", tag: "ECS-01", name: "Eddy Current Separator", chapter: "16 Eddy Current", line: "Metal", systems: "Drive, Mechanical" },
    { id: "EQ-HPU", tag: "HPU-01", name: "Hydraulic Power Unit", chapter: "30 Hydraulic Systems", line: "Utilities", systems: "Hydraulic, Electrical" },
    { id: "EQ-MCC", tag: "MCC-MAIN", name: "Main MCC / Power Distribution", chapter: "28 Electrical Systems", line: "Power", systems: "Electrical, Safety" },
    { id: "EQ-XFR", tag: "XFR-CV-01", name: "Primary Transfer Conveyor", chapter: "07 Conveyors", line: "Primary", systems: "Mechanical, Drive" },
    { id: "EQ-BB", tag: "BB-01", name: "Bag Breaker", chapter: "08 Bag Breaker", line: "Primary", systems: "Mechanical, Drive" },
    { id: "EQ-MAG", tag: "MAG-01", name: "Overband Magnet", chapter: "15 Magnetic Separation", line: "Metal", systems: "Electrical, Mechanical" },
    { id: "EQ-WIRE", tag: "WIRE-TIE-01", name: "Automatic Wire Tie Unit", chapter: "22 Automatic Wire Tie", line: "Baling", systems: "Pneumatic, Mechanical" },
    { id: "EQ-AIR", tag: "AIR-01", name: "Plant Air Compressor / Dryer", chapter: "29 Pneumatic Systems", line: "Utilities", systems: "Pneumatic, Electrical" },
    { id: "EQ-PLC", tag: "PLC-MAIN", name: "Plant PLC / SCADA Node", chapter: "27 Automation", line: "Controls", systems: "Automation, Electronic" },
  ];

  function steps(prefix, texts) {
    return texts.map((text, i) => ({ id: prefix + "-K" + (i + 1), text, done: false }));
  }

  /** Asset-specific lube focus */
  const LUBE_FOCUS = {
    "EQ-TRM": "Trunnion rollers, drive bearings, gear mesh / ring gear points",
    "EQ-OS": "Door hinges, linear slides (if OEM), fan bearings in cabinet",
    "EQ-BAL": "Ram guides, door hinges, main pin points per OEM chart",
    "EQ-ECS": "Rotor bearings, pulley bearings, take-up screws",
    "EQ-HPU": "Oil level, reservoir breathers, coupling grease if applicable",
    "EQ-MCC": "Breaker racking mechanisms / door hinges only (no over-grease electrical)",
    "EQ-XFR": "Pulley bearings, take-up, gearbox oil level, coupling",
    "EQ-BB": "Rotor bearings, drive coupling, hinge points",
    "EQ-MAG": "Idler bearings, suspension pivot points per OEM",
    "EQ-WIRE": "Twister head, pneumatic cylinder pivots, wire feed guides",
    "EQ-AIR": "Compressor oil, motor bearings if serviceable, dryer drains",
    "EQ-PLC": "Cabinet door hinges and fan bearings only — no oil on electronics",
  };

  const CLEAN_FOCUS = {
    "EQ-TRM": "Fines buildup under shell, trunnion paths, inlet/outlet chutes",
    "EQ-OS": "Camera lenses, lighting, air knives, cabinet filters, eject bank dust",
    "EQ-BAL": "Chamber, floor, oil drip pans, door faces, shear area",
    "EQ-ECS": "Belt surface, splitters, under-frame fines, rotor guards",
    "EQ-HPU": "Skid, cooler fins, reservoir top, filter housings",
    "EQ-MCC": "Exterior cabinets, filters/vents, floor dust (qualified only inside)",
    "EQ-XFR": "Belt return, scrapers, pulleys, under-guard fines",
    "EQ-BB": "Housing liners, knife area (LOTO), discharge chute",
    "EQ-MAG": "Belt burden, magnet face zone, structure dust",
    "EQ-WIRE": "Wire dust, twister head, sensor faces",
    "EQ-AIR": "Coolers, intake filters area, dryer cabinets, drains",
    "EQ-PLC": "Cabinet exterior, air filters, UPS area dust",
  };

  const ADJ_FOCUS = {
    "EQ-TRM": "Screen panel seating, brush/cleaner gap, drive tracking feel",
    "EQ-OS": "Camera focus/mount, lighting angle, air pressure, recipe thresholds",
    "EQ-BAL": "Door latch, photoeye positions, pressure setpoints, wire tension",
    "EQ-ECS": "Belt tracking, splitter position, rotor gap, belt speed",
    "EQ-HPU": "Relief/compensator pressures, cooler fan control, level switches",
    "EQ-MCC": "Breaker trip settings verification (qualified), labeling, torque sample",
    "EQ-XFR": "Belt tracking, scraper contact, take-up tension, skirt seals",
    "EQ-BB": "Anvil gap, feed rate linkage, guard fit, sensor positions",
    "EQ-MAG": "Suspension height / air gap, belt tracking on overband",
    "EQ-WIRE": "Wire feed tension, twist count, cutter timing, sensor gaps",
    "EQ-AIR": "Pressure setpoints, dryer dewpoint control, drain timers",
    "EQ-PLC": "I/O rack seating, UPS transfer test, cabinet thermostat",
  };

  function lubricationCard(a) {
    const p = "LUB-" + a.tag;
    return {
      id: p,
      title: "Lubrication · " + a.name,
      assetTag: a.tag,
      assetName: a.name,
      chapter: a.chapter,
      line: a.line,
      systems: a.systems,
      severity: a.id === "EQ-BAL" || a.id === "EQ-TRM" || a.id === "EQ-HPU" ? "Critical" : "High",
      focus: LUBE_FOCUS[a.id],
      checklist: steps(p, [
        "Review lubrication chart / OEM points for " + a.tag + " before starting",
        "Apply LOTO or safe-access procedure; verify zero energy where required",
        "Clean grease fittings / fill ports of dirt before applying lubricant",
        "Apply correct lubricant type and quantity at: " + LUBE_FOCUS[a.id],
        "Wipe excess lubricant; avoid contamination of belts, product, or brakes",
        "Check gearbox or reservoir oil level (top up only with specified oil)",
        "Inspect for leaks, damaged seals, or blocked grease paths",
        "Record points serviced, product used, and any defects found",
        "Remove LOTO and return asset to service status when safe",
      ]),
    };
  }

  function cleaningCard(a) {
    const p = "CLN-" + a.tag;
    return {
      id: p,
      title: "Technical Cleaning · " + a.name,
      assetTag: a.tag,
      assetName: a.name,
      chapter: a.chapter,
      line: a.line,
      systems: a.systems,
      severity: a.id === "EQ-OS" || a.id === "EQ-MCC" ? "Critical" : "High",
      focus: CLEAN_FOCUS[a.id],
      checklist: steps(p, [
        "Coordinate with Operations for window; isolate " + a.tag + " as required",
        "LOTO / try-start; use PPE for dust, glass, or hydraulic residue",
        "Remove loose debris from: " + CLEAN_FOCUS[a.id],
        "Clean sensors, photoeyes, and camera optics with approved methods only",
        "Clear drains, drip pans, and fines paths; do not wash into electrical gear",
        "Vacuum or wipe cabinets/filters per OEM (no compressed air into live MCC)",
        "Inspect while cleaning: wear, leaks, loose covers, missing guards",
        "Restore guards, covers, and access doors; verify interlocks free",
        "Remove LOTO, short function check, and log cleaning complete",
      ]),
    };
  }

  function adjustmentCard(a) {
    const p = "ADJ-" + a.tag;
    return {
      id: p,
      title: "Adjustments · " + a.name,
      assetTag: a.tag,
      assetName: a.name,
      chapter: a.chapter,
      line: a.line,
      systems: a.systems,
      severity: a.id === "EQ-OS" || a.id === "EQ-BAL" || a.id === "EQ-XFR" ? "Critical" : "High",
      focus: ADJ_FOCUS[a.id],
      checklist: steps(p, [
        "Obtain current setpoints / baseline for " + a.tag + " (HMI, OEM sheet, or last log)",
        "Apply LOTO or controlled jog mode as required for the adjustment type",
        "Adjust primary parameters: " + ADJ_FOCUS[a.id],
        "Verify mechanical tracking, gaps, or tension within OEM limits",
        "Confirm sensors and interlocks still make after mechanical moves",
        "Run controlled test (empty, then normal process if safe)",
        "Compare performance to baseline (noise, tracking, quality, pressure, amps)",
        "Lock adjustable devices / re-torque locknuts; restore guards",
        "Record as-left values and close preventive adjustment task",
      ]),
    };
  }

  // 10 cards each (within 8–12) — same critical set order
  const ASSET_SLICE = CRITICAL_ASSETS.slice(0, 10);

  const SUBMODULE_META = {
    "m07-s01": {
      key: "lubrication",
      title: "Lubrication",
      subtitle: "General lubrication procedure on critical equipment",
      icon: "spark",
      color: "#2E7D32",
      listKey: "lubrication",
    },
    "m07-s02": {
      key: "cleaning",
      title: "Technical Cleaning",
      subtitle: "Technical cleaning procedure on critical equipment",
      icon: "environment",
      color: "#00838F",
      listKey: "cleaning",
    },
    "m07-s03": {
      key: "adjustments",
      title: "Adjustments",
      subtitle: "Scheduled adjustment procedure on critical equipment",
      icon: "tools",
      color: "#1565C0",
      listKey: "adjustments",
    },
  };

  function cloneList(list) {
    return list.map((item) => ({
      ...item,
      checklist: item.checklist.map((c) => ({ ...c, done: false })),
    }));
  }

  window.DOMINIUS_PREVENTIVE_DATA = {
    CRITICAL_ASSETS,
    SUBMODULE_META,
    lists: {
      lubrication: ASSET_SLICE.map(lubricationCard),
      cleaning: ASSET_SLICE.map(cleaningCard),
      adjustments: ASSET_SLICE.map(adjustmentCard),
    },
    cloneList,
    getList(key) {
      return cloneList(this.lists[key] || []);
    },
  };
})();
