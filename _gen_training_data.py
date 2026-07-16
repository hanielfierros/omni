# -*- coding: utf-8 -*-
"""Generate training-data.js for DOMINIUS m15 Technical Training (rich theory)."""
import json
import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "training-data.js"

# Load theory module from same folder
spec = importlib.util.spec_from_file_location("tr_theory", ROOT / "_gen_training_theory.py")
thmod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(thmod)


def q_bank(topic, facts, n=50):
    base = []
    for i, f in enumerate(facts):
        base.append(f)
    templates = [
        ("Which statement is most accurate about {topic}?", "correct"),
        ("In industrial maintenance, what is the preferred practice regarding {topic}?", "correct"),
        ("A technician should primarily ensure that {topic} — select the best option:", "correct"),
        ("What is a common unsafe or incorrect practice related to {topic}?", "wrong0"),
        ("Which control best protects people and assets when working with {topic}?", "correct"),
        ("Select the practice that should be avoided for {topic}:", "wrong1"),
        ("For MRF maintenance, documentation for {topic} should support:", "correct"),
        ("When planning work involving {topic}, the first priority is:", "correct"),
        ("Which approach best supports reliability for systems related to {topic}?", "correct"),
        ("OEM and safety guidance for {topic} typically emphasizes:", "correct"),
    ]
    wrongs_pool = [
        "Skip isolation if the job will take less than five minutes",
        "Use any lubricant available to save time",
        "Bypass interlocks permanently to speed troubleshooting",
        "Rely only on verbal instructions without job cards",
        "Ignore temperature or pressure limits if production is urgent",
        "Leave guards off until the next shift finishes the job",
        "Store used oil in unlabeled open containers near walkways",
        "Energize MCC cubicles without verifying PPE category",
        "Clear conveyor jams while the belt is still coasting",
        "Delete incomplete work-order notes to close the job faster",
    ]
    out = []
    for i in range(n):
        f = facts[i % len(facts)]
        t = templates[i % len(templates)]
        if t[1] == "correct":
            correct = f["correct"]
            wrongs = f["wrongs"][:3]
            stem = f["stem"] if i % 3 == 0 else t[0].format(topic=topic)
            expl = f["explanation"]
        else:
            widx = 0 if t[1] == "wrong0" else 1
            correct = f["wrongs"][widx % len(f["wrongs"])]
            wrongs = [f["correct"]] + [x for j, x in enumerate(f["wrongs"]) if j != widx][:2]
            while len(wrongs) < 3:
                wrongs.append(wrongs_pool[(i + len(wrongs)) % len(wrongs_pool)])
            stem = t[0].format(topic=topic)
            expl = "Avoid unsafe shortcuts. Preferred practice: " + f["correct"] + " " + f["explanation"]
        opts = [correct] + wrongs[:3]
        while len(opts) < 4:
            opts.append(wrongs_pool[i % len(wrongs_pool)])
        out.append(
            {
                "id": f"R{i+1:03d}",
                "stem": stem,
                "options": opts[:4],
                "correctText": correct,
                "explanation": expl,
            }
        )
    return out


