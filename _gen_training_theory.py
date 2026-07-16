# -*- coding: utf-8 -*-
"""Rich theory content for DOMINIUS training courses (maintenance / MRF)."""

# Shared concept banks reused where relevant
C_LOTO = [
    ("Hazardous energy", "Any electrical, mechanical, hydraulic, pneumatic, chemical, thermal, or other energy that can cause injury if unexpectedly released during service (OSHA 29 CFR 1910.147 context)."),
    ("Lockout", "Placing a lock on an energy-isolating device per procedure so equipment cannot be operated until the lock is removed by the authorized employee."),
    ("Tagout", "Placing a warning tag on an energy-isolating device; used with or, in limited cases defined by the standard, instead of lockout when locking is not feasible."),
    ("Try-start (verification)", "After isolation and lock/tag, attempting to start or operate the equipment to prove residual energy is controlled before work begins."),
    ("Authorized employee", "A worker who locks out or tags out machines to perform service or maintenance under the energy-control program."),
]

C_MRF = [
    ("Material Recovery Facility (MRF)", "A plant that sorts mixed recyclables into commodity streams (fiber, plastics, metals, glass, etc.) for sale to secondary markets."),
    ("Single-stream recycling", "Collection method where multiple recyclable material types are mixed in one container and separated later at the MRF using screens, optics, magnets, and manual QC."),
    ("Throughput (tph)", "Plant processing rate in tons per hour; highly sensitive to unplanned downtime on critical path equipment."),
    ("Contamination", "Non-target material in a product stream (or non-recyclables in inbound feed) that reduces quality and increases equipment wear and maintenance load."),
    ("OEE (Overall Equipment Effectiveness)", "Composite measure of availability, performance, and quality often used to express how well assets support production."),
]

C_ELEC = [
    ("MCC (Motor Control Center)", "Assembly of motor starters, breakers, and control devices distributing power to plant motors."),
    ("VFD (Variable Frequency Drive)", "Electronic drive that controls motor speed/torque; common fault source requiring code capture before reset."),
    ("Arc flash", "Hazardous electrical event releasing intense heat and light; work practice and PPE rules are governed largely by NFPA 70E."),
    ("LOTO electrical isolation", "Opening and locking the correct disconnect/breaker and verifying zero energy before conductive work."),
    ("Test-before-touch", "Mandatory verification that a circuit is de-energized using an appropriately rated tester before contact."),
]

C_HYD = [
    ("Hydraulic power unit (HPU)", "Skid with reservoir, pump, valves, filtration, and cooler that supplies pressurized fluid to actuators (e.g., baler ram)."),
    ("Pressure relief valve", "Safety/control valve that limits system pressure to a set maximum."),
    ("Accumulator", "Device storing hydraulic energy under pressure; must be dumped/verified zero before breaking connections."),
    ("Contamination code (ISO 4406)", "Standard way to report particle contamination levels in hydraulic fluid."),
    ("Injection injury risk", "High-pressure pinhole leaks can inject fluid through skin; never use hands to locate leaks under pressure."),
]

C_MECH = [
    ("Power transmission", "Mechanical elements transferring energy: belts, chains, gearboxes, couplings, shafts, and bearings."),
    ("Belt tracking", "Alignment of a conveyor belt on pulleys; poor tracking causes edge damage, spillage, and bearing load."),
    ("MTBF / MTTR", "Mean Time Between Failures / Mean Time To Repair — core reliability metrics for maintainers."),
    ("Guard", "Physical barrier preventing contact with moving parts; must be restored after service."),
    ("Trunnion", "Support/roller arrangement carrying a rotating shell (e.g., trommel); high-consequence bearings and structure."),
]

C_PNEU = [
    ("Plant air", "Compressed air network serving actuators, optical ejectors, tools, and blow-offs."),
    ("Dew point", "Temperature at which moisture condenses in compressed air; wet air damages valves and optical nozzles."),
    ("Air knife / eject bank", "Pneumatic array used by optical sorters to divert selected fractions."),
    ("Receiver", "Pressure vessel storing compressed air to buffer demand spikes."),
    ("Bleed / residual pressure", "Trapped air after valve closure; must be vented before service."),
]

C_DG = [
    ("Dangerous goods (hazmat)", "Materials posing risk in transport or handling; classified under the UN system into hazard classes."),
    ("SDS (Safety Data Sheet)", "Document describing chemical hazards, controls, and emergency measures (HazCom)."),
    ("Class 9 — miscellaneous", "Includes many lithium batteries; common fire risk in recycling streams."),
    ("Segregation", "Keeping incompatible materials apart during storage and disposal."),
    ("Thermal runaway", "Uncontrolled battery heating reaction; requires evacuation and emergency response, not improvised handling."),
]

C_MRM = [
    ("Maintenance Resource Management (MRM)", "Teamwork and human-performance practices adapted from CRM for maintenance environments."),
    ("Situational awareness", "Accurate perception of task, hazards, and plant state under time pressure."),
    ("Closed-loop communication", "Read-back/confirm method ensuring critical instructions were heard correctly."),
    ("Stop-work authority", "Right and duty to pause work when conditions become unsafe."),
    ("Just culture", "Accountability model that encourages reporting honest mistakes while addressing reckless behavior."),
]

