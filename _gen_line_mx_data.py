# -*- coding: utf-8 -*-
"""Generate line-mx-data.js for DOMINIUS Line Maintenance (m05)."""
import json
from pathlib import Path

OUT = Path(__file__).with_name("line-mx-data.js")

CHAPTERS_SRC = [
    (1, "Receiving", "Infeed", "Tip Floor", "TIP-FLR"),
    (2, "Weighing", "Infeed", "Truck Scale", "SCL"),
    (3, "Unloading", "Infeed", "Unload Dock", "ULD"),
    (4, "Feeding", "Infeed", "Infeed Conveyor", "RCV-CV"),
    (5, "Hopper", "Infeed", "Buffer Hopper", "HOP"),
    (6, "Metering", "Primary", "Metering Conveyor", "MET-CV"),
    (7, "Conveyors", "Primary", "Transfer Conveyor", "XFR-CV"),
    (8, "Bag Breaker", "Primary", "Bag Breaker", "BB"),
    (9, "Trommel", "Primary", "Trommel Screen", "TRM"),
    (10, "OCC Screen", "Fiber", "OCC Screen", "OCC"),
    (11, "Fiber Screen", "Fiber", "Fiber Screen", "FIB"),
    (12, "Glass Breaker", "Glass", "Glass Breaker", "GLS"),
    (13, "Disc Screen", "Primary", "Disc Screen", "DSC"),
    (14, "Ballistic Separator", "Primary", "Ballistic Separator", "BAL-SEP"),
    (15, "Magnetic Separation", "Metal", "Overband Magnet", "MAG"),
    (16, "Eddy Current", "Metal", "Eddy Current Separator", "ECS"),
    (17, "Optical Sorting Pellenc ST", "Optical", "Optical Sorter Mistral", "OS"),
    (18, "Manual Quality Control", "QC", "QC Station", "QC"),
    (19, "Plastic Recovery", "Plastics", "Plastic Recovery Line", "PLS"),
    (20, "Metal Recovery", "Metal", "Metal Recovery Line", "MET-RCV"),
    (21, "Baling", "Baling", "Horizontal Baler", "BAL"),
    (22, "Automatic Wire Tie", "Baling", "Wire Tie Unit", "WIRE"),
    (23, "Bale Transport", "Baling", "Bale Conveyor", "BALE-CV"),
    (24, "Storage", "Storage", "Bale Yard", "YARD"),
    (25, "Shipping", "Shipping", "Shipping Dock", "SHP"),
    (26, "Auxiliary Equipment", "Aux", "Dust Collector", "DC"),
    (27, "Automation", "Controls", "PLC / SCADA", "PLC"),
    (28, "Electrical Systems", "Power", "MCC Panel", "MCC"),
    (29, "Pneumatic Systems", "Utilities", "Air Compressor", "AIR"),
    (30, "Hydraulic Systems", "Utilities", "Hydraulic Power Unit", "HPU"),
]

PICKS = {
    1: ["Mechanical", "Safety", "Drive"],
    7: ["Mechanical", "Drive", "Electrical"],
    9: ["Mechanical", "Drive", "Safety"],
    15: ["Mechanical", "Electrical", "Drive"],
    16: ["Mechanical", "Electrical", "Drive"],
    17: ["Machine Vision", "Electrical", "Automation", "Electronic"],
    21: ["Hydraulic", "Mechanical", "Electrical", "Safety"],
    27: ["Automation", "Electronic", "Electrical"],
    28: ["Electrical", "Safety", "Instrumentation"],
    29: ["Pneumatic", "Electrical", "Safety"],
    30: ["Hydraulic", "Electrical", "Safety"],
}


def systems_for(n, tag):
    base = PICKS.get(n, ["Mechanical", "Drive", "Electrical"])
    out = []
    for i, s in enumerate(base[:3]):
        out.append(
            {
                "id": f"C{n:02d}-E1-S{i+1}" if "B" not in tag else f"C{n:02d}-E2-S{i+1}",
                "type": s,
                "name": f"{s} System",
                "tag": f"{tag}-SYS-{s[:3].upper()}",
            }
        )
    return out


