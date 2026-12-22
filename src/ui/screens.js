import {
  BUILDINGS,
  CHARACTERS,
  ENDINGS,
  GAME_TAGLINE,
  GAME_TITLE,
  MODES,
  PRIORITY_META,
  TASK_BUILDINGS,
  TASK_CATEGORY_META,
} from '../core/constants.js';
import { formatClockMMSS } from '../core/state.js';
import { clearLeaderboard, getLeaderboard, getProgress } from '../core/storage.js';
import { generateStudyQuestion } from '../ai/challenges.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function colorHex(num) {
  return `#${Number(num).toString(16).padStart(6, '0')}`;
}

export function renderMainMenu(
  root,
  state,
  {
    onStartSelect,
    onOpenPlanner,
    onInstructions,
    onLeaderboard,
    onModeChange,
    onCustomMinutesChange,
    onToggleMute,
    muted,
    taskCount = 8,
  }
) {
  const progress = getProgress();
  const aiBadge = state.geminiStatus.configured
    ? `<span class="badge-pill badge-live">● GEMINI AI LIVE</span>`
    : `<span class="badge-pill badge-offline">● OFFLINE EVENTS READY</span>`;

  const customMinutes = Math.max(1, Math.round((state.customDurationSec || 300) / 60));

  const wrap = document.createElement('div');
  wrap.className = 'screen-overlay menu-overlay';
  wrap.innerHTML = `
    <div class="menu-panel">
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <span class="badge-pill">🎓 3D CAMPUS SURVIVAL</span>
        ${aiBadge}
      </div>
      <h1 class="hero-title">
        DEADLINE
        <span>DASH</span>
      </h1>
      <p class="hero-tagline">${GAME_TAGLINE}</p>
      <p class="hero-sub">
        Assign your own tasks &amp; time limits to each campus block, pick a student hero, follow the
        3D labels &amp; map, dodge distractions, and survive until the timer hits zero!
      </p>

      <div class="time-picker-block">
        <span class="mini-eyebrow">⏱ CHOOSE TOTAL SESSION TIME LIMIT</span>
        <div class="mode-toggle" role="group" aria-label="Session Time Limit">
          ${Object.values(MODES)
            .map(
              (m) => `
            <button class="mode-btn ${state.modeId === m.id ? 'active' : ''}" data-mode="${m.id}" title="${m.desc}">
              ${m.label}
            </button>`
            )
            .join('')}
        </div>
        ${
          state.modeId === 'custom'
            ? `<div class="custom-time-row">
                <label for="menu-custom-min">Custom Minutes (1–30):</label>
                <input id="menu-custom-min" class="text-input input-compact" type="number" min="1" max="30" step="1" value="${customMinutes}" />
                <span class="modal-sub">(${customMinutes * 60}s total)</span>
              </div>`
            : `<span class="modal-sub" style="font-size:0.78rem;">${MODES[state.modeId]?.desc || ''} — or click <strong>Custom</strong> to enter any minute limit.</span>`
        }
      </div>

      <div class="menu-actions">
        <button class="btn btn-primary btn-lg" id="btn-start">▶ Start Game</button>
        <button class="btn btn-emerald" id="btn-planner">📝 Assign Tasks (${taskCount})</button>
        <button class="btn btn-secondary" id="btn-instructions">📖 Guide &amp; Features</button>
        <button class="btn btn-secondary" id="btn-leaderboard">🏆 Leaderboard</button>
        <button class="btn btn-secondary" id="btn-menu-mute">${muted ? '🔇 Muted' : '🔊 Sound'}</button>
      </div>

      <div class="menu-footer-meta">
        <span>🏅 Best Score: <strong>${progress.bestScore || 0}</strong></span>
        <span>🎮 Runs Played: <strong>${progress.gamesPlayed || 0}</strong></span>
        <span>✅ Tasks Cleared: <strong>${progress.totalTasksDone || 0}</strong></span>
      </div>
    </div>
  `;

  wrap.querySelector('#btn-start').addEventListener('click', onStartSelect);
  wrap.querySelector('#btn-planner').addEventListener('click', onOpenPlanner);
  wrap.querySelector('#btn-instructions').addEventListener('click', onInstructions);
  wrap.querySelector('#btn-leaderboard').addEventListener('click', onLeaderboard);
  wrap.querySelector('#btn-menu-mute').addEventListener('click', onToggleMute);
  wrap.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => onModeChange(btn.dataset.mode));
  });
  const minInput = wrap.querySelector('#menu-custom-min');
  if (minInput) {
    minInput.addEventListener('change', () => {
      const val = Math.max(1, Math.min(30, Math.round(Number(minInput.value) || 5)));
      minInput.value = val;
      onCustomMinutesChange(val * 60);
    });
  }

  root.innerHTML = '';
  root.appendChild(wrap);
}

/**
 * Full-screen Instructions & Features modal with 3 clear tabs.
 */
export function renderInstructions(root, { onBack, onStartSelect, isOverlay = false }) {
  let activeTab = 'howto';
  const wrap = isOverlay ? mountModalOverlay(root) : document.createElement('div');
  if (!isOverlay) wrap.className = 'screen-overlay';

  const draw = () => {
    wrap.innerHTML = `
      <div class="modal-card modal-wide glass-card">
        <div class="modal-top-row">
          <div>
            <h2>📖 ${GAME_TITLE} — Guide &amp; Features</h2>
            <p class="modal-sub">Everything you can do inside the game, step by step.</p>
          </div>
          <button class="btn btn-secondary btn-sm" id="btn-close-instr">✕ Close</button>
        </div>

        <div class="tab-bar">
          <button class="tab-btn ${activeTab === 'howto' ? 'active' : ''}" data-tab="howto">1. How to Play</button>
          <button class="tab-btn ${activeTab === 'features' ? 'active' : ''}" data-tab="features">2. All Features</button>
          <button class="tab-btn ${activeTab === 'controls' ? 'active' : ''}" data-tab="controls">3. Controls &amp; Endings</button>
        </div>

        ${
          activeTab === 'howto'
            ? `
          <div class="steps-grid">
            <div class="step-card"><span class="step-num">1</span><div><h3>Set Your Time Limit</h3><p>Pick <strong>Quick (3 min)</strong>, <strong>Standard (5 min)</strong>, <strong>Extended (8 min)</strong>, or <strong>Custom</strong> (1–30 minutes) right on the Main Menu.</p></div></div>
            <div class="step-card"><span class="step-num">2</span><div><h3>Assign Tasks to Each Block</h3><p>Open <strong>📝 Assign Tasks</strong> (or press <kbd>Tab</kbd> in-game) to add your own tasks to the <strong>Library, Computer Lab, Examination Hall, or Project Room</strong> — each with its own priority &amp; custom time limit.</p></div></div>
            <div class="step-card"><span class="step-num">3</span><div><h3>Pick Your Student Hero</h3><p>Choose Aria, Leo, Maya, or Zain — each has a live 3D preview and unique speed, focus, coding, or rest bonuses.</p></div></div>
            <div class="step-card"><span class="step-num">4</span><div><h3>Follow Names, Arrow &amp; Map</h3><p>Every building displays a <strong>floating 3D nameplate</strong> visible from any angle. Follow the golden arrow at your feet or press <kbd>M</kbd> for the full labeled Campus Map.</p></div></div>
            <div class="step-card"><span class="step-num">5</span><div><h3>Complete Tasks Before They Expire</h3><p>Walk into the glowing ring at a building and press <kbd>E</kbd>. Rapid-click the progress bar and answer the <strong>Bonus Quick Check</strong> for +40% progress &amp; +75 pts!</p></div></div>
            <div class="step-card"><span class="step-num">6</span><div><h3>Recharge &amp; Dodge Distractions</h3><p>Avoid roaming friends &amp; pink social-media pings. Grab glowing coffee/snacks or visit the <strong>☕ Rest Area Café</strong> to restore Energy &amp; Focus before time runs out.</p></div></div>
          </div>`
            : activeTab === 'features'
              ? `
          <div class="instr-grid">
            <div class="instr-box">
              <h3>📝 Custom Task Planner</h3>
              <p>Create, edit, delete, and assign custom tasks to any campus block with your own exact time limit (seconds or minutes) — saved in your browser automatically.</p>
            </div>
            <div class="instr-box">
              <h3>🗺️ Live Campus Map &amp; Labels</h3>
              <p>Always-facing 3D building nameplates show live pending counts above every block, paired with a high-contrast mini-map and clickable full-screen map (<kbd>M</kbd>).</p>
            </div>
            <div class="instr-box">
              <h3>⏱ Flexible Time Limits</h3>
              <p>Set both your <strong>overall session limit</strong> (3 / 5 / 8 / Custom 1–30 min) and <strong>individual deadlines per task</strong>.</p>
            </div>
            <div class="instr-box">
              <h3>🤖 AI Dilemma Popups</h3>
              <p>Dynamic student-life challenges (battery emergencies, teammate SOS, pop quizzes, Wi-Fi crashes) powered by Gemini API or the 12-card offline deck.</p>
            </div>
            <div class="instr-box">
              <h3>⚡ Survival &amp; Combo System</h3>
              <p>Balance Energy, Focus, sprint stamina, caffeine boosts, coffee/snack pickups, Rest Café options, and up to <strong>x5 score combos</strong>.</p>
            </div>
            <div class="instr-box">
              <h3>🏆 Leaderboard &amp; 3D Campus</h3>
              <p>LocalStorage saves your top scores, runs played, tasks cleared, and custom task schedule. Features dynamic morning-to-twilight campus lighting &amp; procedural audio!</p>
            </div>
          </div>`
              : `
          <div class="instr-grid">
            <div class="instr-box">
              <h3>🎮 Keyboard &amp; Mouse Controls</h3>
              <ul>
                <li><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> / Arrows — Move</li>
                <li><kbd>Shift</kbd> — Sprint (faster, uses Energy)</li>
                <li><kbd>E</kbd> — Interact with building / Café</li>
                <li><kbd>Tab</kbd> — Task Dashboard &amp; Add Task</li>
                <li><kbd>M</kbd> — Full Interactive Campus Map</li>
                <li><kbd>H</kbd> — Open this Guide anytime</li>
                <li><kbd>Mouse Drag</kbd> / <kbd>Q</kbd> <kbd>R</kbd> — Rotate camera</li>
                <li><kbd>Scroll</kbd> — Zoom • <kbd>Esc</kbd> — Pause</li>
              </ul>
            </div>
            <div class="instr-box">
              <h3>🏆 Three Possible Endings</h3>
              <ul>
                <li><strong style="color:#34d399;">SURVIVOR:</strong> Complete 75%+ of your assigned tasks (or 100% early for a huge time bonus!).</li>
                <li><strong style="color:#fbbf24;">BARELY SURVIVED:</strong> Complete 35%–74% before the session timer reaches zero.</li>
                <li><strong style="color:#fb7185;">DEADLINE DISASTER:</strong> Under 35% completed or Energy hits 0 on campus.</li>
              </ul>
            </div>
          </div>`
        }

        <div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-secondary" id="btn-back-menu">${isOverlay ? 'Resume Game' : '← Main Menu'}</button>
          ${!isOverlay && onStartSelect ? `<button class="btn btn-primary" id="btn-instr-play">Choose Character →</button>` : ''}
        </div>
      </div>
    `;

    wrap.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        draw();
      });
    });
    wrap.querySelector('#btn-close-instr').addEventListener('click', onBack);
    wrap.querySelector('#btn-back-menu').addEventListener('click', onBack);
    const playBtn = wrap.querySelector('#btn-instr-play');
    if (playBtn && onStartSelect) playBtn.addEventListener('click', onStartSelect);
  };

  draw();

  if (!isOverlay) {
    root.innerHTML = '';
    root.appendChild(wrap);
  }
}