C_SMS = [
    ("Safety Management System (SMS)", "Structured approach to managing safety risk through policy, risk management, assurance, and promotion."),
    ("Hazard", "A condition or object with potential to cause harm."),
    ("Risk", "Combination of the severity of a potential outcome and the likelihood it will occur."),
    ("Near miss", "Event that could have caused harm but did not; a leading indicator for learning."),
    ("Safety assurance", "Processes that verify risk controls remain effective (audits, inspections, performance monitoring)."),
]

C_NJ = [
    ("FLSA", "U.S. Fair Labor Standards Act — federal baseline for minimum wage and overtime for covered nonexempt workers."),
    ("OSHA (private sector NJ)", "Federal OSHA enforces general-industry standards for private employers in New Jersey."),
    ("PESH (New Jersey)", "Public Employees Occupational Safety and Health — covers most public-sector workers in NJ, not typical private MRF employees."),
    ("NJDEP", "New Jersey Department of Environmental Protection — state environmental regulator relevant to permits, waste, and pollution controls."),
    ("HazCom", "OSHA Hazard Communication Standard requiring labels, SDS access, and chemical training."),
]


def concepts_section(items):
    return {
        "id": "S00",
        "title": "Concepts and definitions",
        "kind": "concepts",
        "concepts": [{"term": t, "definition": d} for t, d in items],
        "body": "",
    }


def sec(sid, title, *paragraphs):
    body = "\n\n".join(p.strip() for p in paragraphs if p and p.strip())
    return {"id": sid, "title": title, "kind": "text", "body": body, "concepts": []}


def theory(objective, concept_items, text_sections, bibliography):
    """text_sections: list of (title, para, para, ...)"""
    sections = [concepts_section(concept_items)]
    for i, block in enumerate(text_sections):
        title = block[0]
        paras = block[1:]
        sections.append(sec(f"S{i+1:02d}", title, *paras))
    return {"objective": objective, "sections": sections, "bibliography": bibliography}


APA = {
    "osha_loto": "Occupational Safety and Health Administration. (n.d.). *The control of hazardous energy (lockout/tagout)* (29 CFR 1910.147). U.S. Department of Labor. https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.147",
    "osha_loto_fs": "Occupational Safety and Health Administration. (n.d.). *Control of hazardous energy (lockout/tagout)*. https://www.osha.gov/control-hazardous-energy",
    "nfpa70e": "National Fire Protection Association. (2024). *NFPA 70E: Standard for electrical safety in the workplace*. NFPA.",
    "nfpa70": "National Fire Protection Association. (2023). *NFPA 70: National Electrical Code*. NFPA.",
    "iso55000": "International Organization for Standardization. (2014). *ISO 55000: Asset management — Overview, principles and terminology*. ISO.",
    "iso31000": "International Organization for Standardization. (2018). *ISO 31000: Risk management — Guidelines*. ISO.",
    "iso4406": "International Organization for Standardization. (2021). *ISO 4406: Hydraulic fluid power — Fluids — Method for coding the level of contamination by solid particles*. ISO.",
    "iso8573": "International Organization for Standardization. (2010). *ISO 8573-1: Compressed air — Contaminants and purity classes*. ISO.",
    "mobley": "Mobley, R. K. (2002). *An introduction to predictive maintenance* (2nd ed.). Butterworth-Heinemann.",
    "moubray": "Moubray, J. (1997). *Reliability-centered maintenance* (2nd ed.). Industrial Press.",
    "reason": "Reason, J. (1997). *Managing the risks of organizational accidents*. Ashgate.",
    "dekker": "Dekker, S. (2012). *Just culture: Balancing safety and accountability* (2nd ed.). Ashgate.",
    "icao": "International Civil Aviation Organization. (2018). *Safety management manual* (4th ed., Doc 9859). ICAO.",
    "epa_recycle": "U.S. Environmental Protection Agency. (n.d.). *Recycling basics and benefits*. https://www.epa.gov/recycle",
    "epa_oil": "U.S. Environmental Protection Agency. (n.d.). *Managing used oil: Advice for small businesses*. https://www.epa.gov/hw",
    "dol_flsa": "U.S. Department of Labor. (n.d.). *Wages and the Fair Labor Standards Act (FLSA)*. https://www.dol.gov/agencies/whd/flsa",
    "nj_labor": "New Jersey Department of Labor and Workforce Development. (n.d.). *Wage and hour / workplace standards*. https://www.nj.gov/labor/",
    "nj_pesh": "New Jersey Department of Labor and Workforce Development. (n.d.). *Public Employees Occupational Safety and Health (PESH / OPEOSH)*. https://www.nj.gov/labor/safetyandhealth/programs-services/peosh/",
    "njdep": "New Jersey Department of Environmental Protection. (n.d.). *Official website*. https://dep.nj.gov/",
    "niosh_hoc": "National Institute for Occupational Safety and Health. (n.d.). *Hierarchy of controls*. Centers for Disease Control and Prevention. https://www.cdc.gov/niosh/topics/hierarchy/",
    "phmsa": "Pipeline and Hazardous Materials Safety Administration. (n.d.). *Hazardous materials regulations*. U.S. Department of Transportation.",
    "un_dg": "United Nations. (n.d.). *Recommendations on the transport of dangerous goods — Model regulations*. United Nations.",
    "cagi": "Compressed Air and Gas Institute. (n.d.). *Compressed air best practices* [Industry guidance].",
    "doe_air": "U.S. Department of Energy. (n.d.). *Improving compressed air system performance: A sourcebook for industry*.",
    "esposito": "Esposito, A. (2009). *Fluid power with applications* (7th ed.). Pearson.",
    "faa_mrm": "Federal Aviation Administration. (n.d.). *Maintenance resource management (MRM)* [Advisory material overview].",
    "osha_ppe": "Occupational Safety and Health Administration. (n.d.). *Personal protective equipment*. https://www.osha.gov/personal-protective-equipment",
    "osha_hazcom": "Occupational Safety and Health Administration. (n.d.). *Hazard communication*. https://www.osha.gov/hazcom",
    "spc_mrf": "Sustainable Packaging Coalition. (n.d.). *How materials recovery facilities (MRFs) work* [Industry primer].",
}


