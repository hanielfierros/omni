/**
 * DOMINIUS — Technical Training UI (m15)
 * Theory (syllabus + content) · 50 review MC · 20-question exam · English only
 */
(function () {
  "use strict";

  const LS = "dominius-training-v1";
  let root, state, D;

  function ico(n) {
    return (window.DOMINIUS_ICONS && window.DOMINIUS_ICONS.get(n)) || "";
  }
  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /** Shuffle options; return {options, correctIndex} */
  function prepareQuestion(q) {
    const opts = q.options.map((text, i) => ({ text, isCorrect: text === q.correctText }));
    // if correctText missing match, fall back to index 0 of original
    if (!opts.some((o) => o.isCorrect) && q.options.length) {
      opts[0].isCorrect = true;
    }
    const shuffled = shuffle(opts);
    return {
      stem: q.stem,
      explanation: q.explanation,
      options: shuffled.map((o) => o.text),
      correctIndex: shuffled.findIndex((o) => o.isCorrect),
      correctText: q.correctText,
    };
  }

  function destroy() {
    root = null;
    state = null;
  }

  function bindNav() {
    root?.querySelectorAll("[data-nav]").forEach((b) => {
      b.onclick = () => {
        const n = b.getAttribute("data-nav");
        if (n === "home") window.DOMINIUS?.navigateHome?.();
        if (n === "mod") window.DOMINIUS?.openModule?.("m15");
      };
    });
  }

  function coursesFor(subId) {
    return (D.COURSES || []).filter((c) => c.submodule === subId);
  }

  function getCourse(id) {
    return (D.COURSES || []).find((c) => c.id === id);
  }

  function renderModuleHome(mainEl) {
    destroy();
    D = window.DOMINIUS_TRAINING_DATA;
    if (!D) return false;
    mainEl.classList.add("mgmt-main", "tr-main");
    const cards = Object.keys(D.SUBMODULE_META).map((id) => ({ id, ...D.SUBMODULE_META[id] }));
    mainEl.innerHTML = `
      <div class="main-inner">
        <div class="mgmt-header">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:#81C784">${ico("training")}</span>
            <div>
              <h1 class="page-title">Technical Training</h1>
              <p class="page-subtitle">Maintenance training for industrial recycling — theory, review questions, and exams (pass ≥ ${D.examPassPercent || 80}%)</p>
            </div>
          </div>
        </div>
        <div class="module-grid">
          ${cards
            .map(
              (c) => `<button type="button" class="module-card" data-go="${c.id}">
              <span class="num" style="background:${c.color}"><span class="num-ico">${ico(c.icon)}</span></span>
              <h3>${esc(c.title)}</h3><p>${esc(c.subtitle)}</p>
              <div class="foot"><span>${coursesFor(c.id).length} courses</span><span class="foot-go">${ico("arrowRight")}</span></div>
            </button>`
            )
            .join("")}
        </div>
      </div>`;
    mainEl.querySelectorAll("[data-go]").forEach((b) => {
      b.onclick = () => window.DOMINIUS?.openSubmodule("m15", b.getAttribute("data-go"));
    });
    return true;
  }

  function render(subId, mainEl) {
    D = window.DOMINIUS_TRAINING_DATA;
    if (!D || !D.SUBMODULE_META[subId]) return false;
    destroy();
    mainEl.classList.remove(
      "fw-main",
      "insp-main",
      "rp-main",
      "pe-main",
      "prod-main",
      "lm-main",
      "bm-main",
      "pm-main",
      "cm-main",
      "pend-main",
      "qa-main",
      "sms-main",
      "op-main"
    );
    mainEl.classList.add("mgmt-main", "tr-main");
    const meta = D.SUBMODULE_META[subId];
    state = { subId, meta, view: "catalog", courseId: null, section: "theory" };
    root = mainEl;
    paint();
    return true;
  }

  function paint() {
    if (!root || !state) return;
    if (state.view === "catalog") return paintCatalog();
    return paintCourse();
  }

  function paintCatalog() {
    const list = coursesFor(state.subId);
    const meta = state.meta;
    root.innerHTML = `
      <div class="main-inner tr-root">
        <div class="breadcrumb">
          <button type="button" data-nav="home">${ico("home")} Dashboard</button>
          <span class="sep">/</span>
          <button type="button" data-nav="mod">${ico("training")} Training</button>
          <span class="sep">/</span>
          <span>${esc(meta.title)}</span>
        </div>
        <div class="rp-toolbar">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:${meta.color}">${ico(meta.icon)}</span>
            <div>
              <h1 class="page-title">${esc(meta.title)}</h1>
              <p class="page-subtitle">${esc(meta.subtitle)}</p>
            </div>
          </div>
          <div class="search-mini">${ico("search")}<input id="trQ" type="search" placeholder="Search courses…" /></div>
        </div>
        <div class="rp-kpis">
          <div class="kpi-chip"><span>Courses</span><strong>${list.length}</strong></div>
          <div class="kpi-chip"><span>Review items each</span><strong>${D.reviewCount || 50}</strong></div>
          <div class="kpi-chip"><span>Exam items each</span><strong>${D.examCount || 20}</strong></div>
          <div class="kpi-chip green"><span>Pass mark</span><strong>≥${D.examPassPercent || 80}%</strong></div>
        </div>
        <div class="tr-course-grid" id="trGrid"></div>
      </div>`;
    bindNav();
    const grid = root.querySelector("#trGrid");
    const draw = () => {
      const q = (root.querySelector("#trQ")?.value || "").toLowerCase();
      const rows = list.filter((c) => !q || c.title.toLowerCase().includes(q) || c.id.toLowerCase().includes(q));
      grid.innerHTML = rows
        .map(
          (c) => `<button type="button" class="btn tr-course-btn" data-cid="${esc(c.id)}">
          <span class="tr-course-id">${esc(c.id)}</span>
          <strong>${esc(c.title)}</strong>
          ${c.levelNote ? `<span class="muted">${esc(c.levelNote)}</span>` : ""}
        </button>`
        )
        .join("");
      grid.querySelectorAll("[data-cid]").forEach((b) => {
        b.onclick = () => {
          state.view = "course";
          state.courseId = b.getAttribute("data-cid");
          state.section = "theory";
          state.theorySectionId = null;
          state.review = null;
          state.exam = null;
          paint();
        };
      });
    };
    root.querySelector("#trQ").oninput = draw;
    draw();
  }

  function paintCourse() {
    const course = getCourse(state.courseId);
    if (!course) {
      state.view = "catalog";
      return paintCatalog();
    }
    if (!state.theorySectionId && course.theory.sections.length) {
      state.theorySectionId = course.theory.sections[0].id;
    }
    root.innerHTML = `
      <div class="main-inner tr-root">
        <div class="breadcrumb">
          <button type="button" data-nav="home">${ico("home")} Dashboard</button>
          <span class="sep">/</span>
          <button type="button" data-nav="mod">${ico("training")} Training</button>
          <span class="sep">/</span>
          <button type="button" id="trBackCat">${esc(state.meta.title)}</button>
          <span class="sep">/</span>
          <span>${esc(course.title)}</span>
        </div>
        <div class="rp-toolbar">
          <div class="title-with-icon">
            <span class="page-hero-icon" style="background:${state.meta.color}">${ico("training")}</span>
            <div>
              <h1 class="page-title">${esc(course.title)}</h1>
              <p class="page-subtitle">${esc(course.levelNote || "")} · ${esc(course.id)}</p>
            </div>
          </div>
        </div>
        <div class="tr-tabs">
          <button type="button" class="btn ${state.section === "theory" ? "btn-primary" : ""}" data-sec="theory">1. Theory</button>
          <button type="button" class="btn ${state.section === "review" ? "btn-primary" : ""}" data-sec="review">2. Review questions (50)</button>
          <button type="button" class="btn ${state.section === "exam" ? "btn-primary" : ""}" data-sec="exam">3. Exam (20)</button>
        </div>
        <div id="trSection"></div>
      </div>`;
    bindNav();
    root.querySelector("#trBackCat").onclick = () => {
      state.view = "catalog";
      state.courseId = null;
      paint();
    };
    root.querySelectorAll("[data-sec]").forEach((b) => {
      b.onclick = () => {
        state.section = b.getAttribute("data-sec");
        if (state.section === "review") initReview(course);
        if (state.section === "exam") initExam(course);
        paint();
      };
    });
    const host = root.querySelector("#trSection");
    if (state.section === "theory") paintTheory(host, course);
    else if (state.section === "review") paintReview(host, course);
    else paintExam(host, course);
  }

  function formatBodyHtml(text) {
    const parts = String(text || "")
      .split(/\n\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (!parts.length) return "<p class='muted'>No content.</p>";
    return parts.map((p) => `<p class="tr-para">${esc(p)}</p>`).join("");
  }

  function conceptsHtml(concepts) {
    if (!concepts || !concepts.length) return "<p class='muted'>No definitions listed.</p>";
    return `<dl class="tr-concepts">${concepts
      .map(
        (c) => `<div class="tr-concept-item">
        <dt>${esc(c.term)}</dt>
        <dd>${esc(c.definition)}</dd>
      </div>`
      )
      .join("")}</dl>`;
  }

  function paintTheory(host, course) {
    const th = course.theory;
    const sec =
      th.sections.find((s) => s.id === state.theorySectionId) ||
      th.sections.find((s) => s.kind === "concepts") ||
      th.sections[0];
    if (!state.theorySectionId && sec) state.theorySectionId = sec.id;

    let contentInner = "";
    if (state.theorySectionId === "biblio") {
      contentInner = `<h2>Bibliography (APA)</h2><ul class="tr-biblio">${(th.bibliography || [])
        .map((b) => `<li>${esc(b)}</li>`)
        .join("")}</ul>`;
    } else if (sec && sec.kind === "concepts") {
      contentInner = `<h2>${esc(sec.title)}</h2>
        <p class="tr-lead">Key terms used throughout this course. Master these definitions before the review questions and exam.</p>
        ${conceptsHtml(sec.concepts)}`;
    } else if (sec) {
      contentInner = `<h2>${esc(sec.title)}</h2><div class="tr-body">${formatBodyHtml(sec.body)}</div>`;
    }

    host.innerHTML = `
      <div class="tr-objective">
        <label>Learning objective</label>
        <p>${esc(th.objective)}</p>
      </div>
      <div class="tr-theory-layout">
        <aside class="tr-syllabus">
          <h3>Syllabus</h3>
          ${th.sections
            .map(
              (s) => `<details class="tr-syl-item" ${s.id === (sec && sec.id) ? "open" : ""}>
              <summary data-sid="${esc(s.id)}">${esc(s.title)}</summary>
            </details>`
            )
            .join("")}
          <details class="tr-syl-item">
            <summary data-sid="biblio">Bibliography (APA)</summary>
          </details>
        </aside>
        <article class="tr-content" id="trContent">${contentInner}</article>
      </div>`;
    host.querySelectorAll("[data-sid]").forEach((el) => {
      el.onclick = (e) => {
        e.preventDefault();
        state.theorySectionId = el.getAttribute("data-sid");
        paint();
      };
    });
  }

  function initReview(course) {
    const prepared = shuffle(course.reviewQuestions.map(prepareQuestion));
    state.review = {
      items: prepared,
      answers: prepared.map(() => null),
      graded: prepared.map(() => false),
    };
  }

  function paintReview(host, course) {
    if (!state.review) initReview(course);
    const R = state.review;
    let gradedCount = R.graded.filter(Boolean).length;
    let correctCount = 0;
    R.items.forEach((it, i) => {
      if (R.graded[i] && R.answers[i] === it.correctIndex) correctCount++;
    });
    host.innerHTML = `
      <div class="rp-kpis">
        <div class="kpi-chip"><span>Questions</span><strong>${R.items.length}</strong></div>
        <div class="kpi-chip yellow"><span>Graded</span><strong>${gradedCount}</strong></div>
        <div class="kpi-chip green"><span>Correct so far</span><strong>${correctCount}</strong></div>
        <button type="button" class="btn" id="trReshuffle">Reshuffle questions</button>
      </div>
      <div class="tr-review-list" id="trReviewList"></div>`;
    const list = host.querySelector("#trReviewList");
    list.innerHTML = R.items
      .map((it, i) => {
        const graded = R.graded[i];
        const sel = R.answers[i];
        const ok = graded && sel === it.correctIndex;
        const bad = graded && sel !== null && sel !== it.correctIndex;
        return `<div class="tr-q-card ${ok ? "tr-ok" : ""} ${bad ? "tr-bad" : ""}" data-qi="${i}">
          <div class="tr-q-head"><b>Q${i + 1}.</b> ${esc(it.stem)}</div>
          <div class="tr-options">
            ${it.options
              .map(
                (op, oi) => `<label class="tr-opt ${graded && oi === it.correctIndex ? "tr-opt-correct" : ""} ${graded && sel === oi && oi !== it.correctIndex ? "tr-opt-wrong" : ""}">
                <input type="radio" name="rq${i}" value="${oi}" ${sel === oi ? "checked" : ""} ${graded ? "disabled" : ""}/>
                <span>${esc(op)}</span>
              </label>`
              )
              .join("")}
          </div>
          <div class="tr-q-actions">
            <button type="button" class="btn btn-primary" data-grade="${i}" ${graded ? "disabled" : ""}>Grade</button>
            ${
              graded
                ? `<span class="sem-pill ${ok ? "green" : "red"}">${ok ? "Correct" : "Incorrect"}</span>`
                : ""
            }
          </div>
          ${
            graded
              ? `<div class="tr-explain ${ok ? "tr-explain-ok" : "tr-explain-bad"}"><b>Explanation:</b> ${esc(it.explanation)}</div>`
              : ""
          }
        </div>`;
      })
      .join("");

    host.querySelector("#trReshuffle").onclick = () => {
      initReview(course);
      paint();
    };
    list.querySelectorAll('input[type="radio"]').forEach((inp) => {
      inp.onchange = () => {
        const i = +inp.name.replace("rq", "");
        R.answers[i] = +inp.value;
      };
    });
    list.querySelectorAll("[data-grade]").forEach((btn) => {
      btn.onclick = () => {
        const i = +btn.getAttribute("data-grade");
        if (R.answers[i] == null) {
          window.DOMINIUS?.toast?.("Select an answer first", "warn");
          return;
        }
        R.graded[i] = true;
        paint();
      };
    });
  }

  function initExam(course) {
    const n = D.examCount || 20;
    const pool = shuffle(course.examQuestions).slice(0, n);
    state.exam = {
      items: pool.map(prepareQuestion),
      index: 0,
      answers: [],
      finished: false,
      scorePct: 0,
      passed: false,
    };
  }

  function paintExam(host, course) {
    if (!state.exam) initExam(course);
    const E = state.exam;
    if (E.finished) {
      const pass = E.scorePct >= (D.examPassPercent || 80);
      host.innerHTML = `
        <div class="tr-exam-result ${pass ? "tr-ok" : "tr-bad"}">
          <h2>Exam result</h2>
          <p class="tr-score">${E.scorePct}%</p>
          <p><span class="sem-pill ${pass ? "green" : "red"}">${pass ? "PASSED" : "NOT PASSED"}</span></p>
          <p class="muted">Pass mark: ${D.examPassPercent || 80}% · Questions: ${E.items.length} · Correct: ${E.answers.filter((a, i) => a === E.items[i].correctIndex).length}</p>
          <button type="button" class="btn btn-primary" id="trRetake">Retake exam</button>
        </div>`;
      host.querySelector("#trRetake").onclick = () => {
        initExam(course);
        paint();
      };
      return;
    }
    const i = E.index;
    const it = E.items[i];
    host.innerHTML = `
      <div class="tr-exam-progress">Question ${i + 1} of ${E.items.length}</div>
      <div class="tr-q-card">
        <div class="tr-q-head"><b>Q${i + 1}.</b> ${esc(it.stem)}</div>
        <div class="tr-options" id="trExamOpts">
          ${it.options
            .map(
              (op, oi) => `<button type="button" class="tr-exam-opt" data-oi="${oi}">
              <span class="tr-opt-letter">${String.fromCharCode(65 + oi)}</span>
              <span>${esc(op)}</span>
            </button>`
            )
            .join("")}
        </div>
        <p class="muted">Select an answer to continue to the next question.</p>
      </div>`;
    host.querySelectorAll("[data-oi]").forEach((btn) => {
      btn.onclick = () => {
        const oi = +btn.getAttribute("data-oi");
        E.answers[i] = oi;
        if (i + 1 >= E.items.length) {
          let correct = 0;
          E.items.forEach((q, qi) => {
            if (E.answers[qi] === q.correctIndex) correct++;
          });
          E.scorePct = Math.round((correct / E.items.length) * 100);
          E.passed = E.scorePct >= (D.examPassPercent || 80);
          E.finished = true;
          try {
            const all = JSON.parse(localStorage.getItem(LS) || "{}");
            all[course.id] = { scorePct: E.scorePct, passed: E.passed, at: Date.now() };
            localStorage.setItem(LS, JSON.stringify(all));
          } catch (_) {}
          window.DOMINIUS?.toast?.(E.passed ? "Exam passed" : "Exam not passed", E.passed ? "ok" : "warn");
        } else {
          E.index = i + 1;
        }
        paint();
      };
    });
  }

  window.DOMINIUS_TRAINING = {
    render,
    renderModuleHome,
    destroy,
  };
})();