/**
 * User Task & Study Question Planner:
 * Clear 2-column builder with Real-Time Preview Card, MCQ or Short-Answer questions,
 * helpful study explanation, ✨ Auto-Suggest Question helper, and Edit/Delete per block.
 */
export function renderTaskPlannerModal(
  root,
  {
    plans,
    onAdd,
    onUpdate = null,
    onDelete,
    onResetDefaults,
    onClose,
    isMidGame = false,
    totalDurationSec = 300,
    onTotalDurationChange = null,
  }
) {
  const wrap = isMidGame ? mountModalOverlay(root) : document.createElement('div');
  if (!isMidGame) wrap.className = 'screen-overlay';

  let editingId = null;
  let selectedBlock = 'library';
  let titleVal = '';
  let descVal = '';
  let priorityVal = 'high';
  let timeLimitSec = 120;

  let qMode = 'reading'; // 'mcq' | 'short' | 'descriptive' | 'reading'
  let qText = '';
  let optA = '';
  let optB = '';
  let optC = '';
  let correctIdx = 0;
  let shortAns = '';
  let descKeywords = '';
  let descModelAnswer = '';
  let descMinWords = 10;
  let readTitle = '';
  let readPassage = '';
  let readKeyPoints = '';
  let explanationVal = '';
  let isGeneratingQ = false;
  let statusMsg = '';

  const resetFormFields = () => {
    editingId = null;
    titleVal = '';
    descVal = '';
    priorityVal = 'high';
    timeLimitSec = 120;
    qMode = selectedBlock === 'library' ? 'reading' : 'mcq';
    qText = '';
    optA = '';
    optB = '';
    optC = '';
    correctIdx = 0;
    shortAns = '';
    descKeywords = '';
    descModelAnswer = '';
    descMinWords = 10;
    readTitle = '';
    readPassage = '';
    readKeyPoints = '';
    explanationVal = '';
    statusMsg = '';
  };

  const loadPlanIntoForm = (p) => {
    editingId = p.id;
    selectedBlock = p.buildingId || 'library';
    titleVal = p.title || '';
    descVal = p.prompt || '';
    priorityVal = p.priority || 'high';
    timeLimitSec = Number(p.timeLimitSec) || 120;
    const q = p.quiz || {};
    qMode = ['mcq', 'short', 'descriptive', 'reading'].includes(q.mode) ? q.mode : 'mcq';
    qText = q.question || '';
    optA = q.options?.[0] || '';
    optB = q.options?.[1] || '';
    optC = q.options?.[2] || '';
    correctIdx = Number(q.correct) || 0;
    shortAns = q.answer || '';
    descKeywords = Array.isArray(q.keywords) ? q.keywords.join(', ') : '';
    descModelAnswer = q.modelAnswer || '';
    descMinWords = Number(q.minWords) || 10;
    readTitle = q.title || '';
    readPassage = q.passage || '';
    readKeyPoints = Array.isArray(q.keyPoints) ? q.keyPoints.join('\n') : '';
    explanationVal = q.explanation || '';
    statusMsg = `Editing "${p.title}" — click Save Task Changes below.`;
  };

  const updateLivePreview = () => {
    const pv = wrap.querySelector('#planner-live-preview');
    if (!pv) return;
    const b = TASK_BUILDINGS.find((x) => x.id === selectedBlock) || TASK_BUILDINGS[0];
    const prio = PRIORITY_META[priorityVal] || PRIORITY_META.high;
    const displayTitle = titleVal.trim() || 'Your Task Title';

    let previewBody = '';
    if (qMode === 'reading') {
      const pts = readKeyPoints
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      previewBody = `
        <div class="pv-qlabel">📖 LIBRARY READING CONTEXT (NO QUIZ)</div>
        <div class="pv-qtext">${escapeHtml(readTitle.trim() || displayTitle)}</div>
        <div class="pv-passage">${escapeHtml(
          readPassage.trim() || 'Paste your study notes or reading passage here so you can read & check off key concepts inside the Library.'
        )}</div>
        <div class="pv-opts">
          ${(pts.length ? pts : ['Key takeaway 1', 'Key takeaway 2'])
            .slice(0, 4)
            .map((pt) => `<div class="pv-opt pv-correct">☑ ${escapeHtml(pt)}</div>`)
            .join('')}
        </div>`;
    } else if (qMode === 'descriptive') {
      const kws = descKeywords
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      previewBody = `
        <div class="pv-qlabel">✍️ DESCRIPTIVE ANSWER (${Math.max(4, descMinWords)}+ WORDS)</div>
        <div class="pv-qtext">${escapeHtml(qText.trim() || 'Your descriptive question prompt appears here.')}</div>
        <div class="pv-opt">Multi-line answer box with live word counter &amp; instant keyword checks!</div>
        ${
          kws.length
            ? `<div style="display:flex;gap:5px;flex-wrap:wrap;">${kws
                .map((k) => `<span class="kw-chip">${escapeHtml(k)}</span>`)
                .join('')}</div>`
            : ''
        }
        ${
          descModelAnswer.trim()
            ? `<div class="pv-exp">📋 <strong>Sample Answer:</strong> ${escapeHtml(descModelAnswer.trim().slice(0, 120))}</div>`
            : ''
        }`;
    } else if (qMode === 'short') {
      previewBody = `
        <div class="pv-qlabel">⚡ FLASHCARD / SHORT ANSWER</div>
        <div class="pv-qtext">${escapeHtml(qText.trim() || 'Your study question will appear here in real time!')}</div>
        <div class="pv-opt pv-correct">Expected Answer: <strong>${escapeHtml(shortAns.trim() || '(your answer)')}</strong></div>`;
    } else {
      const opts = [optA.trim() || 'Option A', optB.trim() || 'Option B', optC.trim() || 'Option C'];
      previewBody = `
        <div class="pv-qlabel">❓ MULTIPLE CHOICE (A / B / C)</div>
        <div class="pv-qtext">${escapeHtml(qText.trim() || 'Your study question will appear here in real time!')}</div>
        <div class="pv-opts">
          ${opts
            .map(
              (o, i) => `<div class="pv-opt ${i === correctIdx ? 'pv-correct' : ''}">
                <strong>${['A', 'B', 'C'][i]}.</strong> ${escapeHtml(o)} ${i === correctIdx ? '✓' : ''}
              </div>`
            )
            .join('')}
        </div>`;
    }

    pv.innerHTML = `
      <div class="pv-head">
        <span class="badge-pill" style="border-color:${b.hex};color:#fff;">${b.icon} ${b.name}</span>
        <span class="tracker-prio ${prio.badgeClass}">${prio.label}</span>
      </div>
      <div class="pv-title">${escapeHtml(displayTitle)}</div>
      <div class="pv-meta">
        <span>⏱ ${formatClockMMSS(Math.max(20, Number(timeLimitSec) || 120))} limit</span>
        <span>🏆 +${prio.reward} pts (+100 bonus)</span>
      </div>
      <div class="pv-qbox">
        ${previewBody}
        ${
          explanationVal.trim()
            ? `<div class="pv-exp">💡 <strong>Study Tip:</strong> ${escapeHtml(explanationVal.trim())}</div>`
            : ''
        }
      </div>
    `;
  };

  const draw = () => {
    wrap.innerHTML = `
      <div class="modal-card modal-wide glass-card" style="width:min(1040px,100%);">
        <div class="modal-top-row">
          <div>
            <h2>📝 Assign Tasks &amp; Study Questions</h2>
            <p class="modal-sub">
              ${
                isMidGame
                  ? 'Add a live custom task + question directly to any campus block!'
                  : 'Assign clear tasks, time limits, and helpful questions to each campus block — with instant live preview.'
              }
            </p>
          </div>
          <button class="btn btn-secondary btn-sm" id="btn-pl-close">✕ ${isMidGame ? 'Resume' : 'Done'}</button>
        </div>

        ${
          !isMidGame && onTotalDurationChange
            ? `
          <div class="planner-total-bar">
            <span><strong>⏱ Overall Game Time Limit:</strong></span>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <input id="pl-total-min" class="text-input input-compact" type="number" min="1" max="30" value="${Math.max(
                1,
                Math.round(totalDurationSec / 60)
              )}" />
              <span class="modal-sub">minutes (${totalDurationSec}s total)</span>
            </div>
          </div>`
            : ''
        }

        <div class="planner-split">
          <form class="planner-form" id="planner-form">
            ${statusMsg ? `<div class="planner-status">${escapeHtml(statusMsg)}</div>` : ''}

            <div class="planner-step-tag">1. TASK DETAILS &amp; BLOCK</div>
            <div class="planner-form-grid">
              <div class="name-field">
                <label for="pl-block">Campus Block</label>
                <select id="pl-block" class="text-input">
                  ${TASK_BUILDINGS.map(
                    (b) => `<option value="${b.id}" ${selectedBlock === b.id ? 'selected' : ''}>${b.icon} ${b.name}</option>`
                  ).join('')}
                </select>
              </div>
              <div class="name-field">
                <label for="pl-title">Task Title *</label>
                <input id="pl-title" class="text-input" type="text" maxlength="44" required value="${escapeHtml(titleVal)}" placeholder="e.g., Binary Search Practice" />
              </div>
              <div class="name-field">
                <label for="pl-priority">Priority &amp; Reward</label>
                <select id="pl-priority" class="text-input">
                  <option value="critical" ${priorityVal === 'critical' ? 'selected' : ''}>CRITICAL (+280 pts)</option>
                  <option value="high" ${priorityVal === 'high' ? 'selected' : ''}>HIGH (+220 pts)</option>
                  <option value="medium" ${priorityVal === 'medium' ? 'selected' : ''}>MEDIUM (+175 pts)</option>
                </select>
              </div>
              <div class="name-field">
                <label for="pl-limit">Time Limit (sec)</label>
                <div style="display:flex;gap:5px;">
                  <input id="pl-limit" class="text-input" style="flex:1;min-width:72px;" type="number" min="20" max="1800" step="10" value="${timeLimitSec}" />
                  <button type="button" class="btn btn-secondary btn-sm preset-t" data-sec="60">1m</button>
                  <button type="button" class="btn btn-secondary btn-sm preset-t" data-sec="120">2m</button>
                  <button type="button" class="btn btn-secondary btn-sm preset-t" data-sec="180">3m</button>
                </div>
              </div>
            </div>

            <div class="name-field">
              <label for="pl-desc">Short Task Note (optional)</label>
              <input id="pl-desc" class="text-input" type="text" maxlength="100" value="${escapeHtml(descVal)}" placeholder="e.g., Revise time complexity & solve 3 problems" />
            </div>

            <div class="planner-step-head">
              <span class="planner-step-tag">2. CHOOSE ACTIVITY MODE (STUDY, DESCRIPTIVE, MCQ OR SHORT)</span>
              ${
                qMode !== 'reading'
                  ? `<button type="button" class="btn btn-secondary btn-sm" id="btn-ai-suggest" ${isGeneratingQ ? 'disabled' : ''}>
                      ${isGeneratingQ ? '⏳ Generating...' : '✨ Auto-Suggest Question'}
                    </button>`
                  : `<span class="badge-pill badge-live" style="font-size:0.65rem;padding:3px 9px;">NO QUIZ • READ CONTEXT</span>`
              }
            </div>

            <div class="qmode-toggle" style="flex-wrap:wrap;">
              <button type="button" class="mode-btn ${qMode === 'reading' ? 'active' : ''}" data-qmode="reading">📖 Reading Context</button>
              <button type="button" class="mode-btn ${qMode === 'descriptive' ? 'active' : ''}" data-qmode="descriptive">✍️ Descriptive Answer</button>
              <button type="button" class="mode-btn ${qMode === 'mcq' ? 'active' : ''}" data-qmode="mcq">🔘 MCQ (A/B/C)</button>
              <button type="button" class="mode-btn ${qMode === 'short' ? 'active' : ''}" data-qmode="short">⚡ Short Answer</button>
            </div>

            ${
              qMode === 'reading'
                ? `
              <div class="name-field">
                <label for="pl-read-title">Reading Passage Title</label>
                <input id="pl-read-title" class="text-input" type="text" maxlength="80" value="${escapeHtml(readTitle)}" placeholder="e.g., How TCP Differs from UDP" />
              </div>
              <div class="name-field">
                <label for="pl-read-passage">Reading Context / Study Passage *</label>
                <textarea id="pl-read-passage" class="text-input textarea-box" rows="3" maxlength="800" placeholder="Paste or type the paragraph to read in the Library...">${escapeHtml(readPassage)}</textarea>
              </div>
              <div class="name-field">
                <label for="pl-read-points">Key Ideas to Spot (one per line — player checks them while reading!)</label>
                <textarea id="pl-read-points" class="text-input textarea-box" rows="2" maxlength="400" placeholder="Main idea 1&#10;Main idea 2&#10;Main idea 3">${escapeHtml(readKeyPoints)}</textarea>
              </div>`
                : `
              <div class="name-field">
                <label for="pl-question">Question to Ask the Player *</label>
                <input id="pl-question" class="text-input" type="text" maxlength="160" value="${escapeHtml(qText)}" placeholder="e.g., Explain how Binary Search achieves O(log n)..." />
              </div>

              ${
                qMode === 'mcq'
                  ? `
                <div class="mcq-builder-grid">
                  ${[
                    { id: 'pl-opt-a', label: 'A', val: optA, idx: 0 },
                    { id: 'pl-opt-b', label: 'B', val: optB, idx: 1 },
                    { id: 'pl-opt-c', label: 'C', val: optC, idx: 2 },
                  ]
                    .map(
                      (o) => `
                    <div class="mcq-row ${correctIdx === o.idx ? 'is-correct' : ''}">
                      <label class="mcq-radio" title="Mark as correct answer">
                        <input type="radio" name="correct-opt" value="${o.idx}" ${correctIdx === o.idx ? 'checked' : ''} />
                        <span>${o.label}</span>
                      </label>
                      <input id="${o.id}" class="text-input" style="flex:1;padding:8px 10px;font-size:0.86rem;" type="text" maxlength="60" value="${escapeHtml(o.val)}" placeholder="Answer choice ${o.label}" />
                    </div>`
                    )
                    .join('')}
                </div>`
                  : qMode === 'descriptive'
                    ? `
                <div class="planner-form-grid">
                  <div class="name-field">
                    <label for="pl-desc-kw">Key Terms to Check (comma-separated)</label>
                    <input id="pl-desc-kw" class="text-input" type="text" maxlength="140" value="${escapeHtml(descKeywords)}" placeholder="e.g., sorted, middle, half, log" />
                  </div>
                  <div class="name-field">
                    <label for="pl-desc-min">Minimum Word Count</label>
                    <input id="pl-desc-min" class="text-input" type="number" min="4" max="120" value="${descMinWords}" />
                  </div>
                </div>
                <div class="name-field">
                  <label for="pl-desc-model">Model / Sample Descriptive Answer (shown after submitting)</label>
                  <textarea id="pl-desc-model" class="text-input textarea-box" rows="2" maxlength="450" placeholder="Write the ideal answer so you can compare and learn!">${escapeHtml(descModelAnswer)}</textarea>
                </div>`
                    : `
                <div class="name-field">
                  <label for="pl-short-ans">Correct Answer / Keyword</label>
                  <input id="pl-short-ans" class="text-input" type="text" maxlength="60" value="${escapeHtml(shortAns)}" placeholder="e.g., O(log n)" />
                </div>`
              }`
            }

            <div class="name-field">
              <label for="pl-explanation">💡 Helpful Explanation / Study Tip (shown after answering)</label>
              <input id="pl-explanation" class="text-input" type="text" maxlength="160" value="${escapeHtml(explanationVal)}" placeholder="e.g., Binary search halves the array every step -> O(log n)." />
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:4px;">
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${editingId ? `<button type="button" class="btn btn-secondary btn-sm" id="btn-pl-cancel-edit">Cancel Edit</button>` : ''}
                ${!isMidGame ? `<button type="button" class="btn btn-danger btn-sm" id="btn-pl-reset">↺ Reset Defaults</button>` : ''}
              </div>
              <button type="submit" class="btn btn-emerald">
                ${editingId ? '💾 Save Task Changes' : '＋ Assign Task & Question'}
              </button>
            </div>
          </form>

          <!-- Real-Time Preview Panel -->
          <div class="planner-preview-col">
            <div class="planner-step-tag" style="margin-bottom:8px;">LIVE IN-GAME PREVIEW</div>
            <div class="preview-card" id="planner-live-preview"></div>
            <p class="modal-sub" style="font-size:0.78rem;margin-top:8px;line-height:1.45;">
              💡 <strong>Why this helps:</strong> Answering your assigned question right inside the building gives
              <strong>+55% progress</strong>, <strong>+100 bonus pts</strong>, <strong>+8 Focus</strong>, and shows
              your study explanation immediately. Missed questions reveal the right answer so you still learn!
            </p>
          </div>
        </div>

        <div>
          <div style="font-size:0.78rem;letter-spacing:0.08em;font-weight:800;color:#c084fc;margin-bottom:8px;">
            ASSIGNED TASKS BY BLOCK (${plans.length} TOTAL — CLICK ✏️ TO EDIT QUESTION)
          </div>
          <div class="planner-blocks-grid">
            ${TASK_BUILDINGS.map((b) => {
              const blockTasks = plans.filter((p) => p.buildingId === b.id);
              return `
                <div class="planner-block-col" style="border-top:3px solid ${b.hex};">
                  <div class="planner-block-head">
                    <strong>${b.icon} ${b.name}</strong>
                    <span class="modal-sub">${blockTasks.length}</span>
                  </div>
                  ${
                    blockTasks.length
                      ? blockTasks
                          .map(
                            (t) => `
                        <div class="planner-task-row ${editingId === t.id ? 'editing' : ''}">
                          <div style="min-width:0;flex:1;">
                            <div class="planner-task-title">${escapeHtml(t.title)}</div>
                            <div class="planner-task-meta">
                              <span class="tracker-prio ${(PRIORITY_META[t.priority] || PRIORITY_META.medium).badgeClass}">${(t.priority || 'medium').toUpperCase()}</span>
                              <span>⏱ ${formatClockMMSS(t.timeLimitSec || 120)}</span>
                              ${
                                t.quiz?.mode === 'reading'
                                  ? `<span title="Library Reading Context">📖READ</span>`
                                  : t.quiz?.mode === 'descriptive'
                                    ? `<span title="Descriptive Answer">✍️DESC</span>`
                                    : t.quiz?.mode === 'short'
                                      ? `<span title="Short Answer">⚡SHORT</span>`
                                      : t.quiz?.question
                                        ? `<span title="${escapeHtml(t.quiz.question)}">🔘MCQ</span>`
                                        : ''
                              }
                            </div>
                          </div>
                          <div style="display:flex;gap:4px;">
                            <button type="button" class="icon-btn btn-del-task" data-edit="${t.id}" title="Edit task & question">✏️</button>
                            ${
                              onDelete
                                ? `<button type="button" class="icon-btn btn-del-task" data-del="${t.id}" title="Remove task">🗑</button>`
                                : ''
                            }
                          </div>
                        </div>`
                          )
                          .join('')
                      : `<p class="modal-sub" style="font-size:0.78rem;padding:8px 0;">No tasks assigned yet.</p>`
                  }
                </div>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;

    updateLivePreview();

    wrap.querySelector('#btn-pl-close').addEventListener('click', onClose);
    const totalInput = wrap.querySelector('#pl-total-min');
    if (totalInput && onTotalDurationChange) {
      totalInput.addEventListener('change', () => {
        const mins = Math.max(1, Math.min(30, Math.round(Number(totalInput.value) || 5)));
        totalDurationSec = mins * 60;
        onTotalDurationChange(totalDurationSec);
        draw();
      });
    }

    const blockSel = wrap.querySelector('#pl-block');
    const titleInput = wrap.querySelector('#pl-title');
    const prioSel = wrap.querySelector('#pl-priority');
    const limitInput = wrap.querySelector('#pl-limit');
    const descInput = wrap.querySelector('#pl-desc');
    const qInput = wrap.querySelector('#pl-question');
    const expInput = wrap.querySelector('#pl-explanation');

    blockSel.addEventListener('change', () => {
      selectedBlock = blockSel.value;
      if (selectedBlock === 'library' && !editingId && qMode !== 'reading' && !qText.trim()) {
        qMode = 'reading';
        draw();
        return;
      }
      updateLivePreview();
    });
    titleInput.addEventListener('input', () => { titleVal = titleInput.value; updateLivePreview(); });
    prioSel.addEventListener('change', () => { priorityVal = prioSel.value; updateLivePreview(); });
    limitInput.addEventListener('input', () => { timeLimitSec = Number(limitInput.value) || 120; updateLivePreview(); });
    descInput.addEventListener('input', () => { descVal = descInput.value; });
    if (qInput) qInput.addEventListener('input', () => { qText = qInput.value; updateLivePreview(); });
    expInput.addEventListener('input', () => { explanationVal = expInput.value; updateLivePreview(); });

    wrap.querySelectorAll('.preset-t').forEach((btn) => {
      btn.addEventListener('click', () => {
        timeLimitSec = Number(btn.dataset.sec);
        limitInput.value = timeLimitSec;
        updateLivePreview();
      });
    });

    wrap.querySelectorAll('[data-qmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        qMode = btn.dataset.qmode;
        draw();
      });
    });

    if (qMode === 'reading') {
      const rt = wrap.querySelector('#pl-read-title');
      const rp = wrap.querySelector('#pl-read-passage');
      const rk = wrap.querySelector('#pl-read-points');
      rt.addEventListener('input', () => { readTitle = rt.value; updateLivePreview(); });
      rp.addEventListener('input', () => { readPassage = rp.value; updateLivePreview(); });
      rk.addEventListener('input', () => { readKeyPoints = rk.value; updateLivePreview(); });
    } else if (qMode === 'mcq') {
      const aEl = wrap.querySelector('#pl-opt-a');
      const bEl = wrap.querySelector('#pl-opt-b');
      const cEl = wrap.querySelector('#pl-opt-c');
      aEl.addEventListener('input', () => { optA = aEl.value; updateLivePreview(); });
      bEl.addEventListener('input', () => { optB = bEl.value; updateLivePreview(); });
      cEl.addEventListener('input', () => { optC = cEl.value; updateLivePreview(); });
      wrap.querySelectorAll('input[name="correct-opt"]').forEach((r) => {
        r.addEventListener('change', () => {
          correctIdx = Number(r.value);
          wrap.querySelectorAll('.mcq-row').forEach((row, idx) => row.classList.toggle('is-correct', idx === correctIdx));
          updateLivePreview();
        });
      });
    } else if (qMode === 'descriptive') {
      const kwEl = wrap.querySelector('#pl-desc-kw');
      const minEl = wrap.querySelector('#pl-desc-min');
      const modEl = wrap.querySelector('#pl-desc-model');
      kwEl.addEventListener('input', () => { descKeywords = kwEl.value; updateLivePreview(); });
      minEl.addEventListener('input', () => { descMinWords = Number(minEl.value) || 10; updateLivePreview(); });
      modEl.addEventListener('input', () => { descModelAnswer = modEl.value; updateLivePreview(); });
    } else {
      const sEl = wrap.querySelector('#pl-short-ans');
      sEl.addEventListener('input', () => { shortAns = sEl.value; updateLivePreview(); });
    }

    const aiBtn = wrap.querySelector('#btn-ai-suggest');
    if (aiBtn) {
      aiBtn.addEventListener('click', async () => {
        if (isGeneratingQ) return;
        isGeneratingQ = true;
        draw();
        const b = TASK_BUILDINGS.find((x) => x.id === selectedBlock) || TASK_BUILDINGS[0];
        const gen = await generateStudyQuestion({
          title: titleVal || `${b.name} Task`,
          buildingName: b.name,
          category: b.type,
          prompt: descVal,
        });
        isGeneratingQ = false;
        qMode = 'mcq';
        qText = gen.question;
        optA = gen.options[0] || '';
        optB = gen.options[1] || '';
        optC = gen.options[2] || '';
        correctIdx = Number(gen.correct) || 0;
        explanationVal = gen.explanation || '';
        statusMsg = gen.source === 'gemini' ? '✨ Generated by Gemini AI!' : '✨ Filled with a helpful starter question — customize freely!';
        draw();
      });
    }

    const cancelEditBtn = wrap.querySelector('#btn-pl-cancel-edit');
    if (cancelEditBtn) {
      cancelEditBtn.addEventListener('click', () => {
        resetFormFields();
        draw();
      });
    }

    wrap.querySelector('#planner-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const cleanTitle = titleInput.value.trim();
      if (!cleanTitle) return;
      const cleanLimit = Math.max(20, Math.min(1800, Math.round(Number(limitInput.value) || 120)));

      let quiz = null;
      if (qMode === 'reading') {
        const pts = readKeyPoints
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
        quiz = {
          mode: 'reading',
          title: readTitle.trim() || cleanTitle,
          passage:
            readPassage.trim() ||
            descInput.value.trim() ||
            `Read carefully about ${cleanTitle} and capture the core takeaways.`,
          keyPoints: pts.length ? pts : [`Main concept of ${cleanTitle}`, 'How it applies in practice'],
          explanation: explanationVal.trim() || `Nice reading focus on "${cleanTitle}"!`,
        };
      } else if (qMode === 'descriptive' && qText.trim()) {
        const kws = descKeywords
          .split(',')
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean);
        quiz = {
          mode: 'descriptive',
          question: qText.trim(),
          keywords: kws,
          minWords: Math.max(4, Math.min(120, Math.round(Number(descMinWords) || 10))),
          modelAnswer: descModelAnswer.trim() || explanationVal.trim() || '',
          explanation: explanationVal.trim() || 'Compare your response with the sample answer above.',
        };
      } else if (qText.trim()) {
        if (qMode === 'short' && shortAns.trim()) {
          quiz = {
            mode: 'short',
            question: qText.trim(),
            answer: shortAns.trim(),
            explanation: explanationVal.trim() || `Expected answer: ${shortAns.trim()}`,
          };
        } else if (qMode === 'mcq') {
          quiz = {
            mode: 'mcq',
            question: qText.trim(),
            options: [
              optA.trim() || 'Option A',
              optB.trim() || 'Option B',
              optC.trim() || 'Option C',
            ],
            correct: correctIdx,
            explanation: explanationVal.trim() || `Correct choice: ${[optA, optB, optC][correctIdx] || ['A', 'B', 'C'][correctIdx]}.`,
          };
        }
      }

      const planPayload = {
        id: editingId || `custom-${Date.now()}-${Math.floor(Math.random() * 999)}`,
        title: cleanTitle,
        buildingId: blockSel.value,
        priority: prioSel.value,
        timeLimitSec: cleanLimit,
        prompt: descInput.value.trim() || `Complete "${cleanTitle}" at this campus block.`,
        ...(quiz ? { quiz } : {}),
        isCustom: true,
      };

      if (editingId && onUpdate) {
        plans = onUpdate(planPayload);
        statusMsg = `✅ Updated "${cleanTitle}"!`;
      } else {
        onAdd(planPayload);
        plans = [...plans, planPayload];
        statusMsg = `✅ Assigned "${cleanTitle}" to block!`;
      }

      if (!isMidGame) {
        const keepMsg = statusMsg;
        resetFormFields();
        statusMsg = keepMsg;
        draw();
      }
    });

    const resetBtn = wrap.querySelector('#btn-pl-reset');
    if (resetBtn && onResetDefaults) {
      resetBtn.addEventListener('click', () => {
        plans = onResetDefaults();
        resetFormFields();
        draw();
      });
    }

    wrap.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = plans.find((p) => p.id === btn.dataset.edit);
        if (found) {
          loadPlanIntoForm(found);
          draw();
          wrap.querySelector('#planner-form').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    });

    wrap.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (onDelete) {
          if (editingId === btn.dataset.del) resetFormFields();
          plans = onDelete(btn.dataset.del);
          draw();
        }
      });
    });
  };

  draw();

  if (!isMidGame) {
    root.innerHTML = '';
    root.appendChild(wrap);
  }
}