def build_chapters():
    chapters = []
    for n, name, line, eqname, tag in CHAPTERS_SRC:
        cid = f"C{n:02d}"
        eqs = [
            {
                "id": f"{cid}-E1",
                "tag": f"{tag}-01",
                "name": eqname,
                "systems": systems_for(n, tag),
            }
        ]
        if n in (7, 9, 16, 17, 21, 28, 30):
            eqs.append(
                {
                    "id": f"{cid}-E2",
                    "tag": f"{tag}-02",
                    "name": f"{eqname} B",
                    "systems": systems_for(n, tag + "B")[:2],
                }
            )
            # fix E2 system ids
            for i, s in enumerate(eqs[1]["systems"]):
                s["id"] = f"{cid}-E2-S{i+1}"
        chapters.append(
            {
                "id": cid,
                "num": n,
                "code": f"{n:02d}",
                "name": name,
                "line": line,
                "equipment": eqs,
            }
        )
    return chapters


REPLACEMENTS = [
    {
        "id": "CR-1001",
        "asset": "BAL-01",
        "system": "Hydraulic",
        "part": "Main cylinder seal kit",
        "reason": "Failed under load — seal extrusion",
        "tech": "J. Alvarez",
        "status": "Completed",
        "date": "2026-07-12",
        "wo": "WO-CR-881",
        "chapter": "21 Baling",
    },
    {
        "id": "CR-1002",
        "asset": "OS-Mistral-01",
        "system": "Machine Vision",
        "part": "NIR camera module",
        "reason": "Image noise / module fault",
        "tech": "L. Chen",
        "status": "In Progress",
        "date": "2026-07-14",
        "wo": "WO-CR-902",
        "chapter": "17 Optical Sorting",
    },
    {
        "id": "CR-1003",
        "asset": "TRM-01",
        "system": "Drive",
        "part": "Gearbox input bearing",
        "reason": "Overheating bearing race",
        "tech": "R. Diaz",
        "status": "Completed",
        "date": "2026-07-10",
        "wo": "WO-CR-870",
        "chapter": "09 Trommel",
    },
    {
        "id": "CR-1004",
        "asset": "ECS-01",
        "system": "Electrical",
        "part": "VFD power module",
        "reason": "DC bus undervoltage trip",
        "tech": "P. Singh",
        "status": "Completed",
        "date": "2026-07-11",
        "wo": "WO-CR-875",
        "chapter": "16 Eddy Current",
    },
    {
        "id": "CR-1005",
        "asset": "XFR-CV-01",
        "system": "Mechanical",
        "part": "Primary belt splice",
        "reason": "Belt tear at splice",
        "tech": "K. Walsh",
        "status": "In Progress",
        "date": "2026-07-15",
        "wo": "WO-CR-910",
        "chapter": "07 Conveyors",
    },
    {
        "id": "CR-1006",
        "asset": "HPU-01",
        "system": "Hydraulic",
        "part": "Proportional valve",
        "reason": "Internal leakage / slow response",
        "tech": "N. Ortega",
        "status": "Completed",
        "date": "2026-07-09",
        "wo": "WO-CR-860",
        "chapter": "30 Hydraulic Systems",
    },
    {
        "id": "CR-1007",
        "asset": "MCC-03",
        "system": "Electrical",
        "part": "Contactor size 2",
        "reason": "Welded contacts after stall",
        "tech": "C. Reed",
        "status": "Open",
        "date": "2026-07-15",
        "wo": "WO-CR-915",
        "chapter": "28 Electrical Systems",
    },
    {
        "id": "CR-1008",
        "asset": "AIR-01",
        "system": "Pneumatic",
        "part": "Compressor intake filter housing",
        "reason": "Cracked housing — unplanned",
        "tech": "M. Torres",
        "status": "Completed",
        "date": "2026-07-08",
        "wo": "WO-CR-850",
        "chapter": "29 Pneumatic Systems",
    },
    {
        "id": "CR-1009",
        "asset": "MAG-01",
        "system": "Drive",
        "part": "Motor coupling spider",
        "reason": "Sheared elastomer spider",
        "tech": "S. Kim",
        "status": "Completed",
        "date": "2026-07-13",
        "wo": "WO-CR-890",
        "chapter": "15 Magnetic Separation",
    },
    {
        "id": "CR-1010",
        "asset": "BB-01",
        "system": "Mechanical",
        "part": "Rotor knife set",
        "reason": "Catastrophic knife fracture",
        "tech": "A. Brooks",
        "status": "In Progress",
        "date": "2026-07-14",
        "wo": "WO-CR-905",
        "chapter": "08 Bag Breaker",
    },
    {
        "id": "CR-1011",
        "asset": "OCC-01",
        "system": "Mechanical",
        "part": "Disc shaft bearing",
        "reason": "Seized bearing — noise/vibration",
        "tech": "R. Diaz",
        "status": "Completed",
        "date": "2026-07-07",
        "wo": "WO-CR-840",
        "chapter": "10 OCC Screen",
    },
    {
        "id": "CR-1012",
        "asset": "PLC-MAIN",
        "system": "Electronic",
        "part": "I/O card digital 16-ch",
        "reason": "Channel failure bank A",
        "tech": "L. Chen",
        "status": "Open",
        "date": "2026-07-15",
        "wo": "WO-CR-918",
        "chapter": "27 Automation",
    },
]