def initial_theories():
    return {
        "INI-REC": theory(
            "Describe how industrial single-stream MRFs create commodity value, how the process flow is organized, and how maintenance protects throughput, purity, and safe operability.",
            C_MRF,
            [
                (
                    "What a modern recycling company optimizes",
                    "Industrial recycling companies—especially operators of clean single-stream material recovery facilities—compete on three linked outcomes: tons processed, product quality (purity), and cost per recovered ton. A materials recovery facility (MRF) uses automated and manual processes to separate mixed recyclables into marketable commodities such as OCC, mixed paper, PET, HDPE, ferrous, aluminum, and glass fractions.",
                    "Unlike a simple transfer station, a MRF is a continuous process plant. Availability of conveyors, screens, optical sorters, magnets, eddy-current separators, and balers directly determines revenue. Industry primers note that equipment selection and upkeep strongly influence recovery rates; single upgrades or sustained maintenance discipline can materially change performance.",
                    "Contamination and non-recyclable inbound material increase wear, jams, and unplanned maintenance. Therefore maintenance is not a back-office cost center: it is a production function that protects OEE and product specification.",
                ),
                (
                    "Industrial process flow (maintenance view)",
                    "A representative single-stream flow is: inbound trucks → weighing → unloading on the tip floor → feeding/metering → bag opening → size and shape separation (trommel, OCC/fiber/disc screens, ballistic separators) → metal recovery (overband magnet, eddy current) → optical sorting (e.g., Pellenc ST platforms) → manual quality control → product bunkers → baling and wire-tie → storage and shipping.",
                    "Each stage creates distinct failure modes. Tip-floor and infeed zones see impact and contamination. Screens suffer wrapping, blinding, and bearing wear. Optical lines depend on clean optics, stable compressed air, and correct recipes. Balers couple mechanical structure with high-pressure hydraulics. Utilities (MCC, PLC/SCADA, plant air, dust collection) are shared bottlenecks: one header or feeder fault can idle multiple machines.",
                    "Maintenance planning should map critical path assets (often primary conveyors, optical banks, baler/HPU, main MCC) and align PM windows with production schedules and spare readiness.",
                ),
                (
                    "How maintenance creates operational value",
                    "Line maintenance restores flow after jams and defects using LOTO-compliant methods. Preventive work (lubrication, cleaning, adjustments) reduces random failure. Base/heavy packages restore life on high-wear assemblies. Corrective work often follows OEM service bulletins. SMS and QA systems ensure isolation quality, dual inspection where required, and learning from near misses.",
                    "Key indicators for maintainers include MTBF, MTTR, PM compliance, overdue critical work orders, spare stock-outs, and safety metrics (LOTO findings, hazard reports). Linking those indicators to process losses (lost tph) makes prioritization objective.",
                ),
            ],
            [APA["epa_recycle"], APA["spc_mrf"], APA["iso55000"], APA["mobley"], APA["moubray"]],
        ),
        "INI-HSE": theory(
            "Apply hierarchy of controls, LOTO principles, industrial hygiene awareness, and safe Ops–maintenance interfaces during MRF service work.",
            C_LOTO + [
                ("Hierarchy of controls", "Preferred order of risk reduction: elimination, substitution, engineering controls, administrative controls, then PPE (NIOSH)."),
                ("PPE", "Personal protective equipment selected for the residual hazard after higher controls are applied (gloves, eye/face, hearing, respiratory, arc-rated clothing as required)."),
            ],
            [
                (
                    "Hierarchy of controls in plant maintenance",
                    "NIOSH promotes controlling hazards at the source. In an MRF, engineering controls include fixed guards, interlocks, dust collection, and machine design. Administrative controls include job procedures, permits, training, and exclusion zones. PPE is essential but never a substitute for isolation and guarding.",
                    "When clearing jams, replacing belts, or opening hydraulic lines, ask: can energy be eliminated first? If not, can engineering barriers remain effective? Only then define PPE and administrative steps on the job card.",
                ),
                (
                    "LOTO as a non-negotiable control",
                    "OSHA’s Control of Hazardous Energy standard (29 CFR 1910.147) requires an energy-control program with procedures, training, and periodic inspections so equipment is isolated and rendered inoperative before service that could expose workers to unexpected start-up or energy release.",
                    "Core sequence (site-specific procedures govern detail): prepare and notify; shut down; isolate energy sources; apply lockout/tagout devices; release or restrain stored energy (including hydraulics, pneumatics, gravity, capacitors); verify isolation with try-start or equivalent; perform work; remove devices only under procedure; restore and test.",
                    "LOTO applies not only to major rebuilds but also to jam clearing and tasks that remove/bypass guards. Multi-craft jobs require coordination so one person’s unlock does not endanger another.",
                ),
                (
                    "Industrial hygiene exposures common in MRFs",
                    "Dust and fines under trommels and screens, glass particles, noise near balers and ECS units, hydraulic oil and mist, and heat near motors/VFDs are frequent. Controls include local exhaust/dust collection maintenance, wet methods or HEPA vacuuming (not dry sweeping of fines), hearing conservation, and correct respirator selection when assessments require it.",
                    "Chemical hygiene requires SDS access, labeling, and secondary containment for oils and solvents used in maintenance—aligned with OSHA Hazard Communication expectations.",
                ),
                (
                    "People–machine–traffic interface",
                    "Maintenance often occurs near forklifts and bale traffic. Establish staging zones, high-visibility PPE in yards, radio coordination, and temporary barriers. Incomplete handoffs of isolation status between shifts are a recurring root cause of serious events—written energy-status communication is a safety control.",
                ),
            ],
            [APA["osha_loto"], APA["osha_loto_fs"], APA["niosh_hoc"], APA["osha_ppe"], APA["osha_hazcom"]],
        ),
        "INI-MEQ": theory(
            "Identify major MRF equipment families and the system types that drive skills, spares, and inspection strategies.",
            C_MRF
            + [
                ("Critical asset", "Equipment whose failure stops the plant, creates major safety risk, or destroys product quality at scale."),
                ("System (maintenance view)", "A functional group within a machine—mechanical, drive, hydraulic, pneumatic, electrical, automation, vision, safety, consumables."),
            ],
            [
                (
                    "Equipment families along the line",
                    "Infeed and conveying move material; bag openers free content; trommels and screens separate by size/shape; magnets and ECS recover metals; optical sorters classify plastics/fiber using sensors and air ejectors; QC stations polish quality; balers densify products; utilities power and condition the plant.",
                    "From a maintenance perspective, group assets by dominant technology: bulk mechanical wear (screens, conveyors), electromechanical drives, high-pressure hydraulics (balers), compressed-air dependent optics, and power/controls (MCC/PLC).",
                ),
                (
                    "System model used in DOMINIUS asset thinking",
                    "The plant technical hierarchy treats machines as composed of systems and components. Eleven practical system lenses include mechanical structure, drive, hydraulic, pneumatic, electrical, electronic, automation, instrumentation, machine vision, safety, and consumables. Not every machine has every system, but the lens prevents missed critical parts during PM and troubleshooting.",
                    "Example: an optical sorter is incomplete if you service only the belt while ignoring air quality, camera contamination, recipe/I/O health, and eject solenoids.",
                ),
                (
                    "Criticality and skill boundaries",
                    "Criticality ranking focuses resources on assets that halt tph or create severe hazard (optical banks, baler/HPU, primary transfer, main MCC, trommel). Skill boundaries still apply: arc-flash electrical work and complex controls changes require qualified persons even when mechanical techs own the asset day-to-day.",
                ),
            ],
            [APA["iso55000"], APA["mobley"], APA["moubray"], APA["spc_mrf"]],
        ),
        "INI-ELEC": theory(
            "Recognize electrical distribution and control elements in MRF assets and apply foundational electrical safety and maintenance practices.",
            C_ELEC,
            [
                (
                    "Plant electrical architecture",
                    "Power typically flows from utility service through distribution and motor control centers to VFDs or starters and then to motors. Control power (often 24 VDC) feeds PLC inputs/outputs, sensors, and interlocks. Understanding the hierarchy prevents isolating the wrong device and leaving residual sources live.",
                    "Documentation that must stay controlled includes one-line diagrams, arc-flash labels, and panel schedules. After major electrical work, labels and drawings should be verified as current.",
                ),
                (
                    "Common maintenance-relevant faults",
                    "Loose power connections create heat and can escalate to failures—IR thermography after load return is a high-value assurance practice. Contactors wear; VFDs trip on overcurrent, ground faults, or DC bus issues; photoeyes and proximity sensors fail from contamination or misalignment; cables abrade in high-wear galleries.",
                    "Best diagnostic habit: capture the exact fault code and operating context before clearing alarms. “Reset and hope” erases evidence needed for root cause.",
                ),
                (
                    "Electrical safety practices",
                    "NFPA 70E provides widely used practices for electrical safety in the workplace, including approach boundaries and PPE categories based on incident energy assessments. OSHA LOTO still governs isolation for service. Energized work is exceptional and permit-driven.",
                    "Only qualified electrical workers open certain tasks. Mechanical maintainers still must understand when to stop and escalate, and how to verify equipment is safe to approach after electrical isolation by others.",
                ),
            ],
            [APA["nfpa70e"], APA["nfpa70"], APA["osha_loto"], APA["mobley"]],
        ),
        "INI-HYD": theory(
            "Explain hydraulic power fundamentals for balers and presses, including hazards, health indicators, and safe service practices.",
            C_HYD,
            [
                (
                    "How hydraulic systems do work",
                    "A hydraulic power unit converts prime-mover energy into fluid power. Pumps supply flow; valves direct and limit pressure; actuators (cylinders) produce force and motion. Filters and coolers protect fluid quality and temperature. Accumulators store energy and can remain hazardous after pump stop.",
                    "On horizontal balers, hydraulics drive the main ram and related motions. Cycle time, pressure stability, and leakage directly affect production and safety interlocks on doors and shear areas.",
                ),
                (
                    "Failure and health indicators",
                    "Watch oil level and temperature, filter differential indicators, unusual pump noise (cavitation or aeration), slow or weak cylinder response, external leaks, and oil analysis trends (particle counts per ISO 4406, water, viscosity).",
                    "Internal leakage past worn valves or seals may not pool on the floor but still destroys performance—compare pressures and cycle times to baseline.",
                ),
                (
                    "Safe hydraulic maintenance",
                    "Depressurize and verify zero energy, including accumulators, before cracking fittings. Never use hands to find pinhole leaks under pressure. Use correct fluid grade, clean fill practices, and hose inspection/replacement criteria (abrasion, date codes, routing).",
                    "After service, set/record relief and operating pressures, check for leaks at low then normal pressure, and restore machine safety devices before production release.",
                ),
            ],
            [APA["esposito"], APA["iso4406"], APA["osha_loto"], APA["mobley"]],
        ),
        "INI-MECH": theory(
            "Identify mechanical power-transmission elements and apply inspection and care practices that protect reliability of conveyors, screens, and rotating machines.",
            C_MECH,
            [
                (
                    "Mechanical building blocks",
                    "Belts and pulleys, chains and sprockets, gearboxes, couplings, bearings, shafts, frames, liners, knives, and disc/rotor assemblies transform motor power into process motion. Structural integrity of frames and supports is as important as rotating parts: cracks and loose anchors change alignment and accelerate wear.",
                ),
                (
                    "Dominant failure mechanisms",
                    "Misalignment and improper tension overload bearings and splices. Contamination (dust, fines, moisture) destroys lubricants. Lubrication starvation or wrong product creates heat. Impact from tramp metal damages discs and knives. Fatigue accumulates on cyclically loaded welds and shafts.",
                    "Predictive tools (vibration, temperature, oil analysis, visual wear measurement) complement time-based PM. The goal is intervention before functional failure, especially on critical path machines.",
                ),
                (
                    "Inspection and return-to-service discipline",
                    "During service: inspect for heat discoloration, play, leaks, cracked welds, missing fasteners, and guard condition. After service: restore guards and interlocks, verify tracking/tension, remove tools/rags, and document as-found/as-left measurements on critical jobs.",
                ),
            ],
            [APA["mobley"], APA["moubray"], APA["iso55000"]],
        ),
        "INI-PNEU": theory(
            "Describe compressed-air generation, conditioning, and end use in MRFs—especially optical ejectors—and safe isolation practices.",
            C_PNEU,
            [
                (
                    "From compressor to end use",
                    "Compressors feed dryers, filters, and receivers, then plant headers supply drops to machines. ISO 8573 purity classes describe particulate, water, and oil contamination levels. Wet or dirty air causes sticky valves, corrosion, and unstable optical eject performance.",
                    "Optical sorters are air-intensive: air knives and eject banks need stable pressure and dry air. A dryer fault or large leak can degrade product purity plant-wide even if motors still run.",
                ),
                (
                    "Maintenance focus areas",
                    "Compressor service intervals, condensate drains, filter elements, leak surveys, pressure setpoint control, and dew-point alarms. Leaks are both energy waste and reliability risk because they drop header pressure under peak optical demand.",
                ),
                (
                    "Isolation and residual energy",
                    "Closing a valve is not enough if residual pressure remains in manifolds. Lock isolation valves, bleed to zero, and verify gauges before nozzle or cylinder work. Unexpected eject pulses during “service” are a known near-miss pattern when residual air is ignored.",
                ),
            ],
            [APA["iso8573"], APA["doe_air"], APA["cagi"], APA["osha_loto"]],
        ),
        "INI-DG": theory(
            "Recognize dangerous-goods concepts relevant to recycling operations and maintenance chemical handling, emphasizing batteries, aerosols, and waste controls.",
            C_DG,
            [
                (
                    "Why dangerous goods matter in MRFs",
                    "Inbound single-stream material can contain lithium batteries, aerosols, propane cylinders, and unknown chemicals. These items create fire, explosion, toxic, and environmental risks. Separately, maintenance uses oils, solvents, and cleaners that are hazardous if mismanaged.",
                    "UN Model Regulations organize dangerous goods into classes (e.g., gases, flammable liquids, oxidizers, toxics, corrosives, Class 9 miscellaneous). Lithium batteries are frequently treated under Class 9 frameworks in transport contexts; site emergency plans must address thermal events.",
                ),
                (
                    "Workplace chemical controls for maintainers",
                    "OSHA Hazard Communication requires labels, SDS access, and training. Use designated storage, segregation of incompatibles, spill kits, and labeled waste containers. Never dispose of shop chemicals into process streams or storm drains.",
                ),
                (
                    "Response mindset",
                    "If an unstable battery or pressurized unknown is found: isolate area as trained, do not improvise crushing or charging, notify supervision/EHS, and file a hazard report so systemic controls improve (supplier bans, tip-floor detection, staff alerts).",
                ),
            ],
            [APA["un_dg"], APA["phmsa"], APA["osha_hazcom"], APA["epa_oil"]],
        ),
        "INI-MRM": theory(
            "Apply Maintenance Resource Management behaviors—communication, assertiveness, workload management, and learning culture—to reduce human-factor failures in maintenance.",
            C_MRM + C_SMS[:2],
            [
                (
                    "From CRM to MRM",
                    "Crew Resource Management originated in aviation to address teamwork failures. Maintenance Resource Management adapts those ideas to shops and plants: briefings, workload management, assertiveness across hierarchy, and shared situational awareness during complex or emergency work.",
                    "MRM does not replace technical skill; it multiplies technical skill by reducing communication and decision errors when production pressure is high.",
                ),
                (
                    "High-risk human performance situations",
                    "Fatigue after extended overtime, interruptions during LOTO, complacency on familiar routes, incomplete shift handoffs, and multi-craft confusion about who holds isolation. These appear repeatedly in industrial investigations and near-miss data.",
                ),
                (
                    "Practical MRM tools",
                    "Pre-job brief (hazards, energy, roles, stop criteria); sterile communication during isolation and critical torque/sequence steps; read-back of critical instructions; structured handoff notes for open energy states; post-job debrief on what almost went wrong.",
                    "Leaders enable MRM by modeling stop-work, resourcing adequate staffing, and practicing just culture so people report weak signals.",
                ),
            ],
            [APA["faa_mrm"], APA["icao"], APA["reason"], APA["dekker"]],
        ),
    }


