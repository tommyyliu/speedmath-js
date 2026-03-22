/**
 * main.js — UI layer: screen routing, event wiring, rendering.
 */

import { generators, getGenerator, operations, categories, archiveCategories } from './generators.js?v=20260220-12';
import { saveRun, getRecords, getAllBests }      from './records.js?v=20260220-12';
import { Game }                                  from './game.js?v=20260220-12';

// ─── Helpers ────────────────────────────────────────────────────────────────

function fmt(ms) {
  if (ms == null) return '—';
  if (ms < 10000) return `${(ms / 1000).toFixed(1)}s`;
  const s = ms / 1000;
  const m = Math.floor(s / 60);
  const r = (s % 60).toFixed(1).padStart(4, '0');
  return `${m}:${r}`;
}

function starsHtml(n) {
  return Array.from({ length: 5 }, (_, i) =>
    i < n ? '★' : '<span class="star-empty">★</span>',
  ).join('');
}

function qs(sel) { return document.querySelector(sel); }

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ─── Answer checking ──────────────────────────────────────────────────────────

/**
 * Returns true if the raw input string is a correct answer for the problem.
 * Uses the generator's custom verify() if provided, otherwise falls back to
 * strict numeric equality.
 */
function isCorrect(raw, prob) {
  if (typeof game?.generator?.verify === 'function') {
    return game.generator.verify(raw, prob.answer);
  }
  const n = Number(raw);
  return !isNaN(n) && n === prob.answer;
}

/**
 * Returns true if the input is already long enough that it can't possibly
 * become correct by adding more digits. Only applies to standard numeric
 * generators (those without a custom verify).
 */
function isImpossible(raw, prob) {
  if (typeof game?.generator?.verify === 'function') return false;
  const n = Number(raw);
  if (isNaN(n)) return true;
  const typed  = raw.replace('-', '').length;
  const needed = Math.abs(prob.answer).toString().length;
  return typed >= needed;
}

// ─── Session state ───────────────────────────────────────────────────────────

let game       = null;
let currentId  = null;
let inputLock  = false;
let openCat    = categories[0].name;   // which accordion section is expanded
let activeOps  = {};                   // per-category active operation pill
let returnTo   = renderHome;           // function to call when leaving game/results

// ─── Accordion builder (shared by home & archive) ───────────────────────────

function buildAccordionHtml(catList) {
  const bests = getAllBests();

  function cardHtml(g) {
    const best = bests[g.id];
    return `
      <div class="set-card" data-gen="${g.id}">
        <div class="set-card-name">${g.name}</div>
        <div class="set-card-stars">${starsHtml(best?.stars ?? 0)}</div>
        <div class="set-card-best">${best ? fmt(best.totalMs) : 'No runs yet'}</div>
      </div>
    `;
  }

  function renderCards(visible) {
    const hasPyramid = visible.length > 0 && visible.every(g => g.digits);
    if (hasPyramid) {
      const byRow = new Map();
      for (const g of visible) {
        const row = g.digits[0];
        if (!byRow.has(row)) byRow.set(row, []);
        byRow.get(row).push(g);
      }
      const rows = [...byRow.keys()].sort((a, b) => a - b).map(row => `
        <div class="pyramid-row">${byRow.get(row).map(cardHtml).join('')}</div>
      `).join('');
      return `<div class="pyramid">${rows}</div>`;
    }
    return `<div class="cards-flat">${visible.map(cardHtml).join('')}</div>`;
  }

  return catList.map(cat => {
    const isOpen = cat.name === openCat;
    const active = activeOps[cat.name] ?? cat.ops[0];
    const visible = generators.filter(g => g.operation === active);

    const pills = cat.ops.length > 1
      ? `<div class="acc-pills">${cat.ops.map(op => `
          <button class="pill${op === active ? ' active' : ''}" data-cat="${cat.name}" data-op="${op}">${op}</button>
        `).join('')}</div>`
      : '';

    return `
      <div class="acc-section${isOpen ? ' open' : ''}">
        <button class="acc-header" data-cat="${cat.name}">
          <span class="acc-title">${cat.name}</span>
          <span class="acc-chevron"></span>
        </button>
        <div class="acc-body">
          ${pills}
          <div class="acc-cards">${renderCards(visible)}</div>
        </div>
      </div>
    `;
  }).join('');
}