TS_META = [
    ("TS-01", "Motor will not start", "Drive / Electrical", "Conveyors, Trommel, Baler, ECS", "Motor, contactor, VFD, E-stop chain", "Critical"),
    ("TS-02", "Motor trips on overload", "Drive / Electrical", "High-load conveyors, baler", "Overload relay, mechanical bind, amp draw", "High"),
    ("TS-03", "VFD fault overcurrent", "Electrical / Electronic", "Optical, ECS, metering", "VFD parameters, motor cable, load", "High"),
    ("TS-04", "Belt mistracking", "Mechanical", "Transfer conveyors", "Idlers, splice, tension, structure", "Medium"),
    ("TS-05", "Belt slip under load", "Drive / Mechanical", "Infeed and metering", "Lagging, tension, material surge", "High"),
    ("TS-06", "Hydraulic pressure low", "Hydraulic", "Baler, HPU, compactors", "Pump, relief valve, leaks, oil level", "Critical"),
    ("TS-07", "Hydraulic overheating", "Hydraulic", "Baler HPU", "Cooler, oil viscosity, duty cycle", "High"),
    ("TS-08", "Pneumatic actuator slow", "Pneumatic", "Sorters, gates, wire-tie", "Pressure, leaks, lubricator, valves", "Medium"),
    ("TS-09", "Air pressure plant low", "Pneumatic / Utilities", "Plant air header", "Compressor, dryer, leaks, demand", "Critical"),
    ("TS-10", "Optical sorter high eject error", "Machine Vision / Automation", "Pellenc Mistral lines", "Camera, lighting, air knives, recipe", "High"),
    ("TS-11", "Optical sorter no eject", "Electrical / Pneumatic", "Optical lines", "Solenoids, air supply, I/O, recipe enable", "Critical"),
    ("TS-12", "Sensor false trips", "Instrumentation", "Safety and process sensors", "Alignment, contamination, wiring", "Medium"),
    ("TS-13", "E-stop circuit open", "Safety / Electrical", "Any guarded machine", "E-stop buttons, relays, dual-channel", "Critical"),
    ("TS-14", "PLC not in RUN", "Automation", "Plant PLC / SCADA", "CPU, mode switch, faults, network", "Critical"),
    ("TS-15", "SCADA tag not updating", "Automation / Electronic", "Control room", "Network, protocol, card health, power", "High"),
    ("TS-16", "Eddy current weak separation", "Mechanical / Drive", "ECS-01", "Belt speed, rotor, magnet gap, feed", "High"),
    ("TS-17", "Magnet not holding ferrous", "Electrical / Mechanical", "Overband magnet", "Coil power, air gap, contamination", "High"),
    ("TS-18", "Trommel blinding / carryover", "Mechanical", "Trommel", "Screen panels, brush, feed rate, moisture", "Medium"),
    ("TS-19", "Baler will not cycle", "Hydraulic / Automation", "Horizontal baler", "Interlocks, pressure, encoder, doors", "Critical"),
    ("TS-20", "MCC feeder breaker trip", "Electrical", "MCC panels", "Load, ground fault, cable insulation", "Critical"),
]