def exam_from_review(review, n=20):
    # take every k-th for variety
    step = max(1, len(review) // n)
    picked = [review[(i * step) % len(review)] for i in range(n)]
    return [
        {
            "id": f"E{i+1:03d}",
            "stem": r["stem"],
            "options": r["options"][:],
            "correctText": r["correctText"],
            "explanation": r["explanation"],
        }
        for i, r in enumerate(picked)
    ]


def facts_from_theory(title, theory_obj, bullets):
    facts = []
    wrongs_pool = [
        "Skip isolation if the job will take less than five minutes",
        "Use any lubricant available to save time",
        "Bypass interlocks permanently to speed troubleshooting",
        "Rely only on verbal instructions without job cards",
        "Ignore OEM limits when production is urgent",
        "Leave guards off after service",
        "Reset fault codes without recording them",
        "Use hands to find hydraulic pinhole leaks under pressure",
        "Ignore residual compressed air before optical service",
        "Mix unknown maintenance chemicals into process water",
    ]
    # concepts as Q material
    for s in theory_obj["sections"]:
        if s.get("kind") == "concepts":
            for j, c in enumerate(s.get("concepts") or []):
                facts.append(
                    {
                        "stem": f"What is the best definition of “{c['term']}” in maintenance practice?",
                        "correct": c["definition"][:220] + ("…" if len(c["definition"]) > 220 else ""),
                        "wrongs": [
                            wrongs_pool[j % len(wrongs_pool)],
                            wrongs_pool[(j + 3) % len(wrongs_pool)],
                            "A metric that is only used by accounting and never by technicians",
                        ],
                        "explanation": f"Definition of {c['term']}: {c['definition']}",
                    }
                )
    for i, b in enumerate(bullets):
        facts.append(
            {
                "stem": f"Regarding {title}: which option is correct?",
                "correct": b,
                "wrongs": [wrongs_pool[(i + k) % len(wrongs_pool)] for k in range(3)],
                "explanation": f"In industrial MRF maintenance related to {title}: {b}",
            }
        )
    while len(facts) < 12:
        facts.append(
            {
                "stem": f"Best practice foundation for {title}?",
                "correct": f"Follow written procedures, energy isolation, and OEM limits applicable to {title}.",
                "wrongs": wrongs_pool[:3],
                "explanation": "Procedures and energy control protect people and assets.",
            }
        )
    return facts


INITIAL_META = [
    {
        "id": "INI-REC",
        "title": "Introduction to Recycling Companies and Industrial Recycling Process",
        "bullets": [
            "MRF value depends on throughput, purity, and equipment availability",
            "Process stages from receiving to baling define maintenance criticality",
            "Optical and baling assets often sit on the critical path for revenue",
            "Contamination increases wear, jams, and unplanned maintenance load",
            "Maintenance indicators should be linked to lost production (tph)",
        ],
    },
    {
        "id": "INI-HSE",
        "title": "Industrial Hygiene and Safety",
        "bullets": [
            "Use hierarchy of controls before relying on PPE alone",
            "OSHA LOTO requires isolation, lock/tag, stored-energy control, and verification",
            "Dust, noise, and oil are common MRF maintenance exposures",
            "Never clear jams on coasting equipment without full isolation",
            "Written energy-status handoffs reduce multi-shift isolation errors",
        ],
    },
    {
        "id": "INI-MEQ",
        "title": "Machinery, Equipment, and Systems Used",
        "bullets": [
            "Map each asset to process stage and dominant failure modes",
            "Treat optical, baler, trommel, ECS, and MCC as high-criticality examples",
            "System types drive required crafts and spare parts strategies",
            "Safety systems must be restored after every invasive service",
            "Consumables need planned replenishment, not only breakdown buys",
        ],
    },
    {
        "id": "INI-ELEC",
        "title": "Electrical Systems",
        "bullets": [
            "Verify isolation and test-before-touch on electrical circuits",
            "Capture VFD/PLC fault codes before clearing alarms",
            "Loose power connections are a leading heat-related failure cause",
            "Keep arc-flash labels and one-lines current after panel work",
            "Only qualified persons perform energized electrical work under permit",
        ],
    },
    {
        "id": "INI-HYD",
        "title": "Hydraulic Systems",
        "bullets": [
            "Never use hands to find pinhole hydraulic leaks under pressure",
            "Dump accumulators and verify zero pressure before hose work",
            "Oil cleanliness (ISO 4406) and filtration extend component life",
            "Slow cycles may indicate internal leakage or incorrect pressure settings",
            "Record as-left pressures after valve or pump service",
        ],
    },
    {
        "id": "INI-MECH",
        "title": "Mechanical Systems",
        "bullets": [
            "Correct belt tracking and tension reduce splice and bearing failures",
            "Guards must be restored before return to service",
            "Lubrication must match OEM chart points and products",
            "Structural cracks on high-load frames need engineering escalation",
            "Use vibration/temperature trends to support predictive decisions",
        ],
    },
    {
        "id": "INI-PNEU",
        "title": "Pneumatic Systems",
        "bullets": [
            "Optical quality depends on stable dry air at eject banks",
            "Bleed residual pressure before working on eject manifolds",
            "Leaks waste energy and drop header pressure plant-wide",
            "Maintain dryers, drains, and filters as reliability assets",
            "Document pressure setpoints after adjustments",
        ],
    },
    {
        "id": "INI-DG",
        "title": "Dangerous Goods and Their Classes",
        "bullets": [
            "Lithium batteries and aerosols are common MRF fire risks",
            "Consult SDS before using or disposing of maintenance chemicals",
            "Segregate incompatible wastes; never mix unknown liquids",
            "Label used oil and hazardous waste per site procedure",
            "Report dangerous-goods finds through hazard reporting channels",
        ],
    },
    {
        "id": "INI-MRM",
        "title": "MRM (Maintenance Resource Management)",
        "bullets": [
            "Use closed-loop communication on critical isolation steps",
            "Challenge unsafe plans assertively and respectfully",
            "Brief multi-craft teams before complex jobs",
            "Document handoffs of incomplete energy isolation",
            "Report near misses without fear of unfair blame (just culture)",
        ],
    },
]

EQUIPMENT = [
    ("EQ-TIP", "Tip Floor / Receiving Equipment", "01 Receiving", "Tip floor structure, push walls, mobile equipment interface"),
    ("EQ-SCL", "Truck Scale Systems", "02 Weighing", "Load cells, indicators, legal-for-trade seals"),
    ("EQ-ULD", "Unload Dock Equipment", "03 Unloading", "Doors, restraints, docks, safety devices"),
    ("EQ-RCV", "Infeed Conveyor Systems", "04 Feeding", "Belts, drives, scrapers, zero-speed sensors"),
    ("EQ-HOP", "Buffer Hopper Systems", "05 Hopper", "Walls, level sensors, bridging, access doors"),
    ("EQ-MET", "Metering Conveyors", "06 Metering", "Speed control, skirts, load cells if equipped"),
    ("EQ-XFR", "Transfer Conveyor Network", "07 Conveyors", "Belts, idlers, take-ups, tracking, pull-cords"),
    ("EQ-BB", "Bag Breaker", "08 Bag Breaker", "Rotor, knives, anvil, bearings, guards"),
    ("EQ-TRM", "Trommel Screen", "09 Trommel", "Shell, trunnions, drive, screens, dust path"),
    ("EQ-OCC", "OCC Screen", "10 OCC Screen", "Discs/shafts, frames, bearings, drives"),
    ("EQ-FIB", "Fiber Screen", "11 Fiber Screen", "Screen media, shafts, cleaning systems"),
    ("EQ-GLS", "Glass Breaker", "12 Glass Breaker", "Housing, rotors, wear, dust/water issues"),
    ("EQ-DSC", "Disc Screen", "13 Disc Screen", "Disc shafts, bearings, frames, drives"),
    ("EQ-BALSEP", "Ballistic Separator", "14 Ballistic Separator", "Paddles, angles, drives, product splits"),
    ("EQ-MAG", "Overband Magnet", "15 Magnetic Separation", "Magnet coil, suspension, belt, power"),
    ("EQ-ECS", "Eddy Current Separator", "16 Eddy Current", "Rotor, belt, splitters, drive, VFD"),
    ("EQ-OS", "Optical Sorter (Pellenc ST)", "17 Optical Sorting", "Vision, air knives, eject valves, recipes"),
    ("EQ-QC", "Manual QC Stations", "18 Manual Quality Control", "Ergonomics, emergency stops, lighting"),
    ("EQ-PLS", "Plastic Recovery Line", "19 Plastic Recovery", "Conveyors, bunkers, quality loops"),
    ("EQ-METR", "Metal Recovery Line", "20 Metal Recovery", "Transfer, bunkers, magnet/ECS discharge"),
    ("EQ-BAL", "Horizontal Baler", "21 Baling", "Ram, doors, interlocks, structure"),
    ("EQ-WIRE", "Automatic Wire Tie", "22 Automatic Wire Tie", "Wire feed, twister, cutters, pneumatics"),
    ("EQ-BALCV", "Bale Conveyor / Transport", "23 Bale Transport", "Heavy belts, transfers, photoeyes"),
    ("EQ-YARD", "Bale Storage Yard Equipment", "24 Storage", "Racks, mobile equipment interfaces"),
    ("EQ-SHIP", "Shipping Dock Systems", "25 Shipping", "Doors, levelers, restraints"),
    ("EQ-DC", "Dust Collector Systems", "26 Auxiliary", "Fans, filters, hoppers, rotary valves"),
    ("EQ-PLC", "Plant PLC / SCADA", "27 Automation", "CPU, I/O, network, UPS, cabinets"),
    ("EQ-MCC", "Main MCC / Power Distribution", "28 Electrical", "Breakers, contactors, bus, labeling"),
    ("EQ-AIR", "Plant Air Compressor & Dryer", "29 Pneumatic", "Compressor, dryer, drains, receivers"),
    ("EQ-HPU", "Hydraulic Power Unit (Baler)", "30 Hydraulic", "Pump, valves, cooler, filtration, oil"),
]

SMS_META = [
    ("SMS-CULT", "Introduction to SMS Culture", [
        "SMS is proactive risk management, not only after accidents",
        "Report hazards early without fear of unfair punishment",
        "Leaders must close the loop on reported issues",
        "Procedures and training are safety controls",
        "Production pressure never overrides isolation requirements",
    ]),
    ("SMS-RISK", "Risk and Hazard Identification", [
        "Describe hazards specifically (energy, location, task)",
        "Score severity and likelihood consistently",
        "Prioritize critical residual risks for action",
        "Verify mitigations after implementation (assurance)",
        "Reassess risk after process or equipment changes",
    ]),
    ("SMS-REP", "Reporting Culture", [
        "Report near misses as seriously as injuries",
        "Use factual language; avoid blame narratives",
        "Escalate imminent danger immediately, not only via forms",
        "Expect feedback on what changed after your report",
        "Never retaliate against colleagues who report hazards",
    ]),
]

REG_META = [
    ("REG-NJ-HOURS", "New Jersey Work Hours and Wage-Hour Rules for Maintenance Operations", [
        "Track all hours worked including call-outs for maintenance emergencies",
        "Apply company overtime rules consistent with FLSA and NJ requirements",
        "Escalate chronic fatigue risk from excessive consecutive shifts",
        "Do not falsify time records to close work orders faster",
        "Coordinate planned heavy work to reduce unsafe overtime spikes",
    ]),
    ("REG-NJ-SAFE", "Industrial Safety Requirements Applicable to New Jersey Maintenance Work", [
        "Apply OSHA 1910 LOTO and machine guarding to plant equipment",
        "Maintain SDS and labels for oils, solvents, and cleaners",
        "Use arc-flash PPE categories per assessment for electrical work",
        "Private-sector NJ workplaces are generally under federal OSHA, not PESH",
        "Keep training and inspection records audit-ready",
    ]),
    ("REG-NJ-RECY", "Recycling and Environmental Rules Relevant to New Jersey MRF Maintenance", [
        "Keep dust and water pollution controls maintained per permit",
        "Store used oil in labeled closed containers",
        "Do not dispose of maintenance chemicals into process streams",
        "Report spills per site environmental emergency procedure",
        "Coordinate with EHS before modifying abatement equipment",
    ]),
]


def build_course(cid, title, submodule, level_note, theory_obj, bullets):
    facts = facts_from_theory(title, theory_obj, bullets)
    review = q_bank(title, facts, 50)
    exam = exam_from_review(review, 20)
    return {
        "id": cid,
        "title": title,
        "submodule": submodule,
        "levelNote": level_note,
        "theory": theory_obj,
        "reviewQuestions": review,
        "examQuestions": exam,
    }


def main():
    init_th = thmod.initial_theories()
    sms_th = thmod.sms_theories()
    reg_th = thmod.regulation_theories()
    courses = []

    for m in INITIAL_META:
        courses.append(
            build_course(
                m["id"],
                m["title"],
                "m15-s01",
                "Initial",
                init_th[m["id"]],
                m["bullets"],
            )
        )

    for m in INITIAL_META:
        base = init_th[m["id"]]
        rec_th = thmod.recurrent_theory(m["id"], base)
        courses.append(
            build_course(
                m["id"].replace("INI", "REC"),
                m["title"] + " (Recurrent)",
                "m15-s02",
                "Recurrent — condensed, higher complexity",
                rec_th,
                [
                    "Prioritize risk-based decisions when production pressure rises",
                    "Use data (fault codes, oil analysis, baselines) not memory alone",
                    "Re-validate competency after OEM bulletins or process changes",
                    m["bullets"][0],
                    "Never trade isolation quality for schedule recovery",
                ],
            )
        )

    for eid, title, chapter, focus in EQUIPMENT:
        eth = thmod.equipment_theory(title, chapter, focus)
        courses.append(
            build_course(
                eid,
                f"Equipment Course: {title}",
                "m15-s03",
                f"Equipment priority · Chapter {chapter}",
                eth,
                [
                    f"Isolate all energy sources before invasive work on {title}",
                    f"Restore guards and interlocks on {title} before release",
                    f"Follow OEM manuals and service bulletins for {title}",
                    f"Capture measurements and fault evidence for {title}",
                    f"Document as-found/as-left for critical work on {title}",
                ],
            )
        )

    for cid, title, bullets in SMS_META:
        courses.append(build_course(cid, title, "m15-s04", "SMS", sms_th[cid], bullets))

    for cid, title, bullets in REG_META:
        courses.append(
            build_course(cid, title, "m15-s05", "Regulations — New Jersey / US", reg_th[cid], bullets)
        )

    sub_meta = {
        "m15-s01": {
            "title": "Initial Training",
            "subtitle": "Foundation courses for maintenance personnel in industrial recycling",
            "icon": "training",
            "color": "#2E7D32",
        },
        "m15-s02": {
            "title": "Recurrent Training",
            "subtitle": "Condensed, higher-complexity refreshers of initial topics",
            "icon": "calendar",
            "color": "#1565C0",
        },
        "m15-s03": {
            "title": "Equipment & Component Courses",
            "subtitle": "Priority equipment from technical manual chapters 01–30",
            "icon": "engineering",
            "color": "#6A1B9A",
        },
        "m15-s04": {
            "title": "SMS Training",
            "subtitle": "Safety management culture, risk identification, and reporting",
            "icon": "sms",
            "color": "#C62828",
        },
        "m15-s05": {
            "title": "Regulations",
            "subtitle": "Work hours, industrial safety, and recycling rules — New Jersey / US context",
            "icon": "license",
            "color": "#EF6C00",
        },
    }

    payload = {
        "SUBMODULE_META": sub_meta,
        "COURSES": courses,
        "examPassPercent": 80,
        "reviewCount": 50,
        "examCount": 20,
    }
    js = (
        "/**\n * DOMINIUS — Technical Training (m15) data\n"
        " * Generated by _gen_training_data.py + _gen_training_theory.py\n"
        " * Rich theory with concepts/definitions · English only · Maintenance MRF\n */\n"
        "(function () {\n  'use strict';\n"
        "  window.DOMINIUS_TRAINING_DATA = "
        + json.dumps(payload, ensure_ascii=False)
        + ";\n})();\n"
    )
    OUT.write_text(js, encoding="utf-8")
    print("Wrote", OUT.name, "courses", len(courses), "MB", round(OUT.stat().st_size / 1e6, 2))
    # verify concepts present
    c0 = courses[0]
    kinds = [s.get("kind") for s in c0["theory"]["sections"]]
    print("sample", c0["id"], "section kinds", kinds, "n_sec", len(c0["theory"]["sections"]))


if __name__ == "__main__":
    main()
