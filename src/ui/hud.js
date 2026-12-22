import { BUILDINGS, PRIORITY_META, TASK_CATEGORY_META } from '../core/constants.js';
import { formatCampusTime, formatClockMMSS } from '../core/state.js';

/**
 * High-frequency HUD renderer (clock, Energy/Focus bars, tracked task, crisp labeled mini-map,
 * quick buttons for Tasks/Map/Help/AI Event, interaction prompt, boost pill, and toasts).
 */
export class HudController {
  constructor(root, handlers = {}) {
    this.root = root;
    this.handlers = handlers;
    this.el = null;
    this.toastWrap = null;
    this.minimapCtx = null;
  }

  mount(muted = false) {
    this.unmount();
    const hud = document.createElement('div');
    hud.className = 'hud-layer';
    hud.innerHTML = `
      <div class="hud-vignette" id="hud-vignette"></div>

      <!-- Top Bar -->
      <div class="hud-top">
        <div class="hud-cluster hud-meters glass-card">
          <div class="hud-player-pill">
            <span class="hud-dot-live"></span>
            <span id="hud-char-name">Aria</span>
          </div>
          <div class="meter-row">
            <span class="meter-label">⚡ Energy</span>
            <div class="meter-track"><div class="meter-fill meter-energy" id="hud-energy-bar"></div></div>
            <span class="meter-val" id="hud-energy-val">100</span>
          </div>
          <div class="meter-row">
            <span class="meter-label">🎯 Focus</span>
            <div class="meter-track"><div class="meter-fill meter-focus" id="hud-focus-bar"></div></div>
            <span class="meter-val" id="hud-focus-val">100</span>
          </div>
        </div>

        <div class="hud-clock glass-card" id="hud-clock-card">
          <div class="hud-clock-day" id="hud-campus-time">8:00 AM</div>
          <div class="hud-clock-main" id="hud-timer">05:00</div>
          <div class="hud-clock-sub">TIME REMAINING</div>
        </div>

        <div class="hud-cluster hud-stats glass-card">
          <div class="stat-chips">
            <div class="stat-chip">
              <span class="stat-k">SCORE</span>
              <span class="stat-v" id="hud-score">0</span>
            </div>
            <div class="stat-chip">
              <span class="stat-k">TASKS</span>
              <span class="stat-v" id="hud-tasks-done">0/8</span>
            </div>
            <div class="stat-chip combo-chip" id="hud-combo-chip">
              <span class="stat-k">COMBO</span>
              <span class="stat-v" id="hud-combo">x1</span>
            </div>
          </div>
          <div class="hud-actions">
            <button class="icon-btn" id="btn-hud-tasks" title="Task Dashboard & Assign (Tab)">📋 <span>Tasks</span></button>
            <button class="icon-btn" id="btn-hud-map" title="Full Campus Map (M)">🗺️ <span>Map</span></button>
            <button class="icon-btn" id="btn-hud-help" title="Instructions & Features (H)">❓ <span>Guide</span></button>
            <button class="icon-btn" id="btn-hud-ai" title="Trigger AI Event">🤖</button>
            <button class="icon-btn" id="btn-hud-mute" title="Toggle Sound">${muted ? '🔇' : '🔊'}</button>
            <button class="icon-btn" id="btn-hud-pause" title="Pause (Esc)">⏸</button>
          </div>
        </div>
      </div>

      <!-- Bottom-Left: Tracked Task -->
      <div class="hud-tracker glass-card" id="hud-tracker">
        <div class="tracker-head">
          <span class="tracker-eyebrow">NEXT PRIORITY</span>
          <span class="tracker-prio" id="tracker-prio">HIGH</span>
        </div>
        <div class="tracker-title" id="tracker-title">Data Structures Essay</div>
        <div class="tracker-meta">
          <span id="tracker-loc">📚 Library</span>
          <span id="tracker-deadline">Due in 01:40</span>
        </div>
      </div>

      <!-- Center-Bottom: Interaction Prompt & Boost Badge -->
      <div class="hud-center-bottom">
        <div class="boost-pill hidden" id="hud-boost-pill">☕ CAFFEINE BOOST!</div>
        <button class="interact-prompt hidden" id="hud-interact-prompt">
          <span class="keycap">E</span>
          <span id="hud-interact-text">Enter Building</span>
        </button>
        <div class="hud-hint-strip">
          <span><kbd>WASD</kbd> Move</span>
          <span><kbd>Shift</kbd> Run</span>
          <span><kbd>E</kbd> Interact</span>
          <span><kbd>Tab</kbd> Tasks</span>
          <span><kbd>M</kbd> Map</span>
          <span><kbd>H</kbd> Guide</span>
          <span><kbd>Esc</kbd> Pause</span>
        </div>
      </div>

      <!-- Bottom-Right: Larger Clear Campus Map -->
      <div class="hud-minimap glass-card" id="hud-minimap-card" title="Click to open Full Campus Map (M)">
        <div class="minimap-header">
          <span class="minimap-label">CAMPUS MAP</span>
          <span class="minimap-expand">Expand [M]</span>
        </div>
        <canvas id="hud-minimap-canvas" width="204" height="204"></canvas>
        <div class="minimap-legend">
          <span><i style="background:#a855f7;"></i>You</span>
          <span><i style="background:#fbbf24;"></i>Target</span>
          <span><i style="background:#f43f5e;"></i>Friend</span>
          <span><i style="background:#10b981;"></i>Coffee</span>
        </div>
      </div>

      <!-- Floating Toasts -->
      <div class="toast-stack" id="toast-stack"></div>
    `;

    this.root.appendChild(hud);
    this.el = hud;
    this.toastWrap = hud.querySelector('#toast-stack');
    this.minimapCtx = hud.querySelector('#hud-minimap-canvas').getContext('2d');

    hud.querySelector('#btn-hud-tasks').addEventListener('click', () => this.handlers.onOpenTasks?.());
    hud.querySelector('#btn-hud-map').addEventListener('click', () => this.handlers.onOpenMap?.());
    hud.querySelector('#btn-hud-help').addEventListener('click', () => this.handlers.onOpenHelp?.());
    hud.querySelector('#btn-hud-ai').addEventListener('click', () => this.handlers.onTriggerAI?.());
    hud.querySelector('#btn-hud-mute').addEventListener('click', () => this.handlers.onToggleMute?.());
    hud.querySelector('#btn-hud-pause').addEventListener('click', () => this.handlers.onPause?.());
    hud.querySelector('#hud-interact-prompt').addEventListener('click', () => this.handlers.onInteract?.());
    hud.querySelector('#hud-tracker').addEventListener('click', () => this.handlers.onOpenTasks?.());
    hud.querySelector('#hud-minimap-card').addEventListener('click', () => this.handlers.onOpenMap?.());
  }