CHECKLISTS = {
    "TS-01": [
        "Verify E-stop and safety gates reset",
        "Check power at isolator and contactor",
        "Confirm VFD ready / no active fault",
        "Measure motor insulation if required",
        "Inspect coupling and load free rotation",
        "Attempt start in local/manual if safe",
        "Log amp draw and close with evidence",
    ],
    "TS-02": [
        "Capture trip amp and time from relay/VFD",
        "Inspect for material jam or mechanical bind",
        "Check belt/chain tension and bearings",
        "Verify correct overload setting vs FLA",
        "Thermography on connections if recurring",
        "Clear jam, reset, supervised restart",
        "Update WO with root cause code",
    ],
    "TS-03": [
        "Record exact VFD fault code and timestamp",
        "Check motor cable shields and grounding",
        "Inspect for shorted turns / megger if needed",
        "Verify accel time and torque limits",
        "Reduce load / clear process surge",
        "Reset fault, ramp test unloaded then loaded",
        "Escalate to OEM if repeat within 24h",
    ],
    "TS-04": [
        "Stop and LOTO if tracking is severe",
        "Inspect belt edges and splice condition",
        "Check idler alignment and seized rolls",
        "Verify structure square / return path",
        "Adjust tracking per OEM procedure",
        "Run empty then loaded observation",
        "Schedule follow-up if splice worn",
    ],
    "TS-05": [
        "Confirm material surge vs design rate",
        "Measure belt tension vs OEM chart",
        "Inspect pulley lagging wear",
        "Check for oil/contamination on drive pulley",
        "Clean and re-tension if required",
        "Test under normal feed",
        "Raise to Planning if chronic slip",
    ],
    "TS-06": [
        "Check oil level and temperature",
        "Inspect visible leaks hoses/fittings",
        "Verify pump coupling and noise",
        "Test relief valve setting",
        "Check suction strainer / filters",
        "Restore pressure and function test cylinder",
        "Sample oil if contamination suspected",
    ],
    "TS-07": [
        "Record oil temp and ambient",
        "Inspect cooler fins and fan operation",
        "Verify oil grade and level",
        "Check for bypassing relief / internal leak",
        "Reduce duty or add cooling window",
        "Function test under load",
        "Plan oil analysis if over temp repeats",
    ],
    "TS-08": [
        "Verify plant air pressure at drop",
        "Soap-test fittings for leaks",
        "Check lubricator oil and filter bowls",
        "Exercise solenoid valves",
        "Inspect cylinder seals for blow-by",
        "Cycle actuator and time stroke",
        "Replace seal kit if slow persists",
    ],
    "TS-09": [
        "Read compressor discharge and header pressure",
        "Check dryer dewpoint alarms",
        "Walk main headers for audible leaks",
        "Review demand spikes (optical air knives)",
        "Load additional compressor if staged",
        "Repair priority leaks",
        "Notify Ops of restricted air users if needed",
    ],
    "TS-10": [
        "Review last recipe and material change",
        "Inspect camera lenses and lighting",
        "Check air knife pressure and nozzles",
        "Run calibration / teach if available",
        "Compare eject statistics vs baseline",
        "Adjust sensitivity per OEM guidance",
        "Open PdM ticket if camera degrading",
    ],
    "TS-11": [
        "Confirm recipe enabled and line in AUTO",
        "Check eject air pressure switch",
        "Test solenoid bank outputs from PLC",
        "Inspect wiring to valve terminal",
        "Manual pulse valves if safe",
        "Restore AUTO and verify ejects",
        "Escalate to Pellenc support if dead bank",
    ],
    "TS-12": [
        "Identify sensor tag and last true state",
        "Clean lens/face and check bracket",
        "Verify supply voltage and wiring",
        "Check PLC debounce / filter settings",
        "Replace sensor if intermittent",
        "Validate interlock logic after fix",
        "Document false-trip count",
    ],
    "TS-13": [
        "Do not bypass dual-channel safety",
        "Locate open E-stop or gate switch",
        "Inspect contact blocks and cables",
        "Reset only after area cleared",
        "Force-guided relay status check",
        "Functional test of E-stop chain",
        "Record event in SMS / safety log",
    ],
    "TS-14": [
        "Check CPU LEDs and fault buffer",
        "Verify mode key / RUN switch",
        "Inspect 24V power supply health",
        "Review last download / change log",
        "Cycle power only per procedure",
        "Restore RUN and watch scan time",
        "Call controls OEM if hardware fault",
    ],
    "TS-15": [
        "Ping PLC and switch path",
        "Check OPC/UA or protocol status",
        "Verify I/O card OK LEDs",
        "Force known-good tag test",
        "Restart SCADA service if approved",
        "Restore trending and alarms",
        "Create digital reliability ticket",
    ],
    "TS-16": [
        "Check feed rate and material depth",
        "Verify belt speed setpoint",
        "Inspect rotor bearings and vibration",
        "Measure magnet/rotor gap",
        "Clean belt and splitters",
        "Test aluminum recovery sample",
        "Plan rotor service if efficiency low",
    ],
    "TS-17": [
        "Confirm contactor/coil power present",
        "Measure coil current vs nameplate",
        "Inspect air gap and belt burden",
        "Remove tramp buildup",
        "Thermography on connections",
        "Restore and test ferrous capture",
        "Replace coil if open/short confirmed",
    ],
    "TS-18": [
        "Reduce feed and inspect panels",
        "Clear blinded apertures safely",
        "Check brush/cleaner operation",
        "Assess moisture / film contamination",
        "Replace damaged screen panels",
        "Restore feed gradually",
        "Update PM if blinding frequent",
    ],
    "TS-19": [
        "Verify door/ram interlocks made",
        "Check hydraulic ready pressure",
        "Inspect photoeyes and encoder",
        "Review PLC cycle step in fault",
        "Clear jam only under LOTO",
        "Manual jog then auto cycle",
        "Log cycle time vs baseline",
    ],
    "TS-20": [
        "Do not reclose blindly on ground fault",
        "Read trip unit cause (L/S/I/G)",
        "Inspect cable insulation and lugs",
        "Check load amp vs breaker rating",
        "Megger feeder if required",
        "Re-energize with supervision",
        "IR scan panel within 48h",
    ],
}