function wireAccordion(el, rerender) {
  el.addEventListener('click', e => {
    const header = e.target.closest('.acc-header');
    if (header) {
      const cat = header.dataset.cat;
      openCat = openCat === cat ? null : cat;
      rerender();
      return;
    }
    const pill = e.target.closest('.pill');
    if (pill) {
      activeOps[pill.dataset.cat] = pill.dataset.op;
      rerender();
      return;
    }
    const card = e.target.closest('.set-card');
    if (card) { returnTo = rerender; startGame(card.dataset.gen); }
  });
}

// ─── HOME SCREEN ─────────────────────────────────────────────────────────────

function renderHome() {
  qs('#home-accordion').innerHTML = buildAccordionHtml(categories);
  showScreen('screen-home');
}

wireAccordion(qs('#home-accordion'), renderHome);

qs('#btn-records').addEventListener('click', () => renderRecords());
qs('#btn-more').addEventListener('click', () => renderArchive());

// ─── ARCHIVE SCREEN ──────────────────────────────────────────────────────────

function renderArchive() {
  qs('#archive-accordion').innerHTML = buildAccordionHtml(archiveCategories);
  showScreen('screen-archive');
}

wireAccordion(qs('#archive-accordion'), renderArchive);

qs('#btn-back-from-archive').addEventListener('click', () => renderHome());

// ─── GAME SCREEN ─────────────────────────────────────────────────────────────

function startGame(genId) {
  const gen = getGenerator(genId);
  if (!gen) return;

  if (game) game.stop();
  inputLock = false;
  currentId = genId;
  game      = new Game(gen);
  game.prepare();

  qs('#game-set-name').textContent = gen.name;
  qs('#answer-input').setAttribute('inputmode', gen.inputMode);
  qs('#answer-input').value = '';
  qs('#answer-input').className = 'answer-input';
  qs('#answer-subscript').textContent = '';
  qs('#multi-input-container').classList.add('hidden');
  qs('.answer-wrapper').style.display = '';
  qs('#stat-best').textContent = '—';
  qs('#stat-slow').textContent = '—';
  qs('#stat-this').textContent = '0.0s';

  refreshGameProgress();
  showScreen('screen-game');
  qs('#answer-input').focus();

  game.start((totalMs, probMs) => {
    qs('#game-timer').textContent = fmt(totalMs);
    if (!inputLock) qs('#stat-this').textContent = fmt(probMs);
  });
}

/**
 * Render the current problem into the game screen.
 * Handles three cases:
 *   - Plain text question (prob.html absent)
 *   - Question with diagram: prompt text above, SVG below
 */
function refreshGameProgress() {
  const g    = game;
  const prob = g.currentProblem();
  if (!prob) return;

  qs('#game-progress').textContent = `${g.index + 1} / ${g.problems.length}`;
  qs('#progress-fill').style.width  = `${g.progress() * 100}%`;
  qs('#answer-subscript').textContent = prob.subscript ?? '';

  if (prob.multiInput) {
    qs('.answer-wrapper').style.display = 'none';
    const mi = qs('#multi-input-container');
    mi.classList.remove('hidden');
    mi.innerHTML = prob.multiInput.map((svg, i) => `
      <div class="place-col">
        <div class="place-icon">${svg}</div>
        <input type="text" inputmode="numeric" class="place-input" maxlength="1" data-idx="${i}">
      </div>
    `).join('');
    mi.querySelector('.place-input').focus();
  } else {
    qs('.answer-wrapper').style.display = '';
    qs('#multi-input-container').classList.add('hidden');
  }

  const qEl   = qs('#question');
  const diagEl = qs('#question-diagram');

  if (prob.html) {
    // Prompt text (smaller) + diagram below
    qEl.textContent = prob.prompt ?? prob.question;
    qEl.className   = 'question has-diagram';
    // prob.html comes only from our own generators — not user input
    diagEl.innerHTML = prob.html;
    diagEl.classList.add('visible');
  } else {
    // Standard: big expression text
    qEl.textContent = prob.prompt ?? prob.question;
    qEl.className   = 'question';
    diagEl.innerHTML = '';
    diagEl.classList.remove('visible');
  }

  const { best, slow } = g.liveStats();
  qs('#stat-best').textContent = fmt(best);
  qs('#stat-slow').textContent = fmt(slow);
}