def recurrent_theory(key, base):
    """Higher complexity condensed theory from initial."""
    obj = "Reinforce at advanced level: " + base["objective"]
    # Keep concepts, compress text sections, add advanced section
    concepts = None
    for s in base["sections"]:
        if s.get("kind") == "concepts":
            concepts = s["concepts"]
            break
    concept_items = [(c["term"], c["definition"]) for c in (concepts or [])]
    advanced = (
        "Advanced recurrent focus",
        "Recurrent training assumes foundational knowledge. Emphasize decision-making under time pressure, use of quantitative indicators (MTBF, MTTR, fault-code trends, oil ISO codes, pressure baselines), and verification that controls still work after change.",
        "When production demands shortcuts, re-state non-negotiables: energy isolation, guard restoration, qualified electrical boundaries, and documentation of as-left safety state. Link each near miss to a systemic fix (procedure, design, staffing), not only re-instruction.",
        "Competency after OEM service bulletins or process changes must be re-validated; experience alone is not evidence of current qualification.",
    )
    text_secs = []
    for s in base["sections"]:
        if s.get("kind") == "concepts":
            continue
        # compress body
        paras = [p.strip() for p in s["body"].split("\n\n") if p.strip()]
        short = paras[:2]
        if short:
            text_secs.append((s["title"] + " (recurrent summary)", *short))
    text_secs.append(advanced)
    return theory(obj, concept_items[:8] or C_MRF, text_secs[:5], base["bibliography"][:5])