AOG = [
    {
        "id": "AOG-01",
        "company": "Pellenc ST",
        "role": "Optical sorting OEM",
        "systems": "Machine Vision, Air knives, CNS / AISEE",
        "phone": "+1 (800) 555-0171",
        "email": "support@pellencst.example",
        "hours": "24/7 AOG desk",
        "region": "North America",
        "notes": "Serial + recipe + last fault dump required",
    },
    {
        "id": "AOG-02",
        "company": "Harris / Baler OEM",
        "role": "Horizontal baler manufacturer",
        "systems": "Hydraulic, Mechanical, Wire-tie interface",
        "phone": "+1 (800) 555-0144",
        "email": "fieldservice@baler-oem.example",
        "hours": "Mon–Sun 06:00–22:00 ET",
        "region": "US East",
        "notes": "Pressure traces and cycle logs help",
    },
    {
        "id": "AOG-03",
        "company": "SEW-Eurodrive / Drive house",
        "role": "Gearmotor and drive supplier",
        "systems": "Drive, Gearboxes, VFD packages",
        "phone": "+1 (800) 555-0190",
        "email": "aog-drives@drivehouse.example",
        "hours": "24/7 critical motors",
        "region": "US",
        "notes": "Nameplate kW / ratio / mounting code",
    },
    {
        "id": "AOG-04",
        "company": "Rockwell / PLC distributor",
        "role": "Automation and MCC support",
        "systems": "PLC, I/O, VFD, MCC",
        "phone": "+1 (800) 555-0133",
        "email": "controls-hotline@auto-dist.example",
        "hours": "24/7",
        "region": "US East",
        "notes": "Program backup + fault buffer screenshot",
    },
    {
        "id": "AOG-05",
        "company": "Hydraulic Power Solutions",
        "role": "HPU and cylinder specialist",
        "systems": "Hydraulic power units, valves, seals",
        "phone": "+1 (800) 555-0166",
        "email": "service@hps-mrf.example",
        "hours": "On-call evenings",
        "region": "Regional",
        "notes": "Oil sample if contamination suspected",
    },
    {
        "id": "AOG-06",
        "company": "Atlas / Compressed Air",
        "role": "Plant air OEM",
        "systems": "Compressors, dryers, receivers",
        "phone": "+1 (800) 555-0188",
        "email": "service@plantair.example",
        "hours": "24/7 compressor desk",
        "region": "US",
        "notes": "Critical for optical eject air",
    },
    {
        "id": "AOG-07",
        "company": "Conveyor Components Co.",
        "role": "Belts, idlers, pulleys",
        "systems": "Mechanical conveyors",
        "phone": "+1 (800) 555-0112",
        "email": "parts@conveyorco.example",
        "hours": "Mon–Sat 07:00–19:00 ET",
        "region": "US East",
        "notes": "Belt width, PIW, splice type",
    },
    {
        "id": "AOG-08",
        "company": "ECS / Magnet specialist",
        "role": "Eddy current and magnet OEM",
        "systems": "ECS rotor, overband magnets",
        "phone": "+1 (800) 555-0155",
        "email": "support@metal-sort.example",
        "hours": "Business + emergency",
        "region": "US",
        "notes": "Rotor serial and belt speed",
    },
    {
        "id": "AOG-09",
        "company": "Electrical wholesaler (critical spares)",
        "role": "Contactors, breakers, sensors",
        "systems": "Electrical, Instrumentation, Safety",
        "phone": "+1 (800) 555-0101",
        "email": "willcall@electro-spares.example",
        "hours": "Will-call 06:00–20:00 ET",
        "region": "Local metro",
        "notes": "Account # OMNI-MRF-01",
    },
    {
        "id": "AOG-10",
        "company": "OMNI Corporate Reliability Desk",
        "role": "Internal escalation",
        "systems": "All plant systems",
        "phone": "+1 (800) 555-0001",
        "email": "reliability.desk@omni.example",
        "hours": "24/7 internal",
        "region": "Corporate",
        "notes": "Use after OEM + site escalation",
    },
]


