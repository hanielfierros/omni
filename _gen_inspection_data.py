# -*- coding: utf-8 -*-
import json, re, pathlib

extract = pathlib.Path(__file__).with_name("_insp_extract.json")
areas = json.loads(extract.read_text(encoding="utf-8"))

AREA_EN = {
    1: "Waste Receiving", 2: "Weighing", 3: "Unloading", 4: "Feeding", 5: "Hopper",
    6: "Metering", 7: "Conveyors", 8: "Bag Breaker", 9: "Trommel", 10: "OCC Screen",
    11: "Fiber Screen", 12: "Glass Breaker", 13: "Disc Screen", 14: "Ballistic Separator",
    15: "Magnetic Separation", 16: "Eddy Current", 17: "Optical Sorting Pellenc ST",
    18: "Manual Quality Control", 19: "Plastic Recovery", 20: "Metal Recovery",
    21: "Baling", 22: "Automatic Wire Tie", 23: "Bale Transport", 24: "Storage",
    25: "Shipping", 26: "Auxiliary Equipment", 27: "Automation", 28: "Electrical Systems",
    29: "Pneumatic Systems", 30: "Hydraulic Systems",
}
SYS_EN = {
    "Sistema Mecánico": "Mechanical System",
    "Sistema Motriz": "Drive System",
    "Sistema Hidráulico": "Hydraulic System",
    "Sistema Neumático": "Pneumatic System",
    "Sistema Eléctrico": "Electrical System",
    "Sistema Electrónico": "Electronic System",
    "Automatización": "Automation",
    "Instrumentación": "Instrumentation",
    "Visión Artificial": "Machine Vision",
    "Seguridad": "Safety",
    "Consumibles": "Consumables",
}
DEFAULT_LEAVES = {
    "Mechanical System": ["Structure / frame inspection", "Guards and covers", "Wear liners / scrapers", "Fasteners and anchors", "Shafts and couplings"],
    "Drive System": ["Electric motor condition", "Gearbox / reducer", "Coupling alignment", "VFD / soft starter", "Brake and encoder"],
    "Hydraulic System": ["HPU oil level and leaks", "Filters and breathers", "Cylinders and hoses", "Valves and gauges", "Pressure test points"],
    "Pneumatic System": ["FRL unit", "Air leaks", "Solenoid valves", "Actuators / cylinders", "Silencers and fittings"],
    "Electrical System": ["MCC feeder / breakers", "Contactors and overload", "Cable condition", "Terminal torque", "Local panel lamps"],
    "Electronic System": ["Power supplies 24VDC", "I/O modules", "Drivers / cards", "Connectors", "Cabinet temperature"],
    "Automation": ["PLC status LEDs", "HMI communication", "Network switch", "Remote I/O", "Program backup verify"],
    "Instrumentation": ["Photoelectric sensors", "Proximity sensors", "Pressure / level sensors", "Temperature sensors", "Encoder feedback"],
    "Machine Vision": ["Camera windows clean", "LED illumination", "NIR/RGB image quality", "Ejection valves response", "PC/GPU temperature"],
    "Safety": ["E-Stop function test", "Guard interlocks", "Beacons / alarms", "LOTO points labeled", "Extinguisher zone check"],
    "Consumables": ["Lubricant condition", "Filter elements", "Belt / chain wear", "Seals and packing", "Nozzles / hoses"],
}


def sys_en(name):
    m = re.sub(r"^\d+\.\s+", "", name)
    for k, v in SYS_EN.items():
        if k in m:
            return v
    return m


def eng_name(name):
    m = re.search(r"\(([^)]+)\)\s*$", name)
    if m and re.search(r"[A-Za-z]{3,}", m.group(1)):
        return m.group(1).strip()
    return name.split("(")[0].strip(" —-")


def crit_for_sys(sysname):
    s = sysname.lower()
    if any(x in s for x in ["safety", "vision", "hydraulic", "drive"]):
        return "red"
    if any(x in s for x in ["electric", "electronic", "pneumatic", "automation"]):
        return "yellow"
    return "green"


def schedule_for(sysname, leaf):
    s = (sysname + " " + leaf).lower()
    if any(x in s for x in ["safety", "e-stop", "loto", "interlock"]):
        return {"intervalHours": 168, "intervalCycles": None, "basis": "hours"}
    if any(x in s for x in ["bearing", "vibration", "camera", "valve", "seal", "optical", "nozzle"]):
        return {"intervalHours": 720, "intervalCycles": 5000, "basis": "both"}
    if any(x in s for x in ["belt", "disc", "filter", "blade", "chain"]):
        return {"intervalHours": 500, "intervalCycles": 3000, "basis": "both"}
    if any(x in s for x in ["motor", "gear", "pump", "plc", "hpu", "vfd"]):
        return {"intervalHours": 2160, "intervalCycles": 10000, "basis": "both"}
    if any(x in s for x in ["consum", "lubric", "grease", "oil"]):
        return {"intervalHours": 336, "intervalCycles": None, "basis": "hours"}
    return {"intervalHours": 720, "intervalCycles": None, "basis": "hours"}