def equipment_theory(title, chapter, focus):
    concepts = [
        (title.split("(")[0].strip()[:40], f"Priority process equipment in chapter {chapter} of the plant technical asset hierarchy."),
        ("Critical components focus", focus + "."),
        ("As-found / as-left", "Documented condition before and after maintenance; essential for heavy or safety-critical work."),
        ("Service bulletin (SB)", "OEM field instruction that may mandate inspection, modification, or revised maintenance practice."),
        ("Return to service", "Verification that safety devices, function, and cleanliness allow safe production restart."),
    ]
    return theory(
        f"Identify critical components, hazards, isolation needs, and maintenance priorities for {title} ({chapter}) in industrial recycling operations.",
        concepts,
        [
            (
                "Process role and why it is priority",
                f"{title} supports process stage {chapter} in the MRF flow. Failures here typically create either a direct throughput bottleneck or a quality/safety risk that forces rate reduction. Priority ranking for training follows consequence: lost tph, fire/energy hazards, and secondary damage to downstream equipment.",
                f"Key component focus areas for this asset class include: {focus}. Technicians should be able to locate these elements on the machine, name common failure symptoms, and know which craft qualifications are required.",
            ),
            (
                "Dominant systems and inspection points",
                f"Depending on the machine, expect mechanical structure and wear parts, drive trains, sensors/instrumentation, and possibly hydraulics, pneumatics, or machine vision. Build inspections around accessible wear points, abnormal heat/noise/vibration, leaks, and the integrity of guards and interlocks specific to {title}.",
                "Use controlled OEM manuals and applicable service bulletins as the technical authority. Plant generic PM routes never override OEM torque, clearance, or fluid specifications without engineering approval.",
            ),
            (
                "Safe maintenance method",
                f"Before invasive work on {title}: establish LOTO for all energy types present (electrical, mechanical coast-down, hydraulic, pneumatic, gravity). Verify zero energy. During work, control contamination and tool accountability. After work, restore guards/interlocks, remove temporary supports, perform functional tests, and complete work-order evidence (measurements, parts serials, signatures).",
                "If the task touches safety circuits, dual verification or QA hold points may be required by plant quality procedures before AUTO mode is restored.",
            ),
            (
                "Reliability and learning loop",
                f"Capture repeat failures on {title} into reliability analysis (pareto of causes, MTBF). Feed chronic issues into preventive redesign, spare strategy, or operator care tasks. Near misses during service belong in SMS hazard reporting, not only in verbal shift chat.",
            ),
        ],
        [APA["mobley"], APA["moubray"], APA["osha_loto"], APA["iso55000"], f"Original equipment manufacturer. (n.d.). *Operation and maintenance manual: {title}*."],
    )