qs('#btn-quit').addEventListener('click', () => {
  if (game) game.stop();
  game = null;
  returnTo();
});

// ─── Answer input ─────────────────────────────────────────────────────────────

const answerInput = qs('#answer-input');

answerInput.addEventListener('input', () => {
  if (!game || game.isDone() || inputLock) return;
  const raw  = answerInput.value;
  if (raw === '' || raw === '-') return;

  const prob = game.currentProblem();

  if (isCorrect(raw, prob)) {
    flashCorrect();
  } else if (isImpossible(raw, prob)) {
    flashWrong();
  }
});

answerInput.addEventListener('keydown', e => {
  if (['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'].includes(e.key)) return;
  if (/^\d$/.test(e.key)) return;

  if (e.key === '-' && answerInput.value.length === 0) {
    const prob = game?.currentProblem();
    if (!prob || prob.answer >= 0) { e.preventDefault(); return; }
    return;
  }

  if (e.key === 'Enter') {
    if (inputLock) return;
    const raw  = answerInput.value.trim();
    if (!raw || raw === '-') return;
    const prob = game?.currentProblem();
    if (!prob) return;
    isCorrect(raw, prob) ? flashCorrect() : flashWrong();
    return;
  }

  // Allow decimal point — some generators may produce decimal answers
  if (e.key === '.') return;

  e.preventDefault();
});

qs('#multi-input-container').addEventListener('input', e => {
  if (!game || game.isDone() || inputLock) return;
  const input = e.target;
  if (!/^\d$/.test(input.value)) { input.value = ''; return; }

  const inputs = Array.from(document.querySelectorAll('.place-input'));
  const allFilled = inputs.every(i => i.value !== '');
  const raw = inputs.map(i => i.value).join('');
  const prob = game.currentProblem();

  if (allFilled) {
    if (isCorrect(raw, prob)) {
      flashCorrect();
    } else {
      flashWrong();
    }
  } else if (input.value !== '') {
    // Focus next box
    const next = inputs[inputs.indexOf(input) + 1];
    if (next) next.focus();
  }
});

qs('#multi-input-container').addEventListener('keydown', e => {
  if (e.key === 'Backspace' && e.target.value === '') {
    const inputs = Array.from(document.querySelectorAll('.place-input'));
    const prev = inputs[inputs.indexOf(e.target) - 1];
    if (prev) { prev.focus(); prev.value = ''; }
  }
});

function flashCorrect() {
  if (inputLock) return;
  inputLock = true;

  const inputs = document.querySelectorAll('.place-input');
  if (inputs.length) {
    inputs.forEach(i => i.classList.add('state-correct'));
  } else {
    answerInput.classList.add('state-correct');
  }
  
  qs('#question').classList.add('state-correct');
  game.advance();

  setTimeout(() => {
    if (inputs.length) {
      inputs.forEach(i => i.classList.remove('state-correct'));
    } else {
      answerInput.classList.remove('state-correct');
    }
    answerInput.value = '';
    if (game.isDone()) {
      finishGame();
    } else {
      refreshGameProgress();
      qs('#stat-this').textContent = '0.0s';
      inputLock = false;
    }
  }, 140);
}