def leaf_node(nid, code, name, sysname):
    sch = schedule_for(sysname, name)
    crit = crit_for_sys(sysname)
    nl = name.lower()
    if any(w in nl for w in ["e-stop", "rotor", "camera", "hpu", "baler", "ecs", "optical", "interlock", "safety"]):
        crit = "red"
    elif any(w in nl for w in ["motor", "bearing", "belt", "valve", "vfd", "plc"]) and crit == "green":
        crit = "yellow"
    return {
        "id": nid,
        "type": "check",
        "code": code,
        "name": name,
        "criticality": crit,
        "status": "pending",
        "intervalHours": sch["intervalHours"],
        "intervalCycles": sch["intervalCycles"],
        "basis": sch["basis"],
        "hoursSinceLast": int(sch["intervalHours"] * 0.62) if sch["intervalHours"] else None,
        "cyclesSinceLast": int(sch["intervalCycles"] * 0.58) if sch["intervalCycles"] else None,
        "lastInspected": None,
        "inspector": None,
        "notes": "",
        "observation": "",
        "manufacturer": "OEM / Site standard",
        "model": "—",
        "serial": "—",
        "children": [],
    }


tree = []
for a in areas:
    if a["num"] > 30:
        continue
    aid = f"A{a['num']:02d}"
    area = {
        "id": aid,
        "type": "area",
        "code": f"MRF-{a['num']:02d}",
        "name": AREA_EN.get(a["num"], a["name"]),
        "criticality": "yellow",
        "children": [],
    }
    for mi, m in enumerate(a["machines"]):
        mid = f"{aid}-M{mi+1:02d}"
        mcode = m["code"]
        mname = eng_name(m["name"])
        mc = "yellow"
        if any(x in mcode for x in ["BAL", "OS-", "ECS", "TRM", "HPU", "CMP", "MISP"]):
            mc = "red"
        machine = {
            "id": mid,
            "type": "equipment",
            "code": mcode,
            "name": mname,
            "criticality": mc,
            "children": [],
        }
        systems = m["systems"] or [
            {"name": f"{i}. {n}", "items": []}
            for i, n in enumerate(
                [
                    "Sistema Mecánico",
                    "Sistema Motriz",
                    "Sistema Hidráulico",
                    "Sistema Neumático",
                    "Sistema Eléctrico",
                    "Sistema Electrónico",
                    "Automatización",
                    "Instrumentación",
                    "Visión Artificial",
                    "Seguridad",
                    "Consumibles",
                ],
                1,
            )
        ]
        for si, s in enumerate(systems):
            sname = sys_en(s["name"])
            sid = f"{mid}-S{si+1:02d}"
            sc = crit_for_sys(sname)
            items = s.get("items") or []
            if not items:
                items = DEFAULT_LEAVES.get(
                    sname,
                    [
                        "General condition check",
                        "Mounting / fasteners",
                        "Leaks / contamination",
                        "Unusual noise / heat",
                        "Operational function test",
                    ],
                )
            sysnode = {
                "id": sid,
                "type": "system",
                "code": f"{mcode}-S{si+1:02d}",
                "name": sname,
                "criticality": sc,
                "children": [],
            }
            for li, leaf in enumerate(items):
                lname = eng_name(leaf) if isinstance(leaf, str) else str(leaf)
                lcode = f"{mcode}-C{si+1:02d}{li+1:02d}"
                sysnode["children"].append(leaf_node(f"{sid}-C{li+1:02d}", lcode, lname, sname))
            machine["children"].append(sysnode)
        area["children"].append(machine)
    tree.append(area)

payload = {
    "version": "1.0",
    "plant": "OMNI MRF — Single Stream",
    "module": "Inspection Scheduling",
    "source": "Manual_Tecnico_Activos_Componentes_MRF_Omni.docx",
    "timezone": "America/New_York",
    "statusLegend": {
        "pending": "Gray — Pending inspection",
        "ok": "Green — Inspected OK",
        "observe": "Yellow — Observation",
        "defect": "Red — Critical defect",
    },
    "criticalityLegend": {
        "green": "Standard priority",
        "yellow": "Moderate criticality — tight schedule",
        "red": "Critical path — highest inspection priority",
    },
    "dbSchema": {
        "tables": [
            "insp_tree_node",
            "insp_checklist_item",
            "insp_result",
            "insp_evidence",
            "insp_history",
            "insp_schedule",
            "insp_work_order_link",
        ],
        "note": "Tree nodes from asset breakdown; results autosaved; schedule by runtime hours and/or cycles",
    },
    "integrations": {
        "assets": "Node codes = asset tags from technical manual",
        "workOrders": "Defect/observe items can generate WO",
        "swot": "Recurring defects feed Weaknesses",
        "kpi": "Inspection compliance % feeds Maintenance KPI",
        "strategicObjectives": "PM compliance objectives track this module",
    },
    "tree": tree,
}

out = pathlib.Path(__file__).with_name("inspection-data.js")
js = (
    "/**\n * DOMINIUS — Inspection Scheduling seed data\n"
    " * Generated from Manual_Tecnico_Activos_Componentes_MRF_Omni.docx\n"
    " * Platform language: English\n */\n"
    "(function () {\n  \"use strict\";\n  window.DOMINIUS_INSPECTION_DATA = "
)
js += json.dumps(payload, ensure_ascii=False)
js += ";\n})();\n"
out.write_text(js, encoding="utf-8")


def count(nodes, t=None):
    n = 0
    for x in nodes:
        if t is None or x["type"] == t:
            n += 1
        n += count(x.get("children") or [], t)
    return n


print("areas", count(tree, "area"), "equip", count(tree, "equipment"), "sys", count(tree, "system"), "checks", count(tree, "check"))
print("bytes", out.stat().st_size)