def sms_theories():
    return {
        "SMS-CULT": theory(
            "Explain SMS structure and just-culture behaviors expected of maintenance personnel in industrial operations.",
            C_SMS,
            [
                (
                    "SMS as a management system",
                    "A Safety Management System is a structured way to manage safety risk—not a binder of posters. Widely used frameworks (including ICAO SMS concepts adapted across industries) organize activity into policy/objectives, safety risk management, safety assurance, and safety promotion.",
                    "For maintenance teams, SMS shows up as risk registers for operational hazards, hazard/near-miss reporting, investigation recommendations, assurance checks (LOTO audits, guard inspections), and training matrices that prove competency.",
                ),
                (
                    "Just culture and reporting",
                    "A just culture distinguishes human error, at-risk behavior, and reckless conduct. Honest reporting of errors and hazards must be protected; otherwise the organization flies blind. At the same time, willful bypass of critical controls (for example permanent interlock defeat) requires firm response.",
                    "Leaders close the loop: acknowledge reports, assign actions, and tell the workforce what changed. Without feedback, reporting collapses.",
                ),
            ],
            [APA["icao"], APA["reason"], APA["dekker"], APA["osha_loto_fs"]],
        ),
        "SMS-RISK": theory(
            "Identify hazards, assess risk, and select mitigations using hierarchy-of-controls thinking for maintenance scenarios.",
            C_SMS
            + [
                ("Risk assessment", "Structured judgment of severity and likelihood, often with a matrix, to prioritize actions."),
                ("Residual risk", "Risk remaining after controls are applied; must be acceptable or further mitigated."),
            ],
            [
                (
                    "Hazard identification techniques",
                    "Sources include job hazard analysis, workplace inspections, MOC (management of change) reviews, incident/near-miss data, and OEM service bulletins. In MRFs, look systematically for energy, entanglement, struck-by (yard), dust, noise, and chemical hazards around each task.",
                ),
                (
                    "From hazard to controlled risk",
                    "Describe the hazard specifically, estimate consequence severity and likelihood, then choose controls. Prefer elimination/engineering controls over pure administrative reliance. Assign owners and due dates; verify effectiveness after implementation (assurance).",
                    "Example: residual pressure in optical air manifolds is a hazard; mitigation includes lockable isolation, bleed points, gauge verification, and procedure training—then audit that technicians actually bleed to zero.",
                ),
            ],
            [APA["iso31000"], APA["icao"], APA["niosh_hoc"], APA["osha_loto"]],
        ),
        "SMS-REP": theory(
            "Practice factual, timely hazard and near-miss reporting that enables organizational learning and risk reduction.",
            C_SMS
            + [
                ("Leading indicator", "A proactive metric (e.g., hazard reports closed on time) that predicts safety performance better than injury counts alone."),
                ("Retaliation ban", "Punishing good-faith safety reporting destroys SMS effectiveness and may violate whistleblower protections."),
            ],
            [
                (
                    "What good reports contain",
                    "Who/what/when/where; description of condition; potential consequence; immediate actions taken; photos if safe. Avoid blame narratives; stick to observable facts. Imminent danger is escalated immediately by radio/voice, not delayed until a form is typed.",
                ),
                (
                    "Barriers and leadership duties",
                    "Common barriers: time pressure, fear, “not my job,” and lack of feedback. Supervisors must make time for reporting, thank reporters, and show corrective actions. Maintenance and operations share one reporting culture—yard and line hazards affect both.",
                ),
            ],
            [APA["icao"], APA["dekker"], APA["reason"], "Occupational Safety and Health Administration. (n.d.). *Whistleblower protection programs*. https://www.osha.gov/whistleblower"],
        ),
    }