/**
 * Full-Screen Interactive Campus Map Modal (M key or Map button)
 */
export function renderFullMapModal(root, state, playerPos, entities, { onTrackBuilding, onClose }) {
  const wrap = mountModalOverlay(root);

  const mapSize = 420;
  const scale = mapSize / 96;
  const toX = (wx) => mapSize / 2 + wx * scale;
  const toY = (wz) => mapSize / 2 + wz * scale;

  wrap.innerHTML = `
    <div class="modal-card modal-wide glass-card" style="width:min(920px,100%);">
      <div class="modal-top-row">
        <div>
          <h2>🗺️ Deadline University — Campus Map</h2>
          <p class="modal-sub">Click any building card on the right to aim your 3D golden waypointer arrow there!</p>
        </div>
        <button class="btn btn-secondary btn-sm" id="btn-map-close">✕ Resume [M]</button>
      </div>

      <div class="fullmap-layout">
        <div class="fullmap-canvas-wrap">
          <canvas id="fullmap-canvas" width="${mapSize}" height="${mapSize}"></canvas>
          <div class="minimap-legend" style="margin-top:8px;justify-content:center;">
            <span><i style="background:#a855f7;"></i>You (${state.character.name})</span>
            <span><i style="background:#fbbf24;"></i>Tracked Building</span>
            <span><i style="background:#f43f5e;"></i>Chatty Friends</span>
            <span><i style="background:#10b981;"></i>Coffee / Snacks</span>
          </div>
        </div>

        <div class="fullmap-directory">
          ${BUILDINGS.map((b) => {
            const pending = state.tasks
              .filter((t) => t.buildingId === b.id && t.status === 'active')
              .sort((a, b2) => a.deadlineAtElapsed - b2.deadlineAtElapsed);
            const isTracked = state.tasks.some(
              (t) => t.id === state.trackedTaskId && t.buildingId === b.id && t.status === 'active'
            );
            return `
              <button type="button" class="map-dir-card ${isTracked ? 'tracked' : ''}" data-map-b="${b.id}" style="border-left:4px solid ${b.hex};">
                <div class="map-dir-head">
                  <strong>${b.icon} ${b.name}</strong>
                  <span class="badge-pill" style="font-size:0.65rem;padding:2px 8px;">
                    ${b.id === 'rest' ? 'RECHARGE' : pending.length ? `${pending.length} PENDING` : 'CLEAR'}
                  </span>
                </div>
                <div class="modal-sub" style="font-size:0.78rem;">${b.role}</div>
                ${
                  pending.length
                    ? `<div class="map-dir-next">Next: <strong>${escapeHtml(pending[0].title)}</strong> (${formatClockMMSS(
                        Math.max(0, pending[0].deadlineAtElapsed - state.elapsed)
                      )} left)</div>`
                    : ''
                }
              </button>`;
          }).join('')}
        </div>
      </div>
    </div>
  `;

  // Render crisp full-resolution canvas map
  const ctx = wrap.querySelector('#fullmap-canvas').getContext('2d');
  ctx.fillStyle = '#0c1626';
  ctx.fillRect(0, 0, mapSize, mapSize);

  // Quad lawn
  ctx.fillStyle = 'rgba(22, 101, 52, 0.36)';
  ctx.beginPath();
  ctx.roundRect(22, 22, mapSize - 44, mapSize - 44, 18);
  ctx.fill();

  // Outer perimeter road
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 14;
  ctx.strokeRect(18, 18, mapSize - 36, mapSize - 36);

  // Walkways
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(toX(0), toY(36));
  ctx.lineTo(toX(0), toY(-32));
  ctx.moveTo(toX(-24), toY(-9.5));
  ctx.lineTo(toX(24), toY(-9.5));
  ctx.moveTo(toX(-22), toY(13));
  ctx.lineTo(toX(22), toY(13));
  ctx.stroke();

  // Compass rose
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 13px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▲ NORTH', mapSize / 2, 12);
  ctx.fillText('SOUTH (ENTRANCE)', mapSize / 2, mapSize - 12);

  // Fountain
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(toX(0), toY(0), 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 10px Inter, sans-serif';
  ctx.fillText('QUAD', toX(0), toY(0));

  // Friends & Pickups
  if (entities) {
    for (const f of entities.friends) {
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(toX(f.mesh.position.x), toY(f.mesh.position.z), 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const pk of entities.pickups) {
      if (!pk.active) continue;
      ctx.fillStyle = '#10b981';
      ctx.fillRect(toX(pk.mesh.position.x) - 4, toY(pk.mesh.position.z) - 4, 8, 8);
    }
  }

  // Tracked building
  const trackedTask = state.tasks.find((t) => t.id === state.trackedTaskId && t.status === 'active');

  for (const b of BUILDINGS) {
    const bx = toX(b.x);
    const by = toY(b.z);
    const bw = Math.max(106, b.w * scale);
    const bd = Math.max(54, b.d * scale);
    const isTracked = trackedTask?.buildingId === b.id;
    const pending = state.tasks.filter((t) => t.buildingId === b.id && t.status === 'active').length;

    ctx.fillStyle = b.hex;
    ctx.beginPath();
    ctx.roundRect(bx - bw / 2, by - bd / 2, bw, bd, 10);
    ctx.fill();

    if (isTracked) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    ctx.fillStyle = '#070b1a';
    ctx.font = 'bold 11px Fredoka, sans-serif';
    ctx.fillText(`${b.icon} ${b.shortName}`, bx, by - 7);
    ctx.font = 'bold 10px Inter, sans-serif';
    ctx.fillText(b.id === 'rest' ? 'REST AREA' : `${pending} TASK${pending === 1 ? '' : 'S'}`, bx, by + 10);
  }

  // Player dot + facing arrow
  const px = toX(playerPos.x);
  const py = toY(playerPos.z);
  const fx = px + Math.sin(playerPos.yaw) * 20;
  const fy = py + Math.cos(playerPos.yaw) * 20;
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(fx, fy);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(px, py, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a855f7';
  ctx.beginPath();
  ctx.arc(px, py, 6, 0, Math.PI * 2);
  ctx.fill();

  wrap.querySelector('#btn-map-close').addEventListener('click', onClose);
  wrap.querySelectorAll('[data-map-b]').forEach((btn) => {
    btn.addEventListener('click', () => onTrackBuilding(btn.dataset.mapB));
  });
}

export function renderLeaderboard(root, { onBack }) {
  const renderTable = (entries) => {
    if (!entries.length) {
      return `<p class="modal-sub" style="padding:20px;text-align:center;">No runs recorded yet. Start playing to claim #1!</p>`;
    }
    return `
      <table class="lb-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Student</th>
            <th>Character</th>
            <th>Tasks</th>
            <th>Score</th>
            <th>Ending</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          ${entries
            .map(
              (e, idx) => `
            <tr>
              <td class="lb-rank">${idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}</td>
              <td><strong>${escapeHtml(e.name)}</strong></td>
              <td>${escapeHtml(e.character)}</td>
              <td>${e.completed}/${e.total}</td>
              <td class="lb-score">${Number(e.score).toLocaleString()}</td>
              <td><span class="ending-tag ending-${escapeHtml(e.ending)}">${escapeHtml(
                e.ending === 'survivor' ? 'Survivor' : e.ending === 'barely' ? 'Barely' : 'Disaster'
              )}</span></td>
              <td style="color:#94a3b8;font-size:0.8rem;">${escapeHtml(e.date)}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    `;
  };

  const wrap = document.createElement('div');
  wrap.className = 'screen-overlay';
  wrap.innerHTML = `
    <div class="modal-card modal-wide glass-card">
      <div class="modal-top-row">
        <div>
          <h2>🏆 Campus Leaderboard</h2>
          <p class="modal-sub">Top student survival runs saved in your browser (LocalStorage).</p>
        </div>
        <button class="btn btn-secondary btn-sm" id="btn-lb-close">✕ Close</button>
      </div>
      <div id="lb-body">${renderTable(getLeaderboard())}</div>
      <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-danger btn-sm" id="btn-lb-clear">🗑 Clear Saved Scores</button>
        <button class="btn btn-primary" id="btn-lb-back">← Back to Menu</button>
      </div>
    </div>
  `;

  wrap.querySelector('#btn-lb-close').addEventListener('click', onBack);
  wrap.querySelector('#btn-lb-back').addEventListener('click', onBack);
  wrap.querySelector('#btn-lb-clear').addEventListener('click', () => {
    clearLeaderboard();
    wrap.querySelector('#lb-body').innerHTML = renderTable([]);
  });

  root.innerHTML = '';
  root.appendChild(wrap);
}

export function renderCharacterSelect(root, state, { onSelectChar, onNameChange, onOpenPlanner, onBegin, onBack }) {
  const wrap = document.createElement('div');
  wrap.className = 'screen-overlay select-overlay';
  wrap.innerHTML = `
    <div class="select-panel glass-card">
      <div class="panel-header">
        <h2>Pick Your Student</h2>
        <p>Each hero has a unique perk tailored to your survival strategy.</p>
      </div>

      <div class="name-field">
        <label for="player-name-input">Your Player Name</label>
        <input class="text-input" id="player-name-input" type="text" maxlength="18" value="${escapeHtml(
          state.playerName
        )}" placeholder="Enter name for leaderboard..." />
      </div>

      <div class="char-grid">
        ${CHARACTERS.map(
          (c) => `
          <div class="char-card ${state.character.id === c.id ? 'selected' : ''}" data-char="${c.id}">
            <div class="char-head">
              <div class="char-swatch" style="background:linear-gradient(135deg,${colorHex(
                c.colors.top
              )},${colorHex(c.colors.accent)});"></div>
              <div>
                <div class="char-name">${c.name}</div>
                <div class="char-role">${c.title}</div>
              </div>
            </div>
            <div class="char-perk">★ ${c.perkLabel}</div>
            <div class="mini-stats">
              <div class="mini-stat-row"><span>Speed</span><div class="mini-bar"><div style="width:${c.stats.speed}%"></div></div></div>
              <div class="mini-stat-row"><span>Focus</span><div class="mini-bar"><div style="width:${c.stats.focus}%"></div></div></div>
              <div class="mini-stat-row"><span>Stamina</span><div class="mini-bar"><div style="width:${c.stats.stamina}%"></div></div></div>
            </div>
          </div>`
        ).join('')}
      </div>

      <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;">
        <button class="btn btn-secondary" id="btn-sel-back">← Menu</button>
        <button class="btn btn-emerald btn-sm" id="btn-sel-planner">📝 Assign Tasks (${state.tasks.length})</button>
        <button class="btn btn-primary btn-lg" id="btn-sel-go">🚀 Enter Campus</button>
      </div>
    </div>
  `;

  wrap.querySelector('#player-name-input').addEventListener('input', (e) => {
    onNameChange(e.target.value);
  });
  wrap.querySelectorAll('.char-card').forEach((card) => {
    card.addEventListener('click', () => {
      wrap.querySelectorAll('.char-card').forEach((el) => el.classList.remove('selected'));
      card.classList.add('selected');
      onSelectChar(card.dataset.char);
    });
  });
  wrap.querySelector('#btn-sel-back').addEventListener('click', onBack);
  wrap.querySelector('#btn-sel-planner').addEventListener('click', onOpenPlanner);
  wrap.querySelector('#btn-sel-go').addEventListener('click', onBegin);

  root.innerHTML = '';
  root.appendChild(wrap);
}

/** Creates a modal overlay inside the playing screen without destroying the HUD */
export function mountModalOverlay(root, className = '') {
  const existing = root.querySelector('.active-modal-overlay');
  if (existing) existing.remove();
  const wrap = document.createElement('div');
  wrap.className = `screen-overlay active-modal-overlay ${className}`;
  root.appendChild(wrap);
  return wrap;
}

export function clearModalOverlay(root) {
  const existing = root.querySelector('.active-modal-overlay');
  if (existing) existing.remove();
}

export function renderTaskDashboardModal(root, state, { onTrack, onOpenAssignNew, onClose }) {
  const wrap = mountModalOverlay(root);
  const completed = state.tasks.filter((t) => t.status === 'completed').length;
  const missed = state.tasks.filter((t) => t.status === 'missed').length;

  wrap.innerHTML = `
    <div class="modal-card modal-wide glass-card">
      <div class="modal-top-row">
        <div>
          <h2>📋 Academic Task Dashboard</h2>
          <p class="modal-sub">
            ${completed} completed • ${state.tasks.length - completed - missed} active • ${missed} missed
            — Click <strong>Track</strong> to point your 3D waypointer!
          </p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-emerald btn-sm" id="btn-tasks-add">＋ Assign New Task</button>
          <button class="btn btn-secondary btn-sm" id="btn-tasks-close">✕ Resume</button>
        </div>
      </div>

      <div class="task-list">
        ${state.tasks
          .map((t) => {
            const cat = TASK_CATEGORY_META[t.category];
            const prio = PRIORITY_META[t.priority];
            const b = BUILDINGS.find((item) => item.id === t.buildingId);
            const dueIn = Math.max(0, t.deadlineAtElapsed - state.elapsed);
            const isTracked = t.id === state.trackedTaskId && t.status === 'active';

            return `
            <div class="task-card ${t.status} ${isTracked ? 'tracked' : ''}">
              <div class="task-card-head">
                <div class="task-card-title">${cat.icon} ${escapeHtml(t.title)}</div>
                <span class="tracker-prio ${prio.badgeClass}">
                  ${t.status === 'completed' ? 'DONE' : t.status === 'missed' ? 'MISSED' : prio.label}
                </span>
              </div>
              <div class="task-card-desc">${escapeHtml(t.prompt)}</div>
              <div class="task-card-meta">
                <span>🏛️ ${b?.name || 'Campus'}</span>
                <span>🏆 +${t.reward} pts</span>
                <span>⚡ -${t.energyCost} Energy</span>
                ${
                  t.status === 'active'
                    ? `<span class="${dueIn < 30 ? 'due-urgent' : ''}">⏱ ${formatClockMMSS(dueIn)} left</span>`
                    : ''
                }
              </div>
              ${
                t.status === 'active'
                  ? `<div class="task-card-actions">
                      <button class="btn ${isTracked ? 'btn-emerald' : 'btn-secondary'} btn-sm" data-track="${t.id}">
                        ${isTracked ? '✓ Tracking' : '🎯 Track Location'}
                      </button>
                    </div>`
                  : ''
              }
            </div>`;
          })
          .join('')}
      </div>
    </div>
  `;

  wrap.querySelector('#btn-tasks-close').addEventListener('click', onClose);
  wrap.querySelector('#btn-tasks-add').addEventListener('click', onOpenAssignNew);
  wrap.querySelectorAll('[data-track]').forEach((btn) => {
    btn.addEventListener('click', () => onTrack(btn.dataset.track));
  });
}

export function renderTaskActionModal(root, task, state, { onComplete, onCancel, onTapSound }) {
  const wrap = mountModalOverlay(root);
  const cat = TASK_CATEGORY_META[task.category];
  const building = BUILDINGS.find((b) => b.id === task.buildingId);
  const speedMult = state.character.bonuses.taskSpeed?.[task.category] || 1.0;
  const focusMult = state.focus >= 65 ? 1.15 : state.focus < 30 ? 0.85 : 1.0;
  const progressPerTap = Math.min(48, Math.round((100 / task.effortClicks) * speedMult * focusMult));

  let progress = task.progress || 0;
  let quizAnswered = task.quizResult !== null;
  let quizBonus = task.quizResult === 'correct' ? 100 : 0;
  let selectedChoiceIdx = null;
  let descDraft = task.userAnswerText || '';
  let descEval = null; // { words, hitKws, missedKws, minWords }
  let checkedReadPoints = new Set();
  let readingNote = task.userAnswerText || '';

  const quiz = task.quiz || {
    mode: 'mcq',
    question: `Key step for completing "${task.title}" cleanly?`,
    options: ['Plan & execute step by step', 'Rush with zero review', 'Skip the task'],
    correct: 0,
    explanation: 'Steady, focused work beats rushing at the last second.',
  };
  const mode = quiz.mode || 'mcq';
  const isShort = mode === 'short';
  const isDesc = mode === 'descriptive';
  const isReading = mode === 'reading';
  const readingPoints = Array.isArray(quiz.keyPoints) && quiz.keyPoints.length
    ? quiz.keyPoints
    : ['Identified the main idea', 'Connected key terms from context'];
  const descKeywords = Array.isArray(quiz.keywords) ? quiz.keywords.map((k) => String(k).toLowerCase()).filter(Boolean) : [];
  const minWords = Math.max(4, Number(quiz.minWords) || 10);

  // Real-time ticking countdown while the modal is open
  let liveTimerId = null;
  const cleanupTimer = () => {
    if (liveTimerId) {
      clearInterval(liveTimerId);
      liveTimerId = null;
    }
  };
  liveTimerId = setInterval(() => {
    if (!wrap.isConnected) {
      cleanupTimer();
      return;
    }
    state.elapsed = Math.min(state.durationSec, state.elapsed + 1);
    state.timeRemaining = Math.max(0, state.durationSec - state.elapsed);
    const dueEl = wrap.querySelector('#ta-live-due');
    if (dueEl) {
      const rem = Math.max(0, task.deadlineAtElapsed - state.elapsed);
      dueEl.textContent = `⏱ ${formatClockMMSS(rem)} left`;
      dueEl.classList.toggle('badge-offline', rem < 30);
    }
  }, 1000);

  const correctAnswerLabel = isShort
    ? quiz.answer || ''
    : isDesc
      ? quiz.modelAnswer || ''
      : quiz.options?.[quiz.correct] || 'Option A';

  const countWords = (text) =>
    text
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;

  const draw = () => {
    const dueIn = Math.max(0, task.deadlineAtElapsed - state.elapsed);

    let activityHtml = '';
    if (isReading) {
      const allChecked = checkedReadPoints.size >= readingPoints.length;
      activityHtml = `
        <div class="quiz-box reading-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-size:0.76rem;letter-spacing:0.08em;color:#fbbf24;font-weight:800;">
              📖 LIBRARY READING CONTEXT CHALLENGE — NO QUIZ QUESTION
            </span>
            <span class="badge-pill badge-live" style="font-size:0.66rem;padding:2px 8px;">
              ${checkedReadPoints.size}/${readingPoints.length} KEY IDEAS
            </span>
          </div>
          <div style="font-family:'Fredoka',sans-serif;font-size:1.08rem;color:#fde68a;">
            ${escapeHtml(quiz.title || task.title)}
          </div>
          <div class="reading-passage">${escapeHtml(quiz.passage || task.prompt)}</div>

          ${
            !quizAnswered
              ? `
            <div style="font-size:0.8rem;color:#cbd5e1;font-weight:600;">
              Check each key idea as you read through the passage:
            </div>
            <div class="reading-points">
              ${readingPoints
                .map(
                  (pt, idx) => `
                <button type="button" class="read-point-btn ${checkedReadPoints.has(idx) ? 'checked' : ''}" data-ridx="${idx}">
                  <span>${checkedReadPoints.has(idx) ? '☑' : '☐'}</span>
                  <span>${escapeHtml(pt)}</span>
                </button>`
                )
                .join('')}
            </div>
            <div class="name-field" style="margin-top:4px;">
              <label for="ta-read-note">Optional 1-line summary in your own words</label>
              <input id="ta-read-note" class="text-input" type="text" maxlength="140" value="${escapeHtml(readingNote)}" placeholder="e.g., AVL is faster to read; Red-Black updates faster." />
            </div>
            <button type="button" class="btn btn-emerald" id="btn-read-done" ${allChecked ? '' : 'disabled style="opacity:0.55;cursor:not-allowed;"'}>
              ${allChecked ? '✅ Complete Reading (+60% Progress • +100 pts • +10 Focus)' : `Check all ${readingPoints.length} key ideas to continue`}
            </button>`
              : `
            <div class="quiz-feedback fb-correct">
              <div style="font-family:'Fredoka',sans-serif;font-size:1.02rem;">
                ✅ Context Mastered! +60% Progress, +100 Bonus Pts &amp; +10 Focus!
              </div>
              ${quiz.explanation ? `<div class="fb-exp">💡 <strong>Summary Takeaway:</strong> ${escapeHtml(quiz.explanation)}</div>` : ''}
              ${readingNote.trim() ? `<div style="font-size:0.8rem;opacity:0.9;">Your note: "${escapeHtml(readingNote.trim())}"</div>` : ''}
            </div>`
          }
        </div>`;
    } else if (isDesc) {
      const liveWords = countWords(descDraft);
      const lower = descDraft.toLowerCase();
      activityHtml = `
        <div class="quiz-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-size:0.76rem;letter-spacing:0.08em;color:#22d3ee;font-weight:800;">
              ✍️ ${quizAnswered ? 'DESCRIPTIVE ANSWER FEEDBACK' : `DESCRIPTIVE ANSWER (${minWords}+ WORDS • +55% • +100 PTS)`}
            </span>
            ${
              !quizAnswered
                ? `<span id="ta-desc-wc" class="badge-pill" style="font-size:0.66rem;padding:2px 8px;">${liveWords}/${minWords} words</span>`
                : ''
            }
          </div>
          <div style="font-weight:700;font-size:1.02rem;line-height:1.4;">${escapeHtml(quiz.question)}</div>

          ${
            !quizAnswered
              ? `
            <form id="ta-desc-form" style="display:flex;flex-direction:column;gap:9px;">
              <textarea id="ta-desc-input" class="text-input textarea-box" rows="4" placeholder="Write a clear explanation in your own words...">${escapeHtml(descDraft)}</textarea>
              ${
                descKeywords.length
                  ? `<div class="kw-live-row" id="ta-kw-row">
                      <span style="font-size:0.74rem;color:#b6c2e2;">Key concepts:</span>
                      ${descKeywords
                        .map(
                          (kw) => `<span class="kw-chip ${lower.includes(kw) ? 'kw-hit' : ''}" data-kw="${escapeHtml(kw)}">${lower.includes(kw) ? '✓' : '○'} ${escapeHtml(kw)}</span>`
                        )
                        .join('')}
                    </div>`
                  : ''
              }
              <button type="submit" class="btn btn-emerald">Submit Descriptive Answer</button>
            </form>`
              : `
            <div class="quiz-feedback ${task.quizResult === 'correct' ? 'fb-correct' : 'fb-wrong'}">
              <div style="font-family:'Fredoka',sans-serif;font-size:1.02rem;">
                ${
                  task.quizResult === 'correct'
                    ? `✅ Strong Descriptive Answer! (${descEval?.words ?? countWords(descDraft)} words • +55% Progress, +100 pts, +8 Focus)`
                    : `💡 Good try! (${descEval?.words ?? countWords(descDraft)} words) — compare with the sample answer below.`
                }
              </div>
              ${
                descEval && descKeywords.length
                  ? `<div class="kw-live-row">
                      ${descEval.hitKws.map((k) => `<span class="kw-chip kw-hit">✓ ${escapeHtml(k)}</span>`).join('')}
                      ${descEval.missedKws.map((k) => `<span class="kw-chip kw-miss">Missed: ${escapeHtml(k)}</span>`).join('')}
                    </div>`
                  : ''
              }
              ${
                correctAnswerLabel
                  ? `<div class="fb-exp">📋 <strong>Sample Answer:</strong> ${escapeHtml(correctAnswerLabel)}</div>`
                  : ''
              }
              ${
                quiz.explanation
                  ? `<div class="fb-exp">📖 <strong>Takeaway:</strong> ${escapeHtml(quiz.explanation)}</div>`
                  : ''
              }
            </div>`
          }
        </div>`;
    } else {
      activityHtml = `
        <div class="quiz-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-size:0.76rem;letter-spacing:0.08em;color:#22d3ee;font-weight:800;">
              ❓ ${quizAnswered ? 'STUDY ANSWER &amp; FEEDBACK' : 'ANSWER YOUR ASSIGNED QUESTION (+55% PROGRESS • +100 PTS • +8 FOCUS)'}
            </span>
          </div>
          <div style="font-weight:700;font-size:1.02rem;line-height:1.4;">${escapeHtml(quiz.question)}</div>

          ${
            !quizAnswered
              ? isShort
                ? `<form id="ta-short-form" style="display:flex;gap:8px;flex-wrap:wrap;">
                    <input id="ta-short-input" class="text-input" style="flex:1;min-width:180px;" type="text" placeholder="Type your answer..." autocomplete="off" />
                    <button type="submit" class="btn btn-emerald">Check Answer</button>
                  </form>`
                : `<div class="quiz-options">
                    ${quiz.options
                      .map(
                        (opt, idx) => `<button class="quiz-opt-btn" data-qidx="${idx}">
                          <strong style="color:#fbbf24;margin-right:6px;">${['A', 'B', 'C'][idx]}.</strong>${escapeHtml(opt)}
                        </button>`
                      )
                      .join('')}
                  </div>`
              : `
                <div class="quiz-feedback ${task.quizResult === 'correct' ? 'fb-correct' : 'fb-wrong'}">
                  <div style="font-family:'Fredoka',sans-serif;font-size:1.02rem;">
                    ${
                      task.quizResult === 'correct'
                        ? '✅ Correct! +55% Progress, +100 Bonus Pts & +8 Focus!'
                        : `💡 Correct Answer: <strong>${escapeHtml(correctAnswerLabel)}</strong>`
                    }
                  </div>
                  ${
                    quiz.explanation
                      ? `<div class="fb-exp">📖 <strong>Takeaway:</strong> ${escapeHtml(quiz.explanation)}</div>`
                      : ''
                  }
                  ${
                    !isShort && selectedChoiceIdx !== null && task.quizResult === 'wrong'
                      ? `<div style="font-size:0.78rem;opacity:0.85;">You picked: ${escapeHtml(quiz.options[selectedChoiceIdx] || '')}</div>`
                      : ''
                  }
                </div>`
          }
        </div>`;
    }

    wrap.innerHTML = `
      <div class="modal-card glass-card" style="width:min(740px,100%);">
        <div class="modal-top-row">
          <div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <span class="badge-pill">${cat.icon} ${building?.name || 'Campus'}</span>
              <span class="badge-pill ${dueIn < 30 ? 'badge-offline' : ''}" id="ta-live-due">⏱ ${formatClockMMSS(dueIn)} left</span>
            </div>
            <h2>${escapeHtml(task.title)}</h2>
            <p class="modal-sub">${escapeHtml(task.prompt)}</p>
          </div>
          <button class="btn btn-secondary btn-sm" id="btn-ta-cancel">Leave</button>
        </div>

        ${activityHtml}

        <div>
          <div style="display:flex;justify-content:space-between;font-size:0.84rem;margin-bottom:6px;font-weight:700;">
            <span>Task Completion Progress</span>
            <span style="color:#34d399;">${Math.min(100, progress)}%</span>
          </div>
          <div class="progress-bar-lg">
            <div style="width:${Math.min(100, progress)}%"></div>
          </div>
        </div>

        <button class="btn btn-primary btn-lg" id="btn-ta-work">
          ${
            progress >= 100
              ? '🎉 Finish & Collect Reward!'
              : `${
                  task.category === 'coding'
                    ? '⌨️ Push Code Burst'
                    : task.category === 'exam'
                      ? '✍️ Finish Exam Section'
                      : task.category === 'project'
                        ? '🎨 Build Slide'
                        : '📖 Complete Reading Notes'
                } (+${progressPerTap}%)`
          }
        </button>

        <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:#b6c2e2;">
          <span>Reward: <strong style="color:#34d399;">+${task.reward}${quizBonus ? ` + ${quizBonus} bonus` : ''} pts</strong></span>
          <span>Cost: <strong style="color:#fde68a;">-${task.energyCost} Energy / -${task.focusCost} Focus</strong></span>
        </div>
      </div>
    `;

    wrap.querySelector('#btn-ta-cancel').addEventListener('click', () => {
      cleanupTimer();
      task.progress = progress;
      onCancel();
    });

    wrap.querySelector('#btn-ta-work').addEventListener('click', () => {
      if (progress >= 100) {
        cleanupTimer();
        onComplete(task, quizBonus);
        return;
      }
      progress = Math.min(100, progress + progressPerTap);
      onTapSound(progress / 100);
      if (progress >= 100) {
        cleanupTimer();
        onComplete(task, quizBonus);
      } else {
        draw();
      }
    });

    const handleAnswerResult = (isCorrect, userText = null, progGain = 55, focusGain = 8) => {
      quizAnswered = true;
      task.quizResult = isCorrect ? 'correct' : 'wrong';
      task.userAnswerText = userText;
      if (isCorrect) {
        quizBonus = 100;
        progress = Math.min(100, progress + progGain);
        state.focus = Math.min(100, state.focus + focusGain);
        onTapSound(0.95);
      } else {
        quizBonus = 0;
        onTapSound(0.2);
      }
      task.progress = progress;
      draw();
    };

    // Reading Context handlers
    wrap.querySelectorAll('[data-ridx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.ridx);
        if (checkedReadPoints.has(idx)) checkedReadPoints.delete(idx);
        else checkedReadPoints.add(idx);
        onTapSound(0.4 + checkedReadPoints.size * 0.15);
        draw();
      });
    });
    const readNoteEl = wrap.querySelector('#ta-read-note');
    if (readNoteEl) {
      readNoteEl.addEventListener('input', () => { readingNote = readNoteEl.value; });
    }
    const readDoneBtn = wrap.querySelector('#btn-read-done');
    if (readDoneBtn) {
      readDoneBtn.addEventListener('click', () => {
        if (checkedReadPoints.size >= readingPoints.length) {
          handleAnswerResult(true, readingNote.trim() || 'Completed reading passage', 60, 10);
        }
      });
    }

    // Descriptive Answer handlers (with live word count & keyword chip updates!)
    const descForm = wrap.querySelector('#ta-desc-form');
    if (descForm) {
      const descEl = wrap.querySelector('#ta-desc-input');
      descEl.focus();
      descEl.addEventListener('input', () => {
        descDraft = descEl.value;
        const wc = countWords(descDraft);
        const wcEl = wrap.querySelector('#ta-desc-wc');
        if (wcEl) wcEl.textContent = `${wc}/${minWords} words`;
        const low = descDraft.toLowerCase();
        wrap.querySelectorAll('[data-kw]').forEach((chip) => {
          const kw = chip.dataset.kw;
          const hit = low.includes(kw);
          chip.classList.toggle('kw-hit', hit);
          chip.textContent = `${hit ? '✓' : '○'} ${kw}`;
        });
      });
      descForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = descEl.value.trim();
        if (!text) return;
        const words = countWords(text);
        const low = text.toLowerCase();
        const hitKws = descKeywords.filter((k) => low.includes(k));
        const missedKws = descKeywords.filter((k) => !low.includes(k));
        descEval = { words, hitKws, missedKws, minWords };
        const enoughWords = words >= minWords;
        const enoughKws = descKeywords.length === 0 || hitKws.length >= Math.max(1, Math.ceil(descKeywords.length * 0.5));
        handleAnswerResult(enoughWords && enoughKws, text, 55, 8);
      });
    }

    // MCQ handlers
    wrap.querySelectorAll('.quiz-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.qidx);
        selectedChoiceIdx = idx;
        handleAnswerResult(idx === quiz.correct, quiz.options[idx]);
      });
    });

    // Short answer handlers
    const shortForm = wrap.querySelector('#ta-short-form');
    if (shortForm) {
      const inp = wrap.querySelector('#ta-short-input');
      inp.focus();
      shortForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const typed = inp.value.trim();
        if (!typed) return;
        const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
        const expected = norm(quiz.answer || '');
        const actual = norm(typed);
        const ok = expected.length > 0 && (actual === expected || actual.includes(expected) || expected.includes(actual));
        handleAnswerResult(ok, typed);
      });
    }
  };

  draw();
}

export function renderRestModal(root, state, { onRestOption, onClose }) {
  const wrap = mountModalOverlay(root);
  const mult = state.character.bonuses.restMult || 1.0;

  wrap.innerHTML = `
    <div class="modal-card glass-card">
      <div class="modal-top-row">
        <div>
          <span class="badge-pill badge-live" style="margin-bottom:6px;">☕ REST AREA CAFÉ</span>
          <h2>Recharge Before the Next Rush</h2>
          <p class="modal-sub">Current Energy: <strong>${Math.round(
            state.energy
          )}/100</strong> • Focus: <strong>${Math.round(state.focus)}/100</strong></p>
        </div>
        <button class="btn btn-secondary btn-sm" id="btn-rest-close">✕ Leave</button>
      </div>

      <div class="ai-choices">
        <button class="choice-btn" data-rest="espresso">
          <div>
            <div class="choice-label">☕ Grab Iced Espresso</div>
            <div class="modal-sub">Quick caffeine jolt + 11s sprint boost.</div>
          </div>
          <span class="choice-detail">+${Math.round(28 * mult)} Energy, -6s</span>
        </button>

        <button class="choice-btn" data-rest="chill">
          <div>
            <div class="choice-label">🎧 Chill on Beanbag</div>
            <div class="modal-sub">Balanced break to reset brain fog.</div>
          </div>
          <span class="choice-detail">+${Math.round(40 * mult)} Energy, +${Math.round(30 * mult)} Focus, -12s</span>
        </button>

        <button class="choice-btn" data-rest="nap">
          <div>
            <div class="choice-label">😴 Deep Power Nap</div>
            <div class="modal-sub">Full recharge if you have time to spare.</div>
          </div>
          <span class="choice-detail">+${Math.round(62 * mult)} Energy, +${Math.round(45 * mult)} Focus, -20s</span>
        </button>
      </div>
    </div>
  `;

  wrap.querySelector('#btn-rest-close').addEventListener('click', onClose);
  wrap.querySelectorAll('[data-rest]').forEach((btn) => {
    btn.addEventListener('click', () => onRestOption(btn.dataset.rest));
  });
}

export function renderAIChallengeModal(root, challenge, { onChoose, onContinue, outcome = null }) {
  const wrap = mountModalOverlay(root);
  const sourceBadge =
    challenge.source === 'gemini'
      ? `<span class="badge-pill badge-live">✨ GEMINI AI LIVE</span>`
      : `<span class="badge-pill badge-offline">⚡ OFFLINE EVENT</span>`;

  const formatEff = (label, val, unit = '') => {
    if (!val) return '';
    const cls = val > 0 ? 'eff-pos' : 'eff-neg';
    const sign = val > 0 ? '+' : '';
    return `<span class="effect-pill ${cls}">${label} ${sign}${val}${unit}</span>`;
  };

  wrap.innerHTML = `
    <div class="modal-card ai-card glass-card">
      <div class="modal-top-row">
        <div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            ${sourceBadge}
            <span class="badge-pill">${escapeHtml(challenge.category)}</span>
          </div>
          <h2>${escapeHtml(challenge.icon || '⚡')} ${escapeHtml(challenge.title)}</h2>
        </div>
      </div>

      <p class="ai-scenario">${escapeHtml(challenge.scenario)}</p>

      ${
        !outcome
          ? `
        <div class="ai-choices">
          ${challenge.choices
            .map(
              (c, idx) => `
            <button class="choice-btn" data-choice="${idx}">
              <div>
                <div class="choice-label">${escapeHtml(c.label)}</div>
                <div class="modal-sub">${escapeHtml(c.detail)}</div>
              </div>
              <span class="choice-detail">Choose →</span>
            </button>`
            )
            .join('')}
        </div>`
          : `
        <div class="outcome-box">
          <div style="font-family:'Fredoka',sans-serif;font-size:1.1rem;color:#6ee7b7;">
            ${escapeHtml(outcome.outcome)}
          </div>
          <div class="effect-pills">
            ${formatEff('Energy', outcome.effects.energy)}
            ${formatEff('Focus', outcome.effects.focus)}
            ${formatEff('Time', outcome.effects.time, 's')}
            ${formatEff('Score', outcome.effects.score, ' pts')}
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;">
          <button class="btn btn-primary" id="btn-ai-continue">Continue Dash →</button>
        </div>`
      }
    </div>
  `;

  if (!outcome) {
    wrap.querySelectorAll('[data-choice]').forEach((btn) => {
      btn.addEventListener('click', () => onChoose(challenge.choices[Number(btn.dataset.choice)]));
    });
  } else {
    wrap.querySelector('#btn-ai-continue').addEventListener('click', onContinue);
  }
}

export function renderPauseMenu(
  root,
  { onResume, onOpenMap, onOpenHelp, onRestart, onMenu, onToggleMute, muted, musicVolume = 0.38, onVolumeChange }
) {
  const wrap = mountModalOverlay(root);
  const pct = Math.round(musicVolume * 100);
  wrap.innerHTML = `
    <div class="modal-card glass-card" style="max-width:420px;text-align:center;">
      <h2 style="font-family:'Fredoka',sans-serif;font-size:2rem;">⏸ Paused</h2>
      <p class="modal-sub">Catch your breath — the campus clock is frozen.</p>
      <div class="music-vol-box">
        <div class="music-vol-head">
          <span>🎵 Music Volume</span>
          <strong id="p-vol-label">${pct}%</strong>
        </div>
        <input id="p-vol-slider" class="vol-slider" type="range" min="0" max="100" value="${pct}" />
      </div>
      <div class="pause-actions">
        <button class="btn btn-primary" id="btn-p-resume">▶ Resume</button>
        <button class="btn btn-secondary" id="btn-p-map">🗺️ Campus Map</button>
        <button class="btn btn-secondary" id="btn-p-help">📖 Guide &amp; Features</button>
        <button class="btn btn-secondary" id="btn-p-mute">${muted ? '🔇 Unmute Audio' : '🔊 Mute Audio'}</button>
        <button class="btn btn-secondary" id="btn-p-restart">🔄 Restart Run</button>
        <button class="btn btn-danger" id="btn-p-menu">🏠 Main Menu</button>
      </div>
    </div>
  `;

  const slider = wrap.querySelector('#p-vol-slider');
  const label = wrap.querySelector('#p-vol-label');
  slider.addEventListener('input', () => {
    const val = Number(slider.value);
    label.textContent = `${val}%`;
    onVolumeChange?.(val / 100);
  });

  wrap.querySelector('#btn-p-resume').addEventListener('click', onResume);
  wrap.querySelector('#btn-p-map').addEventListener('click', onOpenMap);
  wrap.querySelector('#btn-p-help').addEventListener('click', onOpenHelp);
  wrap.querySelector('#btn-p-mute').addEventListener('click', onToggleMute);
  wrap.querySelector('#btn-p-restart').addEventListener('click', onRestart);
  wrap.querySelector('#btn-p-menu').addEventListener('click', onMenu);
}

export function renderGameOverScreen(root, state, { onPlayAgain, onLeaderboard, onMenu }) {
  const ending = ENDINGS[state.ending] || ENDINGS.disaster;
  const completed = state.tasks.filter((t) => t.status === 'completed').length;
  const missed = state.tasks.filter((t) => t.status === 'missed').length;

  const reasonLabel =
    state.exhaustionReason === 'early_victory'
      ? 'All campus tasks crushed ahead of schedule!'
      : state.exhaustionReason === 'energy'
        ? 'Your Energy dropped to 0 and you passed out on the quad.'
        : 'Time limit reached — the campus day is over!';

  const wrap = document.createElement('div');
  wrap.className = 'screen-overlay';
  wrap.innerHTML = `
    <div class="modal-card glass-card" style="border-color:${ending.color};">
      <div class="results-hero">
        <span class="badge-pill" style="background:${ending.color}28;border-color:${ending.color};color:#fff;">
          ${ending.badge}
        </span>
        <div class="results-icon">${ending.icon}</div>
        <h2 class="results-title" style="color:${ending.color};">${ending.title}</h2>
        <p class="modal-sub" style="font-size:0.98rem;color:#e2e8f0;">${ending.subtitle}</p>
        <p class="modal-sub">${reasonLabel}</p>
      </div>

      <div class="results-grid">
        <div class="result-stat"><strong>${Math.round(state.score).toLocaleString()}</strong><span>Final Score</span></div>
        <div class="result-stat"><strong>${completed}/${state.tasks.length}</strong><span>Tasks Done</span></div>
        <div class="result-stat"><strong>${missed}</strong><span>Missed</span></div>
        <div class="result-stat"><strong>x${Math.max(1, state.maxCombo)}</strong><span>Max Combo</span></div>
        <div class="result-stat"><strong>${state.aiChallengesAnswered}</strong><span>AI Events</span></div>
        <div class="result-stat"><strong>${state.distractionsHit}</strong><span>Distractions</span></div>
      </div>

      ${
        state.tasks.some((t) => t.quizResult)
          ? `<div class="study-recap">
              <div class="planner-step-tag" style="margin-bottom:6px;">📚 REAL-TIME STUDY RECAP</div>
              ${state.tasks
                .filter((t) => t.quizResult)
                .map((t) => {
                  const m = t.quiz?.mode || 'mcq';
                  const titleText =
                    m === 'reading'
                      ? `📖 Reading: ${t.quiz?.title || t.title}`
                      : t.quiz?.question || t.title;
                  const ans =
                    m === 'reading'
                      ? t.userAnswerText || 'All key ideas checked'
                      : m === 'descriptive'
                        ? t.quiz?.modelAnswer || ''
                        : m === 'short'
                          ? t.quiz?.answer || ''
                          : t.quiz?.options?.[t.quiz.correct] || '';
                  return `
                  <div class="recap-row ${t.quizResult === 'correct' ? 'recap-ok' : 'recap-bad'}">
                    <div>
                      <strong>${t.quizResult === 'correct' ? '✅' : '❌'} ${escapeHtml(titleText)}</strong>
                      <div class="modal-sub" style="font-size:0.78rem;margin-top:2px;">
                        ${m === 'reading' ? 'Note' : m === 'descriptive' ? 'Sample Answer' : 'Answer'}: <strong>${escapeHtml(ans)}</strong>
                        ${t.quiz?.explanation ? ` — ${escapeHtml(t.quiz.explanation)}` : ''}
                      </div>
                    </div>
                  </div>`;
                })
                .join('')}
            </div>`
          : ''
      }

      <div style="text-align:center;font-size:0.84rem;color:#6ee7b7;font-weight:600;">
        ✅ Run saved to LocalStorage Leaderboard as <strong>${escapeHtml(state.playerName)}</strong> (${escapeHtml(
          state.character.name
        )})
      </div>

      <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
        <button class="btn btn-primary btn-lg" id="btn-go-again">🔄 Play Again</button>
        <button class="btn btn-secondary" id="btn-go-lb">🏆 Leaderboard</button>
        <button class="btn btn-secondary" id="btn-go-menu">🏠 Main Menu</button>
      </div>
    </div>
  `;

  wrap.querySelector('#btn-go-again').addEventListener('click', onPlayAgain);
  wrap.querySelector('#btn-go-lb').addEventListener('click', onLeaderboard);
  wrap.querySelector('#btn-go-menu').addEventListener('click', onMenu);

  root.innerHTML = '';
  root.appendChild(wrap);
}
