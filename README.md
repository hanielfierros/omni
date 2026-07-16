# DOMINIUS — OMNI Maintenance ERP

**Software:** DOMINIUS  
**Company:** OMNI  
**Area:** Maintenance Engineering  
**Author:** Department of Applied Aeronautical Engineering (ASHF)

## Open the app

Open **`index.html`** in a modern browser (Chrome, Edge, Firefox).  
All app files live in this **repository root** (flat folder — no subdirectories).

## Platform language

**English only** in the UI. Instructions may be given in Spanish; product text stays in English.

## Structure

Flat folder (GitHub-ready). Key files:

| File | Role |
|------|------|
| `index.html` | ERP shell |
| `styles.css` | UI (light/dark, layout) |
| `app.js` | SPA navigation shell |
| `modules-data.js` | Module catalog |
| `icons.js` | SVG icons |
| `*-data.js` / `*.js` | Feature modules |
| `Omni-Logo-green.png` | Brand logo |

## Features (high level)

- Main dashboard and module sidebar
- Global search (`Ctrl+K`), theme (`Ctrl+D`), sidebar (`Ctrl+B`)
- US Eastern (ET) clock, KPI ticker, color legend
- Implemented domains include Management, Flight Watch, Planning, Production, Line/Base Mx, Preventive, Corrective, QA, SMS, Operability, Training, Licenses, Warehouse, Documentation, Records, Failures
- Shells: Predictive / Workshops (*Pending to connect*), AI Assistant / Data Entry (*Under construction*)

## Keyboard shortcuts

- `Ctrl+K` — Global search  
- `Ctrl+B` — Toggle modules panel  
- `Ctrl+D` — Toggle dark/light theme  
- `Esc` — Close search / mobile sidebar  

## Notes

- No build step (vanilla HTML/CSS/JS)
- Some state uses `localStorage` in the browser
- Generator scripts (`_gen_*.py`) are optional for regenerating seed data