function flashWrong() {
  if (inputLock) return;
  inputLock = true;
  const inputs = document.querySelectorAll('.place-input');
  if (inputs.length) {
    inputs.forEach(i => i.classList.add('state-wrong'));
  } else {
    answerInput.classList.add('state-wrong');
  }
  
  setTimeout(() => {
    if (inputs.length) {
      inputs.forEach(i => { i.classList.remove('state-wrong'); i.value = ''; });
      inputs[0].focus();
    } else {
      answerInput.classList.remove('state-wrong');
      answerInput.value = '';
      answerInput.focus();
    }
    inputLock = false;
  }, 160);
}

// ─── RESULTS SCREEN ──────────────────────────────────────────────────────────

function finishGame() {
  game.stop();

  const totalMs   = game.totalMs();
  const avgMs     = game.avgMs();
  const stars     = game.computeStars();
  const isNewBest = saveRun(currentId, totalMs, avgMs, stars);

  qs('#results-set-name').textContent = game.generator.name;
  qs('#stars-row').innerHTML          = starsHtml(stars);
  qs('#res-total').textContent        = fmt(totalMs);
  qs('#res-avg').textContent          = fmt(avgMs);
  qs('#new-best-badge').classList.toggle('hidden', !isNewBest);

  const { fastest, slowest } = game.breakdown(5);

  // Results list always uses the compact `question` label, not the prompt
  qs('#fastest-list').innerHTML = fastest.map(p => `
    <li><span class="prob-q">${p.question}</span><span class="prob-t">${fmt(p.timeMs)}</span></li>
  `).join('');
  qs('#slowest-list').innerHTML = slowest.map(p => `
    <li><span class="prob-q">${p.question}</span><span class="prob-t">${fmt(p.timeMs)}</span></li>
  `).join('');

  showScreen('screen-results');
}

qs('#btn-play-again').addEventListener('click', () => startGame(currentId));
qs('#btn-back-home').addEventListener('click', () => { game = null; returnTo(); });
qs('#btn-view-records').addEventListener('click', () => renderRecords(currentId));

// ─── RECORDS SCREEN ──────────────────────────────────────────────────────────

function renderRecords(preselect = null) {
  const select = qs('#records-select');
  select.innerHTML = generators.map(g => `
    <option value="${g.id}"${g.id === preselect ? ' selected' : ''}>${g.operation}: ${g.name}</option>
  `).join('');

  renderRecordsContent(preselect ?? generators[0].id);
  showScreen('screen-records');

  const fresh = select.cloneNode(true);
  select.parentNode.replaceChild(fresh, select);
  fresh.addEventListener('change', e => renderRecordsContent(e.target.value));
}

function renderRecordsContent(genId) {
  const rec = getRecords(genId);
  const el  = qs('#records-content');

  if (!rec?.best) {
    el.innerHTML = `<p style="color:var(--muted);text-align:center;padding:2rem">No runs recorded yet.</p>`;
    return;
  }

  const { best, runs } = rec;
  el.innerHTML = `
    <div class="record-best-card">
      <div class="record-best-label">Personal Best</div>
      <div class="record-best-row">
        <div>
          <div class="record-best-time">${fmt(best.totalMs)}</div>
          <div class="record-best-avg">${fmt(best.avgMs)} per problem</div>
        </div>
        <div class="record-best-stars">${starsHtml(best.stars)}</div>
      </div>
    </div>
    <table class="runs-table">
      <thead>
        <tr><th>Date</th><th>Total</th><th>Avg / prob</th><th>Stars</th></tr>
      </thead>
      <tbody>
        ${runs.map(r => `
          <tr>
            <td>${new Date(r.date).toLocaleDateString()}</td>
            <td>${fmt(r.totalMs)}</td>
            <td>${fmt(r.avgMs)}</td>
            <td style="color:var(--star)">${'★'.repeat(r.stars)}${'<span style="color:var(--star-empty)">★</span>'.repeat(5 - r.stars)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

qs('#btn-back-from-records').addEventListener('click', () => renderHome());

// ─── Boot ────────────────────────────────────────────────────────────────────

renderHome();