def regulation_theories():
    return {
        "REG-NJ-HOURS": theory(
            "Identify federal FLSA baselines and New Jersey labor-context implications for maintenance staffing, overtime, and fatigue risk.",
            C_NJ[:3] + [
                ("Overtime (general FLSA idea)", "For many nonexempt employees, hours over 40 in a workweek are paid at not less than one and one-half times the regular rate—confirm coverage and company policy with HR."),
                ("Fatigue risk", "Extended or irregular hours increase human-error probability on LOTO and complex diagnostics."),
            ],
            [
                (
                    "Federal wage-hour baseline",
                    "The U.S. Fair Labor Standards Act (FLSA) sets federal minimum wage and overtime rules for covered nonexempt employees. Employers must keep accurate time records. Maintenance call-outs and emergency line-down work still count as hours worked when employees are required to perform them.",
                    "Exact classifications (exempt vs nonexempt) are legal determinations—technicians should follow company timekeeping rules and escalate discrepancies rather than informal off-book work.",
                ),
                (
                    "New Jersey administration",
                    "The New Jersey Department of Labor and Workforce Development administers state wage-and-hour provisions. State rules can provide additional protections beyond federal baselines. Always apply the current company policy reviewed for NJ operations.",
                ),
                (
                    "Why maintainers care beyond payroll",
                    "Chronic overtime on critical night repairs is both a labor-compliance and SMS issue. Fatigue drives shortcuts. Planning should reduce emergency work through better PM and spares, not only “heroic” extended shifts.",
                ),
            ],
            [APA["dol_flsa"], APA["nj_labor"], APA["osha_loto_fs"]],
        ),
        "REG-NJ-SAFE": theory(
            "Connect federal OSHA general-industry duties to New Jersey workplace safety context for private-sector MRF maintenance.",
            C_NJ
            + [
                ("General industry (29 CFR 1910)", "OSHA standards covering most non-construction private workplaces, including LOTO, machine guarding, PPE, and HazCom."),
            ],
            [
                (
                    "Who enforces what in New Jersey",
                    "For private-sector employers in New Jersey, federal OSHA standards generally apply and federal OSHA enforces them. PESH/OPEOSH covers public employees of the state and local governments—not typical private MRF workforces. Confirm your employer type, but assume OSHA 1910 applies to private plant maintenance unless advised otherwise.",
                ),
                (
                    "Standards most visible to maintainers",
                    "Control of hazardous energy (1910.147), machine guarding, PPE, hazard communication for chemicals, and electrical safety work practices. NFPA 70E is a consensus standard widely used to implement electrical safety programs consistent with OSHA expectations.",
                    "Programs require more than posters: procedures, training, and periodic inspections (e.g., LOTO periodic inspections required by the standard’s program elements).",
                ),
                (
                    "Evidence and audits",
                    "Training records, energy-control procedures, SDS access, and inspection findings should be audit-ready. Serious incidents trigger internal investigation and may involve regulators; contemporaneous documentation protects workers and the organization.",
                ),
            ],
            [APA["osha_loto"], APA["nj_pesh"], APA["nfpa70e"], APA["osha_hazcom"]],
        ),
        "REG-NJ-RECY": theory(
            "Recognize environmental compliance themes for New Jersey recycling operations that depend on maintenance of pollution controls and proper waste handling.",
            C_NJ[-2:]
            + [
                ("Used oil", "Maintenance waste stream requiring labeled containers and compliant management—not process disposal."),
                ("Permit condition", "Operational limit or equipment requirement in an environmental permit that maintenance must not disable."),
            ],
            [
                (
                    "Maintenance as environmental control",
                    "Dust collectors, drains, secondary containment, compressors/dryers, and hydraulic rooms are environmental control assets as well as production assets. Poor maintenance can cause permit deviations, spills, or nuisance emissions.",
                    "NJDEP administers many state environmental programs. Site-specific permits and environmental SOPs are the authority for day-to-day decisions—this course teaches themes, not a substitute for the facility permit.",
                ),
                (
                    "Waste from maintenance tasks",
                    "Used oil, oily rags, solvents, aerosols, and electronic waste require compliant storage and disposal pathways. EPA used-oil guidance and site EHS procedures define labeling, closed containers, and vendor disposal. Never pour oils or solvents into process pits or storm systems.",
                ),
                (
                    "Spill readiness",
                    "Hydraulic work needs drip containment and staged spill kits. Know notification thresholds and emergency contacts in the site plan. Post-event, capture lessons in SMS and environmental records.",
                ),
            ],
            [APA["njdep"], APA["epa_oil"], APA["epa_recycle"], APA["osha_hazcom"]],
        ),
    }
