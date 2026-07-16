/**
 * DOMINIUS — Certification & Licenses (m16) seed data
 * English only · Maintenance personnel credentials
 */
(function () {
  "use strict";

  const PERSONNEL = [
    {
      id: "T01",
      name: "R. Diaz",
      role: "Line Maintenance Technician",
      dept: "Line Mx",
      shift: "Day",
      employeeNo: "EMP-1042",
      status: "Active",
      licenses: [
        { id: "L-NJ-EL-01", name: "New Jersey Electrical Work Permit (site authorization)", number: "NJ-EL-44102", issued: "2024-03-12", expires: "2027-03-12", status: "Valid", authority: "Company / AHJ coordination" },
        { id: "L-DRV-01", name: "Powered Industrial Truck (Forklift) License", number: "PIT-8891", issued: "2025-01-20", expires: "2028-01-20", status: "Valid", authority: "Internal certified trainer" },
      ],
      certifications: [
        { id: "C-LOTO", name: "Authorized LOTO Employee", number: "LOTO-A-220", issued: "2025-06-01", expires: "2027-06-01", status: "Valid", issuer: "Plant Safety" },
        { id: "C-ARC", name: "Arc-Flash Awareness (non-qualified support)", number: "AF-AW-118", issued: "2025-02-10", expires: "2027-02-10", status: "Valid", issuer: "Electrical Safety Program" },
      ],
      ratings: [
        { id: "R-XFR", name: "Transfer Conveyor Network", level: "Level 2 — Independent", equipment: "XFR-CV-01", granted: "2025-04-01", status: "Active" },
        { id: "R-BB", name: "Bag Breaker", level: "Level 1 — Supervised", equipment: "BB-01", granted: "2025-08-15", status: "Active" },
      ],
      renewals: [
        { id: "RN-1", item: "Authorized LOTO Employee", type: "Certification", due: "2027-06-01", window: "90 days prior", status: "On track" },
        { id: "RN-2", item: "Forklift License", type: "License", due: "2028-01-20", window: "60 days prior", status: "On track" },
      ],
      competencies: [
        { skill: "Conveyor mechanical service", level: "Proficient", assessed: "2025-09-01", assessor: "M. Torres" },
        { skill: "LOTO multi-energy isolation", level: "Proficient", assessed: "2025-06-01", assessor: "Safety" },
        { skill: "Basic electrical disconnect ops", level: "Basic", assessed: "2025-02-10", assessor: "P. Singh" },
        { skill: "Optical sorter — mechanical only", level: "Developing", assessed: "2025-11-01", assessor: "L. Chen" },
      ],
    },
    {
      id: "T02",
      name: "L. Chen",
      role: "Controls / Optical Technician",
      dept: "Engineering",
      shift: "Day",
      employeeNo: "EMP-1108",
      status: "Active",
      licenses: [
        { id: "L-CTRL-01", name: "Controls Cabinet Access Authorization", number: "CCA-3301", issued: "2024-11-01", expires: "2026-11-01", status: "Valid", authority: "Plant Engineering" },
      ],
      certifications: [
        { id: "C-PLC", name: "PLC Troubleshooting Fundamentals", number: "PLC-F-77", issued: "2024-05-20", expires: "2027-05-20", status: "Valid", issuer: "OEM training partner" },
        { id: "C-PELL", name: "Pellenc Optical Sorter Service Level 1", number: "PEL-L1-19", issued: "2025-03-08", expires: "2028-03-08", status: "Valid", issuer: "Pellenc ST training" },
        { id: "C-LOTO", name: "Authorized LOTO Employee", number: "LOTO-A-301", issued: "2025-01-15", expires: "2027-01-15", status: "Valid", issuer: "Plant Safety" },
      ],
      ratings: [
        { id: "R-OS", name: "Optical Sorter Pellenc Mistral", level: "Level 3 — Specialist", equipment: "OS-Mistral-01/02", granted: "2025-03-08", status: "Active" },
        { id: "R-PLC", name: "Plant PLC I/O diagnostics", level: "Level 2 — Independent", equipment: "PLC-MAIN", granted: "2024-08-01", status: "Active" },
        { id: "R-AIR", name: "Optical air manifold service", level: "Level 2 — Independent", equipment: "AIR-01 drops / OS banks", granted: "2025-03-08", status: "Active" },
      ],
      renewals: [
        { id: "RN-3", item: "Controls Cabinet Access Authorization", type: "License", due: "2026-11-01", window: "60 days prior", status: "Due soon" },
        { id: "RN-4", item: "Authorized LOTO Employee", type: "Certification", due: "2027-01-15", window: "90 days prior", status: "On track" },
      ],
      competencies: [
        { skill: "Optical recipe / eject diagnostics", level: "Expert", assessed: "2025-10-01", assessor: "OEM mentor" },
        { skill: "Networked PLC fault finding", level: "Proficient", assessed: "2025-05-01", assessor: "J. Alvarez" },
        { skill: "Pneumatic isolation for optics", level: "Proficient", assessed: "2025-03-08", assessor: "Safety" },
        { skill: "SCADA alarm triage", level: "Proficient", assessed: "2025-07-12", assessor: "Engineering" },
      ],
    },
    {
      id: "T03",
      name: "P. Singh",
      role: "Electrician (Qualified)",
      dept: "Electrical",
      shift: "Day",
      employeeNo: "EMP-0988",
      status: "Active",
      licenses: [
        { id: "L-QEW", name: "Qualified Electrical Worker Authorization", number: "QEW-210", issued: "2023-09-01", expires: "2026-09-01", status: "Valid", authority: "Plant Electrical Safety Program / NFPA 70E" },
        { id: "L-NJ-EL", name: "State electrical credential (on file)", number: "ST-EL-7781", issued: "2022-04-18", expires: "2026-04-18", status: "Due soon", authority: "State credentialing body" },
      ],
      certifications: [
        { id: "C-70E", name: "NFPA 70E Electrical Safety", number: "70E-55", issued: "2024-10-01", expires: "2026-10-01", status: "Valid", issuer: "Safety training provider" },
        { id: "C-LOTO", name: "Authorized LOTO Employee", number: "LOTO-A-088", issued: "2024-08-01", expires: "2026-08-01", status: "Valid", issuer: "Plant Safety" },
        { id: "C-VFD", name: "VFD Maintenance & Diagnostics", number: "VFD-12", issued: "2025-01-22", expires: "2028-01-22", status: "Valid", issuer: "Drive OEM partner" },
      ],
      ratings: [
        { id: "R-MCC", name: "Main MCC / Power Distribution", level: "Level 3 — Specialist", equipment: "MCC-MAIN", granted: "2023-09-01", status: "Active" },
        { id: "R-VFD", name: "VFD systems plant-wide", level: "Level 3 — Specialist", equipment: "Plant VFDs", granted: "2025-01-22", status: "Active" },
        { id: "R-ECS", name: "Eddy Current electrical package", level: "Level 2 — Independent", equipment: "ECS-01", granted: "2024-06-01", status: "Active" },
      ],
      renewals: [
        { id: "RN-5", item: "State electrical credential", type: "License", due: "2026-04-18", window: "120 days prior", status: "Due soon" },
        { id: "RN-6", item: "Qualified Electrical Worker Authorization", type: "License", due: "2026-09-01", window: "90 days prior", status: "On track" },
        { id: "RN-7", item: "NFPA 70E Electrical Safety", type: "Certification", due: "2026-10-01", window: "90 days prior", status: "On track" },
      ],
      competencies: [
        { skill: "Arc-flash boundary & PPE selection", level: "Expert", assessed: "2024-10-01", assessor: "Electrical Safety" },
        { skill: "MCC feeder troubleshooting", level: "Expert", assessed: "2025-03-01", assessor: "Chief Electrician" },
        { skill: "Motor insulation testing", level: "Proficient", assessed: "2025-06-15", assessor: "Engineering" },
        { skill: "Ground-fault diagnosis", level: "Proficient", assessed: "2025-08-01", assessor: "Engineering" },
      ],
    },
    {
      id: "T04",
      name: "H. Patel",
      role: "Hydraulic Specialist",
      dept: "Workshops / Base Mx",
      shift: "Day",
      employeeNo: "EMP-1210",
      status: "Active",
      licenses: [
        { id: "L-HYD", name: "High-Pressure Hydraulic Service Authorization", number: "HYD-A-44", issued: "2024-02-01", expires: "2027-02-01", status: "Valid", authority: "Maintenance Manager" },
      ],
      certifications: [
        { id: "C-HYD", name: "Industrial Hydraulics Level 2", number: "IH-L2-09", issued: "2023-11-12", expires: "2026-11-12", status: "Due soon", issuer: "Fluid power institute partner" },
        { id: "C-LOTO", name: "Authorized LOTO Employee", number: "LOTO-A-410", issued: "2025-02-01", expires: "2027-02-01", status: "Valid", issuer: "Plant Safety" },
      ],
      ratings: [
        { id: "R-BAL", name: "Horizontal Baler mechanical/hydraulic", level: "Level 3 — Specialist", equipment: "BAL-01", granted: "2024-02-01", status: "Active" },
        { id: "R-HPU", name: "Baler HPU overhaul support", level: "Level 3 — Specialist", equipment: "HPU-01", granted: "2024-02-01", status: "Active" },
      ],
      renewals: [
        { id: "RN-8", item: "Industrial Hydraulics Level 2", type: "Certification", due: "2026-11-12", window: "90 days prior", status: "Due soon" },
        { id: "RN-9", item: "High-Pressure Hydraulic Service Authorization", type: "License", due: "2027-02-01", window: "60 days prior", status: "On track" },
      ],
      competencies: [
        { skill: "HPU pump/valve diagnostics", level: "Expert", assessed: "2025-04-01", assessor: "J. Alvarez" },
        { skill: "Cylinder seal replacement", level: "Expert", assessed: "2025-04-01", assessor: "J. Alvarez" },
        { skill: "Oil analysis interpretation", level: "Proficient", assessed: "2025-09-01", assessor: "Reliability" },
        { skill: "Accumulator safe discharge", level: "Proficient", assessed: "2025-02-01", assessor: "Safety" },
      ],
    },
    {
      id: "T05",
      name: "N. Ortega",
      role: "Preventive Maintenance Technician",
      dept: "Preventive",
      shift: "Swing",
      employeeNo: "EMP-1155",
      status: "Active",
      licenses: [
        { id: "L-PIT", name: "Powered Industrial Truck (Forklift) License", number: "PIT-9022", issued: "2024-07-01", expires: "2027-07-01", status: "Valid", authority: "Internal certified trainer" },
      ],
      certifications: [
        { id: "C-LOTO", name: "Authorized LOTO Employee", number: "LOTO-A-512", issued: "2025-03-01", expires: "2027-03-01", status: "Valid", issuer: "Plant Safety" },
        { id: "C-LUBE", name: "Precision Lubrication Practices", number: "LUB-33", issued: "2025-05-10", expires: "2028-05-10", status: "Valid", issuer: "Reliability training" },
      ],
      ratings: [
        { id: "R-TRM", name: "Trommel routine service", level: "Level 2 — Independent", equipment: "TRM-01", granted: "2025-05-10", status: "Active" },
        { id: "R-LUBE", name: "Critical lubrication routes", level: "Level 2 — Independent", equipment: "Plant critical assets", granted: "2025-05-10", status: "Active" },
      ],
      renewals: [
        { id: "RN-10", item: "Authorized LOTO Employee", type: "Certification", due: "2027-03-01", window: "90 days prior", status: "On track" },
        { id: "RN-11", item: "Forklift License", type: "License", due: "2027-07-01", window: "60 days prior", status: "On track" },
      ],
      competencies: [
        { skill: "Lubrication route execution", level: "Expert", assessed: "2025-05-10", assessor: "Reliability" },
        { skill: "Technical cleaning of critical assets", level: "Proficient", assessed: "2025-08-01", assessor: "M. Torres" },
        { skill: "Belt tracking adjustments", level: "Proficient", assessed: "2025-08-01", assessor: "M. Torres" },
        { skill: "Condition observations / PdM inputs", level: "Basic", assessed: "2025-10-01", assessor: "Reliability" },
      ],
    },
    {
      id: "T06",
      name: "K. Walsh",
      role: "Line Maintenance Technician",
      dept: "Line Mx",
      shift: "Night",
      employeeNo: "EMP-1302",
      status: "Active",
      licenses: [],
      certifications: [
        { id: "C-LOTO", name: "Authorized LOTO Employee", number: "LOTO-A-601", issued: "2025-07-01", expires: "2027-07-01", status: "Valid", issuer: "Plant Safety" },
        { id: "C-SMS", name: "SMS Introduction & Hazard Reporting", number: "SMS-I-40", issued: "2025-06-15", expires: "2027-06-15", status: "Valid", issuer: "SMS Training" },
      ],
      ratings: [
        { id: "R-DSC", name: "Disc Screen basic service", level: "Level 1 — Supervised", equipment: "DSC-01", granted: "2025-09-01", status: "Active" },
        { id: "R-MAG", name: "Overband magnet inspection support", level: "Level 1 — Supervised", equipment: "MAG-01", granted: "2025-10-01", status: "Active" },
      ],
      renewals: [
        { id: "RN-12", item: "Authorized LOTO Employee", type: "Certification", due: "2027-07-01", window: "90 days prior", status: "On track" },
        { id: "RN-13", item: "SMS Introduction & Hazard Reporting", type: "Certification", due: "2027-06-15", window: "60 days prior", status: "On track" },
      ],
      competencies: [
        { skill: "Jam clearing under LOTO", level: "Proficient", assessed: "2025-09-01", assessor: "M. Torres" },
        { skill: "Guard restoration verification", level: "Proficient", assessed: "2025-09-01", assessor: "Safety" },
        { skill: "Night-shift emergency response", level: "Developing", assessed: "2025-11-01", assessor: "Shift Supv" },
        { skill: "Work-order evidence photos", level: "Basic", assessed: "2025-11-01", assessor: "QA" },
      ],
    },
    {
      id: "T07",
      name: "J. Alvarez",
      role: "Base Maintenance Lead",
      dept: "Base Mx",
      shift: "Day",
      employeeNo: "EMP-0820",
      status: "Active",
      licenses: [
        { id: "L-SUP", name: "Maintenance Supervisor Authorization", number: "SUP-15", issued: "2022-01-10", expires: "2027-01-10", status: "Valid", authority: "Maintenance Manager" },
      ],
      certifications: [
        { id: "C-RCM", name: "Reliability-Centered Maintenance Awareness", number: "RCM-A-8", issued: "2024-04-01", expires: "2027-04-01", status: "Valid", issuer: "Reliability program" },
        { id: "C-LOTO", name: "Authorized LOTO Employee + Periodic Inspector", number: "LOTO-I-12", issued: "2025-01-01", expires: "2027-01-01", status: "Valid", issuer: "Plant Safety" },
        { id: "C-QA", name: "Independent Inspection / Release signatory", number: "QA-REL-5", issued: "2024-09-01", expires: "2026-09-01", status: "Due soon", issuer: "Quality Assurance" },
      ],
      ratings: [
        { id: "R-BASE", name: "Heavy package supervision (A–D style)", level: "Level 3 — Specialist", equipment: "Critical assets", granted: "2022-06-01", status: "Active" },
        { id: "R-BAL", name: "Baler heavy maintenance lead", level: "Level 3 — Specialist", equipment: "BAL-01", granted: "2023-01-01", status: "Active" },
        { id: "R-TRM", name: "Trommel structural/drive packages", level: "Level 2 — Independent", equipment: "TRM-01", granted: "2023-08-01", status: "Active" },
      ],
      renewals: [
        { id: "RN-14", item: "Independent Inspection / Release signatory", type: "Certification", due: "2026-09-01", window: "90 days prior", status: "Due soon" },
        { id: "RN-15", item: "LOTO Periodic Inspector", type: "Certification", due: "2027-01-01", window: "90 days prior", status: "On track" },
      ],
      competencies: [
        { skill: "Work package quality gate review", level: "Expert", assessed: "2025-01-01", assessor: "QA Lead" },
        { skill: "Multi-craft coordination", level: "Expert", assessed: "2025-01-01", assessor: "Mx Manager" },
        { skill: "Root-cause facilitation", level: "Proficient", assessed: "2025-06-01", assessor: "Reliability" },
        { skill: "OEM circular compliance oversight", level: "Proficient", assessed: "2025-08-01", assessor: "Engineering" },
      ],
    },
    {
      id: "T08",
      name: "C. Reed",
      role: "Warehouse / Tool Control",
      dept: "Spares",
      shift: "Day",
      employeeNo: "EMP-1401",
      status: "Active",
      licenses: [
        { id: "L-PIT2", name: "Powered Industrial Truck (Forklift) License", number: "PIT-7700", issued: "2023-05-01", expires: "2026-05-01", status: "Expired", authority: "Internal certified trainer" },
      ],
      certifications: [
        { id: "C-HAZ", name: "Hazardous Materials Awareness (warehouse)", number: "HAZ-AW-3", issued: "2025-02-01", expires: "2027-02-01", status: "Valid", issuer: "EHS" },
        { id: "C-TOOL", name: "Calibrated Tool Control User", number: "TTC-19", issued: "2025-04-01", expires: "2027-04-01", status: "Valid", issuer: "Tool crib" },
      ],
      ratings: [
        { id: "R-SPAR", name: "Critical spare issue / quarantine process", level: "Level 2 — Independent", equipment: "Warehouse", granted: "2025-04-01", status: "Active" },
      ],
      renewals: [
        { id: "RN-16", item: "Forklift License", type: "License", due: "2026-05-01", window: "60 days prior", status: "Overdue" },
        { id: "RN-17", item: "Hazardous Materials Awareness", type: "Certification", due: "2027-02-01", window: "60 days prior", status: "On track" },
      ],
      competencies: [
        { skill: "Critical spare traceability", level: "Proficient", assessed: "2025-04-01", assessor: "Warehouse Supv" },
        { skill: "Quarantine of nonconforming parts", level: "Proficient", assessed: "2025-04-01", assessor: "QA" },
        { skill: "Tool crib check-out process", level: "Proficient", assessed: "2025-04-01", assessor: "Tool crib" },
        { skill: "SDS location & labeling support", level: "Basic", assessed: "2025-02-01", assessor: "EHS" },
      ],
    },
  ];

  const SUBMODULE_META = {
    "m16-s01": {
      key: "licenses",
      title: "License",
      subtitle: "Personnel holding maintenance-related licenses and work authorizations",
      icon: "license",
      color: "#1565C0",
      field: "licenses",
      empty: "No license records on file for this person.",
    },
    "m16-s02": {
      key: "certifications",
      title: "Certification",
      subtitle: "Personnel certifications required for maintenance quality and safety",
      icon: "qa",
      color: "#2E7D32",
      field: "certifications",
      empty: "No certification records on file for this person.",
    },
    "m16-s03": {
      key: "ratings",
      title: "Ratings",
      subtitle: "Equipment / system ratings authorizing independent or specialist work",
      icon: "star",
      color: "#6A1B9A",
      field: "ratings",
      empty: "No equipment ratings assigned to this person.",
    },
    "m16-s04": {
      key: "renewals",
      title: "Renewal",
      subtitle: "Upcoming and overdue renewals of licenses, certifications, and permits",
      icon: "clock",
      color: "#EF6C00",
      field: "renewals",
      empty: "No renewal items scheduled for this person.",
    },
    "m16-s05": {
      key: "competencies",
      title: "Technical Competencies",
      subtitle: "Assessed technical competencies for maintenance work",
      icon: "training",
      color: "#00838F",
      field: "competencies",
      empty: "No competency assessments on file for this person.",
    },
  };

  window.DOMINIUS_LICENSES_DATA = {
    PERSONNEL,
    SUBMODULE_META,
  };
})();