def main():
    chapters_json = json.dumps(build_chapters(), ensure_ascii=False, indent=2)
    replacements_json = json.dumps(REPLACEMENTS, ensure_ascii=False, indent=2)
    aog_json = json.dumps(AOG, ensure_ascii=False, indent=2)

    ts_list = []
    for code, title, fam, assets, focus, sev in TS_META:
        steps = CHECKLISTS[code]
        ts_list.append(
            {
                "id": code,
                "title": title,
                "systemFamily": fam,
                "criticalAssets": assets,
                "focus": focus,
                "severity": sev,
                "checklist": [
                    {"id": f"{code}-K{i+1}", "text": t, "done": False}
                    for i, t in enumerate(steps)
                ],
            }
        )
    ts_json = json.dumps(ts_list, ensure_ascii=False, indent=2)

    js = f"""/**
 * DOMINIUS — Line Maintenance (m05) seed data
 * English only · MRF chapters 01-30 · independent of inspection-data
 * Generated by _gen_line_mx_data.py
 */
(function () {{
  "use strict";

  const SCALES = [
    {{ id: "min", label: "Minutes", pxPerMin: 4 }},
    {{ id: "15m", label: "15 min", pxPerMin: 1.5 }},
    {{ id: "30m", label: "30 min", pxPerMin: 0.9 }},
    {{ id: "hour", label: "Hours", pxPerMin: 0.55 }},
    {{ id: "shift", label: "Shift", pxPerMin: 0.22 }},
    {{ id: "day", label: "Day", pxPerMin: 0.08 }},
    {{ id: "week", label: "Week", pxPerMin: 0.018 }},
    {{ id: "month", label: "Month", pxPerMin: 0.005 }},
  ];

  const TECHS = ["R. Diaz", "L. Chen", "P. Singh", "K. Walsh", "N. Ortega", "C. Reed", "M. Torres", "J. Alvarez"];
  const SUPERS = ["M. Torres", "J. Alvarez", "S. Kim", "A. Brooks"];

  /** Chapters 01-30 from Manual Tecnico Activos (process flow) */
  const CHAPTERS = {chapters_json};

  const TIMELINE_KEYS = ["transit", "daily", "weekly", "service", "replenishment", "visual", "ramp"];

  const SUBMODULE_META = {{
    "m05-s01": {{ key: "transit", title: "Transit Check", subtitle: "Assets in maintenance due to reported failures", icon: "ops", color: "#C62828", mode: "timeline" }},
    "m05-s02": {{ key: "daily", title: "Daily Check", subtitle: "Scheduled daily routine checks · live timeline", icon: "calendar", color: "#2E7D32", mode: "timeline" }},
    "m05-s03": {{ key: "weekly", title: "Weekly Check", subtitle: "Scheduled weekly maintenance · live timeline", icon: "calendar", color: "#1565C0", mode: "timeline" }},
    "m05-s04": {{ key: "service", title: "Service Check", subtitle: "OEM / hours-based service tasks · live timeline", icon: "preventive", color: "#6A1B9A", mode: "timeline" }},
    "m05-s05": {{ key: "replenishment", title: "Replenishment", subtitle: "Scheduled consumable and part replacements · live timeline", icon: "input", color: "#00838F", mode: "timeline" }},
    "m05-s06": {{ key: "visual", title: "Visual Inspections", subtitle: "Scheduled visual inspections · live timeline", icon: "qc", color: "#EF6C00", mode: "timeline" }},
    "m05-s07": {{ key: "ramp", title: "Ramp Defect Handling", subtitle: "Operational work-area inspections · live timeline", icon: "failures", color: "#AD1457", mode: "timeline" }},
    "m05-s08": {{ key: "troubleshooting", title: "Troubleshooting", subtitle: "Top 20 common failures with solution checklists", icon: "corrective", color: "#E65100", mode: "checklist" }},
    "m05-s09": {{ key: "replacement", title: "Component Replacement", subtitle: "Unplanned replacements due to breakage or damage", icon: "components", color: "#455A64", mode: "table" }},
    "m05-s10": {{ key: "aog", title: "AOG Support", subtitle: "OEM and supplier emergency contacts (line-down support)", icon: "bolt", color: "#B71C1C", mode: "contacts" }},
    "m05-s11": {{ key: "mel", title: "MEL / CDL Handling", subtitle: "Under construction", icon: "docs", color: "#78909C", mode: "construction" }},
    "m05-s12": {{ key: "deferred", title: "Deferred Items", subtitle: "Under construction", icon: "records", color: "#78909C", mode: "construction" }},
  }};

  function hash(s) {{
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }}

  function pick(arr, seed) {{
    return arr[hash(String(seed)) % arr.length];
  }}

  /** Medium-density task generation per timeline type (own row set per submodule) */
  function buildTimelineTasks(type, nowMs) {{
    const tasks = [];
    let n = 0;
    const H = 3600000;
    const D = 24 * H;
    const transitCh = [7, 8, 9, 13, 15, 16, 17, 21, 22, 28, 29, 30];

    CHAPTERS.forEach((ch) => {{
      const include = (hash(type + ch.id) % 10) < 7;
      if (!include && type !== "transit") return;
      if (type === "transit" && !transitCh.includes(ch.num) && hash(ch.id) % 3) return;
      if (type === "ramp" && ch.num > 25) return;

      ch.equipment.forEach((eq) => {{
        eq.systems.forEach((sys) => {{
          const count = 1 + (hash(type + sys.id) % 2);
          for (let k = 0; k < count; k++) {{
            n++;
            const seed = type + sys.id + k;
            let start, end, closed, manualStatus, name, interval;

            if (type === "transit") {{
              const mode = hash(seed) % 5;
              if (mode === 0) {{
                start = nowMs - (2 + (hash(seed) % 6)) * H;
                end = nowMs + (1 + (hash(seed + "e") % 5)) * H;
                closed = false;
                manualStatus = null;
              }} else if (mode === 1) {{
                start = nowMs - (10 + (hash(seed) % 12)) * H;
                end = nowMs - (2 + (hash(seed) % 4)) * H;
                closed = false;
                manualStatus = null;
              }} else if (mode === 2) {{
                start = nowMs - (20 + (hash(seed) % 10)) * H;
                end = nowMs - (14 + (hash(seed) % 4)) * H;
                closed = true;
                manualStatus = "completed";
              }} else if (mode === 3) {{
                start = nowMs + (2 + (hash(seed) % 8)) * H;
                end = start + (2 + (hash(seed + "d") % 4)) * H;
                closed = false;
                manualStatus = null;
              }} else {{
                start = nowMs - 3 * H;
                end = nowMs + 2 * H;
                closed = false;
                manualStatus = null;
              }}
              name = "Corrective · " + sys.type + " fault recovery";
              interval = "Unplanned";
            }} else if (type === "daily") {{
              const dayOff = (hash(seed) % 5) - 2;
              start = nowMs + dayOff * D - (hash(seed) % 6) * H;
              end = start + (1 + (hash(seed + "d") % 2)) * H;
              closed = end < nowMs && (hash(seed) % 5) !== 0;
              manualStatus = closed ? "completed" : null;
              name = "Daily check · " + sys.name;
              interval = "24 h / shift";
            }} else if (type === "weekly") {{
              const weekOff = (hash(seed) % 4) - 1;
              start = nowMs + weekOff * 7 * D + (hash(seed) % 48) * H;
              end = start + (2 + (hash(seed + "d") % 4)) * H;
              closed = end < nowMs && (hash(seed) % 4) !== 0;
              manualStatus = closed ? "completed" : null;
              name = "Weekly PM · " + eq.name;
              interval = "7 days";
            }} else if (type === "service") {{
              const off = (hash(seed) % 6) - 2;
              start = nowMs + off * 3 * D + (hash(seed) % 24) * H;
              end = start + (4 + (hash(seed + "d") % 8)) * H;
              closed = end < nowMs && (hash(seed) % 3) !== 0;
              manualStatus = closed ? "completed" : null;
              name = "Service interval · " + sys.type + " package";
              interval = ["168 h", "500 h", "720 h", "2160 h"][hash(seed) % 4];
            }} else if (type === "replenishment") {{
              const off = (hash(seed) % 5) - 1;
              start = nowMs + off * 2 * D + (hash(seed) % 12) * H;
              end = start + (1 + (hash(seed + "d") % 3)) * H;
              closed = end < nowMs && (hash(seed) % 4) !== 0;
              manualStatus = closed ? "completed" : null;
              const parts = ["Filters", "Lubricant", "Belts", "Seals", "Nozzles", "Wire", "Blades", "Liners"];
              name = "Replenish · " + parts[hash(seed) % parts.length];
              interval = "Scheduled consumable";
            }} else if (type === "visual") {{
              const off = (hash(seed) % 5) - 2;
              start = nowMs + off * D + (hash(seed) % 8) * H;
              end = start + 45 * 60000 + (hash(seed) % 90) * 60000;
              closed = end < nowMs && (hash(seed) % 5) !== 0;
              manualStatus = closed ? "completed" : null;
              name = "Visual inspection · " + sys.type;
              interval = "Visual only";
            }} else {{
              const off = (hash(seed) % 4) - 1;
              start = nowMs + off * D + (hash(seed) % 10) * H;
              end = start + (1 + (hash(seed + "d") % 2)) * H;
              closed = end < nowMs && (hash(seed) % 4) !== 0;
              manualStatus = closed ? "completed" : null;
              name = "Area inspection · " + ch.name + " work zone";
              interval = "Ops area patrol";
            }}

            if (type !== "transit" && hash(seed + "now") % 11 === 0) {{
              start = nowMs - 1.5 * H;
              end = nowMs + 1.5 * H;
              closed = false;
              manualStatus = null;
            }}

            tasks.push({{
              id: type.toUpperCase().slice(0, 3) + "-" + ch.code + "-" + (100 + n),
              type: type,
              chapterId: ch.id,
              equipmentId: eq.id,
              systemId: sys.id,
              code: ch.code + "-" + eq.tag,
              name: name,
              chapterName: ch.name,
              equipmentName: eq.name,
              equipmentTag: eq.tag,
              systemName: sys.name,
              systemType: sys.type,
              line: ch.line,
              interval: interval,
              plannedStart: start,
              plannedEnd: end,
              actualStart: start <= nowMs ? start : null,
              actualEnd: closed ? end : null,
              closed: !!closed,
              manualStatus: manualStatus,
              progress: 0,
              technician: pick(TECHS, seed),
              supervisor: pick(SUPERS, seed + "s"),
              wo: "WO-LM-" + ch.code + "-" + (200 + n),
              priority: ["Critical", "High", "Medium", "Low"][hash(seed) % 4],
              notes: name + " on " + eq.tag + " / " + sys.type,
              failureCode: type === "transit" ? "FC-" + (100 + (hash(seed) % 80)) : null,
            }});
          }}
        }});
      }});
    }});
    return tasks;
  }}

  function buildAllTimelines(nowMs) {{
    const out = {{}};
    TIMELINE_KEYS.forEach(function (k) {{
      out[k] = buildTimelineTasks(k, nowMs);
    }});
    return out;
  }}

  /** Chapters that have at least one task for a timeline type */
  function chaptersForType(type, tasks) {{
    const ids = {{}};
    (tasks || []).forEach(function (t) {{
      ids[t.chapterId] = true;
    }});
    return CHAPTERS.filter(function (c) {{
      return ids[c.id];
    }});
  }}

  const REPLACEMENTS = {replacements_json};

  const TROUBLESHOOTING = {ts_json};

  const AOG_CONTACTS = {aog_json};

  window.DOMINIUS_LINE_MX_DATA = {{
    CHAPTERS: CHAPTERS,
    SCALES: SCALES,
    TECHS: TECHS,
    SUPERS: SUPERS,
    TIMELINE_KEYS: TIMELINE_KEYS,
    SUBMODULE_META: SUBMODULE_META,
    REPLACEMENTS: REPLACEMENTS,
    TROUBLESHOOTING: TROUBLESHOOTING,
    AOG_CONTACTS: AOG_CONTACTS,
    buildTimelineTasks: buildTimelineTasks,
    buildAllTimelines: buildAllTimelines,
    chaptersForType: chaptersForType,
  }};
}})();
"""
    OUT.write_text(js, encoding="utf-8")
    print("Wrote", OUT, "bytes", OUT.stat().st_size)


if __name__ == "__main__":
    main()
