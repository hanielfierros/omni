/**
 * DOMINIUS — SVG Icon Library (inline, no subfolders)
 * Stroke icons, 24x24 viewBox
 */
(function () {
  "use strict";

  function svg(paths, extra) {
    return (
      '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      paths +
      (extra || "") +
      "</svg>"
    );
  }

  const ICONS = {
    strategy: svg(
      '<path d="M12 3l2.2 4.5 5 .7-3.6 3.5.9 5L12 14.8 7.5 16.7l.9-5L4.8 8.2l5-.7L12 3z"/>' +
        '<circle cx="12" cy="12" r="9" opacity=".25"/>'
    ),
    engineering: svg(
      '<circle cx="12" cy="12" r="3"/>' +
        '<path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'
    ),
    calendar: svg(
      '<rect x="3" y="5" width="18" height="16" rx="2"/>' +
        '<path d="M3 10h18M8 3v4M16 3v4M8 14h4"/>'
    ),
    production: svg(
      '<path d="M4 20V10l8-6 8 6v10"/>' +
        '<path d="M9 20v-6h6v6"/>'
    ),
    line: svg(
      '<path d="M3 17l4-8 4 4 4-8 6 12"/>' +
        '<circle cx="7" cy="9" r="1.2" fill="currentColor" stroke="none"/>' +
        '<circle cx="11" cy="13" r="1.2" fill="currentColor" stroke="none"/>' +
        '<circle cx="15" cy="5" r="1.2" fill="currentColor" stroke="none"/>'
    ),
    base: svg(
      '<path d="M3 21h18"/>' +
        '<path d="M5 21V8l7-4 7 4v13"/>' +
        '<path d="M9 21v-6h6v6"/>'
    ),
    preventive: svg(
      '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/>' +
        '<path d="M9 12l2 2 4-4"/>'
    ),
    corrective: svg(
      '<path d="M14.7 6.3a4 4 0 0 1 0 5.6l-1.4 1.4-5.6-5.6 1.4-1.4a4 4 0 0 1 5.6 0z"/>' +
        '<path d="M11.5 11.5L4 19l-1 3 3-1 7.5-7.5"/>'
    ),
    predictive: svg(
      '<path d="M3 17c3-6 6-9 9-9s6 3 9 9"/>' +
        '<path d="M8 17v2M12 13v6M16 15v4"/>'
    ),
    workshop: svg(
      '<path d="M14.7 6.3l3 3-8.5 8.5H6.2v-3l8.5-8.5z"/>' +
        '<path d="M12.5 8.5l3 3"/>' +
        '<path d="M4 20h16"/>'
    ),
    qc: svg(
      '<path d="M9 11l2 2 4-4"/>' +
        '<circle cx="12" cy="12" r="9"/>'
    ),
    qa: svg(
      '<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/>' +
        '<path d="M9 12h6M12 9v6"/>'
    ),
    sms: svg(
      '<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/>' +
        '<path d="M12 8v5M12 16h.01"/>'
    ),
    ops: svg(
      '<circle cx="12" cy="12" r="3"/>' +
        '<path d="M12 2a10 10 0 1 0 10 10"/>' +
        '<path d="M12 2v4M22 12h-4"/>'
    ),
    training: svg(
      '<path d="M2 8l10-4 10 4-10 4L2 8z"/>' +
        '<path d="M6 10v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/>' +
        '<path d="M22 8v7"/>'
    ),
    license: svg(
      '<rect x="3" y="5" width="18" height="14" rx="2"/>' +
        '<circle cx="9" cy="12" r="2.2"/>' +
        '<path d="M14 10h4M14 14h3"/>'
    ),
    warehouse: svg(
      '<path d="M3 9l9-6 9 6v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9z"/>' +
        '<path d="M9 21V12h6v9"/>'
    ),
    purchase: svg(
      '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/>' +
        '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.5L21 8H7"/>'
    ),
    tools: svg(
      '<path d="M14.7 6.3a4.5 4.5 0 0 0-6.1 6.1L4 17l3 3 4.6-4.6a4.5 4.5 0 0 0 6.1-6.1l-2.5 2.5-3-3 2.5-2.5z"/>'
    ),
    docs: svg(
      '<path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/>' +
        '<path d="M14 3v5h5M9 13h6M9 17h6"/>'
    ),
    records: svg(
      '<path d="M8 4h9a2 2 0 0 1 2 2v14l-3-2-3 2-3-2-3 2V6a2 2 0 0 1 2-2z"/>' +
        '<path d="M10 9h6M10 13h4"/>'
    ),
    components: svg(
      '<rect x="3" y="3" width="7" height="7" rx="1.5"/>' +
        '<rect x="14" y="3" width="7" height="7" rx="1.5"/>' +
        '<rect x="3" y="14" width="7" height="7" rx="1.5"/>' +
        '<rect x="14" y="14" width="7" height="7" rx="1.5"/>'
    ),
    ndt: svg(
      '<circle cx="11" cy="11" r="7"/>' +
        '<path d="M21 21l-4.3-4.3"/>' +
        '<path d="M8 11h6M11 8v6"/>'
    ),
    corrosion: svg(
      '<path d="M12 2c4 4 7 7.5 7 12a7 7 0 1 1-14 0c0-4.5 3-8 7-12z"/>' +
        '<path d="M9 15c.5 1.5 1.5 2.5 3 2.5"/>'
    ),
    reliability: svg(
      '<path d="M3 12h4l2-7 4 14 2-7h6"/>'
    ),
    failures: svg(
      '<circle cx="12" cy="12" r="9"/>' +
        '<path d="M12 7v6M12 16h.01"/>'
    ),
    audit: svg(
      '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>' +
        '<rect x="9" y="3" width="6" height="4" rx="1"/>' +
        '<path d="M9 12l2 2 4-4"/>'
    ),
    environment: svg(
      '<path d="M12 22c4-4 7-7.5 7-12A7 7 0 0 0 5 10c0 4.5 3 8 7 12z"/>' +
        '<path d="M12 10v0"/>'
    ),
    safety: svg(
      '<path d="M12 3l8 3v6c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6l8-3z"/>' +
        '<path d="M9.5 12.5l1.8 1.8 3.7-3.8"/>'
    ),
    digital: svg(
      '<rect x="3" y="4" width="18" height="12" rx="2"/>' +
        '<path d="M8 20h8M12 16v4"/>' +
        '<path d="M7 9h2M11 9h6"/>'
    ),
    assistant: svg(
      '<path d="M12 3a6 6 0 0 0-4 10.5V16h8v-2.5A6 6 0 0 0 12 3z"/>' +
        '<path d="M9 20h6M10 16v2M14 16v2"/>' +
        '<circle cx="10" cy="10" r=".8" fill="currentColor" stroke="none"/>' +
        '<circle cx="14" cy="10" r=".8" fill="currentColor" stroke="none"/>'
    ),
    input: svg(
      '<rect x="3" y="5" width="18" height="14" rx="2"/>' +
        '<path d="M7 10h6M7 14h10"/>' +
        '<path d="M17 9l2 2-2 2"/>'
    ),
    // UI icons
    home: svg('<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9z"/>'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
    moon: svg('<path d="M21 14.5A8.5 8.5 0 1 1 9.5 3 7 7 0 0 0 21 14.5z"/>'),
    sun: svg(
      '<circle cx="12" cy="12" r="4"/>' +
        '<path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
    ),
    chevronRight: svg('<path d="M9 6l6 6-6 6"/>'),
    chevronLeft: svg('<path d="M15 6l-6 6 6 6"/>'),
    panelLeft: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>'),
    panelHide: svg('<path d="M15 6l-6 6 6 6"/><path d="M9 4v16" opacity=".35"/><rect x="3" y="4" width="18" height="16" rx="2" opacity=".35"/>'),
    panelShow: svg('<path d="M9 6l6 6-6 6"/><rect x="3" y="4" width="18" height="16" rx="2" opacity=".35"/><path d="M9 4v16" opacity=".35"/>'),
    menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    star: svg('<path d="M12 3l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 15.8 7.2 18l.9-5.4L4.2 8.7l5.4-.8L12 3z"/>'),
    layers: svg('<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5M3 16l9 5 9-5"/>'),
    bolt: svg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    grid: svg(
      '<rect x="3" y="3" width="7" height="7" rx="1.5"/>' +
        '<rect x="14" y="3" width="7" height="7" rx="1.5"/>' +
        '<rect x="3" y="14" width="7" height="7" rx="1.5"/>' +
        '<rect x="14" y="14" width="7" height="7" rx="1.5"/>'
    ),
    arrowRight: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    folder: svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>'),
    spark: svg('<path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8"/>'),
    default: svg('<circle cx="12" cy="12" r="9"/><path d="M12 8v4l2.5 1.5"/>'),
  };

  window.DOMINIUS_ICONS = {
    get(name) {
      return ICONS[name] || ICONS.default;
    },
    all: ICONS,
  };
})();