  unmount() {
    if (this.el) {
      this.el.remove();
      this.el = null;
      this.toastWrap = null;
      this.minimapCtx = null;
    }
  }

  setMuted(muted) {
    const btn = this.el?.querySelector('#btn-hud-mute');
    if (btn) btn.textContent = muted ? '🔇' : '🔊';
  }

  showToast({ title, detail = '', tone = 'info', icon = '✨' }) {
    if (!this.toastWrap) return;
    const item = document.createElement('div');
    item.className = `toast-item toast-${tone}`;
    item.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <div>
        <div class="toast-title">${title}</div>
        ${detail ? `<div class="toast-detail">${detail}</div>` : ''}
      </div>
    `;
    this.toastWrap.appendChild(item);
    setTimeout(() => {
      item.classList.add('toast-out');
      setTimeout(() => item.remove(), 320);
    }, 2800);
  }

  update(state, playerPos, nearbyBuilding, entities = null) {
    if (!this.el) return;

    const energy = Math.max(0, Math.min(100, Math.round(state.energy)));
    const focus = Math.max(0, Math.min(100, Math.round(state.focus)));
    this.el.querySelector('#hud-char-name').textContent = `${state.character.name}`;
    this.el.querySelector('#hud-energy-val').textContent = energy;
    this.el.querySelector('#hud-focus-val').textContent = focus;
    const eBar = this.el.querySelector('#hud-energy-bar');
    const fBar = this.el.querySelector('#hud-focus-bar');
    eBar.style.width = `${energy}%`;
    fBar.style.width = `${focus}%`;
    eBar.classList.toggle('meter-low', energy < 25);
    fBar.classList.toggle('meter-low', focus < 25);

    this.el.querySelector('#hud-campus-time').textContent = formatCampusTime(
      state.elapsed,
      state.durationSec
    );
    this.el.querySelector('#hud-timer').textContent = formatClockMMSS(state.timeRemaining);
    this.el
      .querySelector('#hud-clock-card')
      .classList.toggle('clock-urgent', state.timeRemaining < 45);

    const completed = state.tasks.filter((t) => t.status === 'completed').length;
    this.el.querySelector('#hud-score').textContent = Math.round(state.score).toLocaleString();
    this.el.querySelector('#hud-tasks-done').textContent = `${completed}/${state.tasks.length}`;
    this.el.querySelector('#hud-combo').textContent = `x${Math.max(1, state.combo)}`;
    this.el
      .querySelector('#hud-combo-chip')
      .classList.toggle('combo-active', state.combo >= 2);

    // Vignette warning when low energy or hurt
    const vig = this.el.querySelector('#hud-vignette');
    if (state.hurtFlash > 0) {
      vig.style.boxShadow = `inset 0 0 110px rgba(244, 63, 94, ${Math.min(0.65, state.hurtFlash * 0.65)})`;
    } else if (energy < 25) {
      vig.style.boxShadow = 'inset 0 0 90px rgba(244, 63, 94, 0.35)';
    } else {
      vig.style.boxShadow = 'none';
    }

    // Boost badge
    const boostEl = this.el.querySelector('#hud-boost-pill');
    boostEl.classList.toggle('hidden', state.boostTimer <= 0);
    if (state.boostTimer > 0) {
      boostEl.textContent = `☕ CAFFEINE BOOST ${Math.ceil(state.boostTimer)}s`;
    }

    // Tracked task card
    const tracked =
      state.tasks.find((t) => t.id === state.trackedTaskId && t.status === 'active') ||
      state.tasks
        .filter((t) => t.status === 'active')
        .sort((a, b) => a.deadlineAtElapsed - b.deadlineAtElapsed)[0];

    const tracker = this.el.querySelector('#hud-tracker');
    if (tracked) {
      tracker.classList.remove('hidden');
      const cat = TASK_CATEGORY_META[tracked.category];
      const prio = PRIORITY_META[tracked.priority];
      const dueIn = Math.max(0, tracked.deadlineAtElapsed - state.elapsed);
      this.el.querySelector('#tracker-title').textContent = tracked.title;
      const prioEl = this.el.querySelector('#tracker-prio');
      prioEl.textContent = prio.label;
      prioEl.className = `tracker-prio ${prio.badgeClass}`;
      this.el.querySelector('#tracker-loc').textContent = `${cat.icon} ${
        BUILDINGS.find((b) => b.id === tracked.buildingId)?.name || 'Campus'
      }`;
      const dueEl = this.el.querySelector('#tracker-deadline');
      dueEl.textContent = `Time left ${formatClockMMSS(dueIn)}`;
      dueEl.classList.toggle('due-urgent', dueIn < 30);
    } else {
      tracker.classList.add('hidden');
    }

    // Interaction prompt
    const promptBtn = this.el.querySelector('#hud-interact-prompt');
    if (nearbyBuilding) {
      promptBtn.classList.remove('hidden');
      const pendingHere = state.tasks.filter(
        (t) => t.buildingId === nearbyBuilding.id && t.status === 'active'
      ).length;
      const text =
        nearbyBuilding.id === 'rest'
          ? `${nearbyBuilding.icon} Rest & Recharge Energy`
          : pendingHere > 0
            ? `${nearbyBuilding.icon} ${nearbyBuilding.promptLabel} (${pendingHere})`
            : `${nearbyBuilding.icon} ${nearbyBuilding.name} (All done!)`;
      this.el.querySelector('#hud-interact-text').textContent = text;
    } else {
      promptBtn.classList.add('hidden');
    }

    // Draw clear labeled campus mini-map
    this.drawMinimap(state, playerPos, tracked?.buildingId || null, entities);
  }

  drawMinimap(state, playerPos, trackedBuildingId, entities) {
    const ctx = this.minimapCtx;
    if (!ctx) return;
    const size = 204;
    const scale = size / 96; // maps -48..+48 into 0..204
    const toX = (wx) => size / 2 + wx * scale;
    const toY = (wz) => size / 2 + wz * scale;

    ctx.clearRect(0, 0, size, size);
    // Crisp dark grass base
    ctx.fillStyle = '#0d1b2a';
    ctx.fillRect(0, 0, size, size);

    // Subtle quad lawn patch
    ctx.fillStyle = 'rgba(22, 101, 52, 0.32)';
    ctx.fillRect(14, 14, size - 28, size - 28);

    // Quad walkways
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.32)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(36));
    ctx.lineTo(toX(0), toY(-30));
    ctx.moveTo(toX(-24), toY(-9.5));
    ctx.lineTo(toX(24), toY(-9.5));
    ctx.moveTo(toX(-22), toY(13));
    ctx.lineTo(toX(22), toY(13));
    ctx.stroke();

    // Compass letters
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 9px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', size / 2, 8);
    ctx.fillText('S', size / 2, size - 8);
    ctx.fillText('W', 8, size / 2);
    ctx.fillText('E', size - 8, size / 2);

    // Central fountain
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(toX(0), toY(0), 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Roaming NPC friends & pickups
    if (entities) {
      ctx.fillStyle = '#f43f5e';
      for (const f of entities.friends) {
        ctx.beginPath();
        ctx.arc(toX(f.mesh.position.x), toY(f.mesh.position.z), 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#10b981';
      for (const pk of entities.pickups) {
        if (!pk.active) continue;
        ctx.fillRect(toX(pk.mesh.position.x) - 2, toY(pk.mesh.position.z) - 2, 4, 4);
      }
    }

    // Buildings with crisp readable names & task count pills
    for (const b of BUILDINGS) {
      const bx = toX(b.x);
      const by = toY(b.z);
      const bw = Math.max(42, b.w * scale);
      const bd = Math.max(24, b.d * scale);
      const pending = state.tasks.filter((t) => t.buildingId === b.id && t.status === 'active').length;
      const isTracked = b.id === trackedBuildingId;

      ctx.fillStyle = b.hex;
      ctx.globalAlpha = pending > 0 || b.id === 'rest' ? 0.94 : 0.42;
      ctx.beginPath();
      ctx.roundRect(bx - bw / 2, by - bd / 2, bw, bd, 5);
      ctx.fill();
      ctx.globalAlpha = 1;

      if (isTracked) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.6;
        ctx.strokeRect(bx - bw / 2 - 2, by - bd / 2 - 2, bw + 4, bd + 4);
      }

      // High-contrast label
      ctx.fillStyle = 'rgba(7, 11, 26, 0.85)';
      ctx.beginPath();
      ctx.roundRect(bx - 28, by + bd / 2 + 2, 56, 12, 4);
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 7.5px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.shortName, bx, by + bd / 2 + 8);

      // Inside badge: icon or count
      ctx.fillStyle = '#070b1a';
      ctx.font = 'bold 9.5px Inter, sans-serif';
      ctx.fillText(b.id === 'rest' ? 'CAFÉ' : pending > 0 ? `${pending}` : '✓', bx, by);
    }

    // Player arrow dot
    const px = toX(playerPos.x);
    const py = toY(playerPos.z);
    const fx = px + Math.sin(playerPos.yaw) * 11;
    const fy = py + Math.cos(playerPos.yaw) * 11;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.arc(px, py, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
}
