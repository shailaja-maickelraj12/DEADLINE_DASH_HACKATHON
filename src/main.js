import './styles/main.css';
import { CHARACTERS, MODES, PRIORITY_META, buildRuntimeTask } from './core/constants.js';
import { sound } from './core/audio.js';
import { createInitialGameState, evaluateEnding, getUrgentActiveTask } from './core/state.js';
import {
  getSavedTaskPlans,
  getSettings,
  recordRunProgress,
  resetTaskPlans,
  saveScoreEntry,
  saveSettings,
  saveTaskPlans,
} from './core/storage.js';
import { checkGeminiHealth, generateChallenge } from './ai/challenges.js';
import { GameEngine } from './game/engine.js';
import { HudController } from './ui/hud.js';
import {
  clearModalOverlay,
  renderAIChallengeModal,
  renderCharacterSelect,
  renderFullMapModal,
  renderGameOverScreen,
  renderInstructions,
  renderLeaderboard,
  renderMainMenu,
  renderPauseMenu,
  renderRestModal,
  renderTaskActionModal,
  renderTaskDashboardModal,
  renderTaskPlannerModal,
} from './ui/screens.js';

const canvasWrap = document.getElementById('game-canvas-wrap');
const uiRoot = document.getElementById('ui-root');

const savedSettings = getSettings();
sound.initMusic('/audio/bg-music.m4a');
sound.setMusicVolume(
  typeof savedSettings.musicVolume === 'number' ? savedSettings.musicVolume : 0.38
);
sound.setMuted(Boolean(savedSettings.muted));

// Start looping background music on the first user gesture (satisfies browser autoplay policy)
const unlockMusicOnce = () => {
  sound.unlock();
  if (!sound.muted) sound.startMusic();
  if (sound.musicStarted || sound.muted) {
    window.removeEventListener('pointerdown', unlockMusicOnce);
    window.removeEventListener('keydown', unlockMusicOnce);
  }
};
window.addEventListener('pointerdown', unlockMusicOnce, { passive: true });
window.addEventListener('keydown', unlockMusicOnce, { passive: true });

let taskPlans = getSavedTaskPlans(savedSettings.customDurationSec || 300);

let state = createInitialGameState({
  characterId: savedSettings.lastCharacterId,
  modeId: MODES[savedSettings.modeId] ? savedSettings.modeId : 'standard',
  customDurationSec: savedSettings.customDurationSec || 300,
  playerName: savedSettings.playerName,
  taskPlans,
});

let lastUrgentSecond = -1;
let isFetchingChallenge = false;

const hud = new HudController(uiRoot, {
  onOpenTasks: () => openTaskDashboard(),
  onOpenMap: () => openFullMap(),
  onOpenHelp: () => openHelpOverlay(),
  onTriggerAI: () => triggerAIChallenge(true),
  onToggleMute: () => toggleMute(),
  onPause: () => togglePause(),
  onInteract: () => handleInteract(),
});

const engine = new GameEngine(canvasWrap, {
  onGameTick: (dt) => handleGameTick(dt),
  onMovementTick: (_dt, moving, running) => {
    if (moving) sound.step(running);
  },
  onZoneChange: () => {},
  onInteract: () => handleInteract(),
  onEscape: () => handleEscape(),
  onToggleDashboard: () => {
    if (state.screen === 'playing') {
      if (state.activeModal === 'tasks') closeModal();
      else if (!state.activeModal) openTaskDashboard();
    }
  },
  onToggleMap: () => {
    if (state.screen === 'playing') {
      if (state.activeModal === 'map') closeModal();
      else if (!state.activeModal) openFullMap();
    }
  },
  onToggleHelp: () => {
    if (state.screen === 'playing') {
      if (state.activeModal === 'help') closeModal();
      else if (!state.activeModal) openHelpOverlay();
    }
  },
  onDistraction: (info) => handleDistraction(info),
  onPickup: (kind) => handlePickup(kind),
});

engine.setCharacter(state.character);
engine.startLoop(() => state);

// Check whether server-side Gemini API key is configured (key never leaves server!)
checkGeminiHealth().then((res) => {
  state.geminiStatus = { checked: true, configured: res.configured, model: res.model };
  if (state.screen === 'menu') showMenu();
});

function toggleMute() {
  const next = !sound.muted;
  sound.setMuted(next);
  saveSettings({ muted: next });
  hud.setMuted(next);
  if (!next) sound.click();
  if (state.screen === 'menu') showMenu();
  if (state.screen === 'paused') showPause();
}

function showMenu() {
  hud.unmount();
  state.screen = 'menu';
  state.activeModal = null;
  renderMainMenu(uiRoot, state, {
    muted: sound.muted,
    taskCount: taskPlans.length,
    onStartSelect: () => {
      sound.click();
      showCharacterSelect();
    },
    onOpenPlanner: () => {
      sound.click();
      showPlannerFromMenu(() => showMenu());
    },
    onInstructions: () => {
      sound.click();
      state.screen = 'instructions';
      renderInstructions(uiRoot, {
        isOverlay: false,
        onBack: () => {
          sound.click();
          showMenu();
        },
        onStartSelect: () => {
          sound.click();
          showCharacterSelect();
        },
      });
    },
    onLeaderboard: () => {
      sound.click();
      state.screen = 'leaderboard';
      renderLeaderboard(uiRoot, {
        onBack: () => {
          sound.click();
          showMenu();
        },
      });
    },
    onModeChange: (modeId) => {
      sound.click();
      const customDurationSec =
        modeId === 'custom' ? state.customDurationSec || 300 : MODES[modeId]?.durationSec || 300;
      saveSettings({ modeId, customDurationSec });
      state = createInitialGameState({
        characterId: state.character.id,
        modeId,
        customDurationSec,
        playerName: state.playerName,
        taskPlans,
      });
      checkGeminiHealth().then((r) => {
        state.geminiStatus = { checked: true, configured: r.configured, model: r.model };
      });
      showMenu();
    },
    onCustomMinutesChange: (durationSec) => {
      sound.click();
      saveSettings({ modeId: 'custom', customDurationSec: durationSec });
      state = createInitialGameState({
        characterId: state.character.id,
        modeId: 'custom',
        customDurationSec: durationSec,
        playerName: state.playerName,
        taskPlans,
      });
      checkGeminiHealth().then((r) => {
        state.geminiStatus = { checked: true, configured: r.configured, model: r.model };
      });
      showMenu();
    },
    onToggleMute: () => toggleMute(),
  });
}

function showPlannerFromMenu(onDone) {
  state.screen = 'planner';
  const prevGemini = state.geminiStatus;
  renderTaskPlannerModal(uiRoot, {
    plans: taskPlans,
    isMidGame: false,
    totalDurationSec: state.durationSec,
    onTotalDurationChange: (sec) => {
      saveSettings({ modeId: 'custom', customDurationSec: sec });
      state = createInitialGameState({
        characterId: state.character.id,
        modeId: 'custom',
        customDurationSec: sec,
        playerName: state.playerName,
        taskPlans,
      });
      state.geminiStatus = prevGemini;
      state.screen = 'planner';
    },
    onAdd: (newPlan) => {
      sound.pickup();
      taskPlans = [...taskPlans, newPlan];
      saveTaskPlans(taskPlans);
      state = createInitialGameState({
        characterId: state.character.id,
        modeId: state.modeId,
        customDurationSec: state.customDurationSec,
        playerName: state.playerName,
        taskPlans,
      });
      state.geminiStatus = prevGemini;
      state.screen = 'planner';
    },
    onUpdate: (updatedPlan) => {
      sound.pickup();
      taskPlans = taskPlans.map((p) => (p.id === updatedPlan.id ? updatedPlan : p));
      saveTaskPlans(taskPlans);
      state = createInitialGameState({
        characterId: state.character.id,
        modeId: state.modeId,
        customDurationSec: state.customDurationSec,
        playerName: state.playerName,
        taskPlans,
      });
      state.geminiStatus = prevGemini;
      state.screen = 'planner';
      return taskPlans;
    },
    onDelete: (planId) => {
      sound.click();
      taskPlans = taskPlans.filter((p) => p.id !== planId);
      saveTaskPlans(taskPlans);
      state.tasks = state.tasks.filter((t) => t.id !== planId);
      return taskPlans;
    },
    onResetDefaults: () => {
      sound.click();
      taskPlans = resetTaskPlans(state.durationSec);
      state = createInitialGameState({
        characterId: state.character.id,
        modeId: state.modeId,
        customDurationSec: state.customDurationSec,
        playerName: state.playerName,
        taskPlans,
      });
      state.geminiStatus = prevGemini;
      state.screen = 'planner';
      return taskPlans;
    },
    onClose: () => {
      sound.click();
      onDone();
    },
  });
}

function showCharacterSelect() {
  hud.unmount();
  state.screen = 'select';
  state.activeModal = null;
  engine.setCharacter(state.character);
  renderCharacterSelect(uiRoot, state, {
    onNameChange: (name) => {
      state.playerName = name;
      saveSettings({ playerName: name });
    },
    onSelectChar: (charId) => {
      sound.click();
      const ch = CHARACTERS.find((c) => c.id === charId);
      if (!ch) return;
      state.character = ch;
      saveSettings({ lastCharacterId: charId });
      engine.setCharacter(ch);
    },
    onOpenPlanner: () => {
      sound.click();
      showPlannerFromMenu(() => showCharacterSelect());
    },
    onBack: () => {
      sound.click();
      showMenu();
    },
    onBegin: () => {
      sound.interact();
      startNewRun();
    },
  });
}

function startNewRun() {
  const prevGemini = state.geminiStatus;
  const charId = state.character.id;
  const modeId = state.modeId;
  const customDurationSec = state.customDurationSec || state.durationSec;
  const playerName = state.playerName.trim() || 'StudentHero';

  state = createInitialGameState({
    characterId: charId,
    modeId,
    customDurationSec,
    playerName,
    taskPlans,
  });
  state.geminiStatus = prevGemini;
  state.screen = 'playing';
  lastUrgentSecond = -1;

  engine.setCharacter(state.character);
  engine.resetPlayer();
  uiRoot.innerHTML = '';
  hud.mount(sound.muted);
  hud.update(state, engine.getPlayerPosition(), null, engine.entities);
  hud.showToast({
    title: `Good luck, ${state.character.name}!`,
    detail: 'Follow the 3D building labels, golden arrow, or press M for the map.',
    icon: '🎯',
    tone: 'info',
  });
}

function closeModal() {
  clearModalOverlay(uiRoot);
  state.activeModal = null;
  state.activeTaskId = null;
  state.activeChallenge = null;
  state.challengeOutcome = null;
}

function openTaskDashboard() {
  if (state.screen !== 'playing') return;
  sound.click();
  state.activeModal = 'tasks';
  renderTaskDashboardModal(uiRoot, state, {
    onTrack: (taskId) => {
      sound.click();
      state.trackedTaskId = taskId;
      const t = state.tasks.find((x) => x.id === taskId);
      closeModal();
      hud.showToast({
        title: `Tracking: ${t?.title || 'Task'}`,
        detail: 'Follow the floor arrow and glowing building nameplate!',
        icon: '🧭',
        tone: 'info',
      });
    },
    onOpenAssignNew: () => {
      sound.click();
      openMidGameTaskAssigner();
    },
    onClose: () => {
      sound.click();
      closeModal();
    },
  });
}

function openMidGameTaskAssigner() {
  state.activeModal = 'planner';
  renderTaskPlannerModal(uiRoot, {
    plans: state.tasks.map((t) => ({
      id: t.id,
      title: t.title,
      buildingId: t.buildingId,
      priority: t.priority,
      prompt: t.prompt,
      quiz: t.quiz,
      timeLimitSec: t.timeLimitSec || Math.max(20, Math.round(t.deadlineAtElapsed - state.elapsed)),
    })),
    isMidGame: true,
    onAdd: (newPlan) => {
      sound.pickup();
      const runtimeTask = buildRuntimeTask(newPlan, state.tasks.length, state.elapsed, state.durationSec);
      state.tasks.push(runtimeTask);
      taskPlans = [...taskPlans, newPlan];
      saveTaskPlans(taskPlans);
      state.trackedTaskId = runtimeTask.id;
      hud.showToast({
        title: `Assigned: ${runtimeTask.title}`,
        detail: `Added with a ${runtimeTask.timeLimitSec}s deadline${newPlan.quiz ? ' & custom question!' : '!'}`,
        icon: '📝',
        tone: 'success',
      });
      closeModal();
    },
    onUpdate: (updatedPlan) => {
      sound.pickup();
      taskPlans = taskPlans.map((p) => (p.id === updatedPlan.id ? updatedPlan : p));
      saveTaskPlans(taskPlans);
      const existing = state.tasks.find((t) => t.id === updatedPlan.id);
      if (existing) {
        existing.title = updatedPlan.title;
        existing.buildingId = updatedPlan.buildingId;
        existing.priority = updatedPlan.priority;
        existing.prompt = updatedPlan.prompt;
        existing.timeLimitSec = updatedPlan.timeLimitSec;
        existing.deadlineAtElapsed = state.elapsed + updatedPlan.timeLimitSec;
        if (updatedPlan.quiz) {
          existing.quiz = updatedPlan.quiz;
          existing.quizResult = null;
        }
      }
      hud.showToast({
        title: `Updated: ${updatedPlan.title}`,
        detail: 'Task, question & deadline updated live!',
        icon: '✏️',
        tone: 'info',
      });
      return state.tasks.map((t) => ({
        id: t.id,
        title: t.title,
        buildingId: t.buildingId,
        priority: t.priority,
        prompt: t.prompt,
        quiz: t.quiz,
        timeLimitSec: t.timeLimitSec || Math.max(20, Math.round(t.deadlineAtElapsed - state.elapsed)),
      }));
    },
    onDelete: (planId) => {
      sound.click();
      state.tasks = state.tasks.filter((t) => t.id !== planId);
      taskPlans = taskPlans.filter((p) => p.id !== planId);
      saveTaskPlans(taskPlans);
      if (state.trackedTaskId === planId) {
        state.trackedTaskId = getUrgentActiveTask(state)?.id || null;
      }
      return state.tasks.map((t) => ({
        id: t.id,
        title: t.title,
        buildingId: t.buildingId,
        priority: t.priority,
        timeLimitSec: t.timeLimitSec || Math.max(20, Math.round(t.deadlineAtElapsed - state.elapsed)),
      }));
    },
    onClose: () => {
      sound.click();
      closeModal();
    },
  });
}

function openFullMap() {
  if (state.screen !== 'playing' && state.screen !== 'paused') return;
  sound.click();
  state.activeModal = 'map';
  renderFullMapModal(uiRoot, state, engine.getPlayerPosition(), engine.entities, {
    onTrackBuilding: (buildingId) => {
      sound.click();
      const nextHere = state.tasks
        .filter((t) => t.buildingId === buildingId && t.status === 'active')
        .sort((a, b) => a.deadlineAtElapsed - b.deadlineAtElapsed)[0];
      if (nextHere) {
        state.trackedTaskId = nextHere.id;
        hud.showToast({
          title: `Tracking: ${nextHere.title}`,
          detail: 'Follow the golden floor arrow!',
          icon: '🧭',
          tone: 'info',
        });
      } else {
        hud.showToast({
          title: buildingId === 'rest' ? 'Head East to the Café!' : 'No active tasks there',
          detail: buildingId === 'rest' ? 'Look for the green ☕ REST AREA CAFÉ sign.' : 'Pick another block or assign a task.',
          icon: buildingId === 'rest' ? '☕' : '✅',
          tone: 'info',
        });
      }
      closeModal();
      if (state.screen === 'paused') state.screen = 'playing';
    },
    onClose: () => {
      sound.click();
      closeModal();
      if (state.screen === 'paused') state.screen = 'playing';
    },
  });
}

function openHelpOverlay() {
  if (state.screen !== 'playing' && state.screen !== 'paused') return;
  sound.click();
  state.activeModal = 'help';
  renderInstructions(uiRoot, {
    isOverlay: true,
    onBack: () => {
      sound.click();
      closeModal();
      if (state.screen === 'paused') state.screen = 'playing';
    },
  });
}

function handleInteract() {
  if (state.screen !== 'playing' || state.activeModal) return;
  const building = engine.getNearbyBuilding();
  if (!building) return;

  sound.interact();

  if (building.id === 'rest') {
    state.activeModal = 'rest';
    renderRestModal(uiRoot, state, {
      onRestOption: (kind) => applyRestOption(kind),
      onClose: () => {
        sound.click();
        closeModal();
      },
    });
    return;
  }

  const pendingHere = state.tasks
    .filter((t) => t.buildingId === building.id && t.status === 'active')
    .sort((a, b) => a.deadlineAtElapsed - b.deadlineAtElapsed);

  if (!pendingHere.length) {
    hud.showToast({
      title: `${building.name} is clear!`,
      detail: 'Press Tab to track another block or assign a new task here.',
      icon: '✅',
      tone: 'success',
    });
    return;
  }

  const task = pendingHere[0];
  state.activeModal = 'taskAction';
  state.activeTaskId = task.id;
  renderTaskActionModal(uiRoot, task, state, {
    onTapSound: (p) => sound.taskTap(p),
    onCancel: () => {
      sound.click();
      closeModal();
    },
    onComplete: (completedTask, quizBonus) => completeTask(completedTask, quizBonus),
  });
}

function completeTask(task, quizBonus = 0) {
  task.status = 'completed';
  task.completedAtElapsed = state.elapsed;
  task.progress = 100;

  state.combo = Math.min(5, state.combo + 1);
  state.maxCombo = Math.max(state.maxCombo, state.combo);

  const charMult = state.character.bonuses.scoreMult?.[task.category] || 1.0;
  const comboMult = 1 + (state.combo - 1) * 0.12;
  const earned = Math.round((task.reward + quizBonus) * charMult * comboMult);

  state.score += earned;
  state.energy = Math.max(8, state.energy - task.energyCost);
  state.focus = Math.max(10, state.focus - task.focusCost * 0.65);

  sound.taskComplete();
  engine.celebrateAtPlayer(0x34d399);
  closeModal();

  const nextUrgent = getUrgentActiveTask(state);
  state.trackedTaskId = nextUrgent?.id || null;

  hud.showToast({
    title: `Task Complete! +${earned} pts`,
    detail: `${task.title}${state.combo > 1 ? ` • Combo x${state.combo}!` : ''}`,
    icon: '🎉',
    tone: 'success',
  });

  if (!nextUrgent) {
    state.score += Math.round(state.timeRemaining * 4);
    state.exhaustionReason = 'early_victory';
    finishGame();
  }
}

function applyRestOption(kind) {
  const mult = state.character.bonuses.restMult || 1.0;
  let energyGain = 0;
  let focusGain = 0;
  let timeCost = 0;
  let label = '';

  if (kind === 'espresso') {
    energyGain = 28 * mult;
    focusGain = 10 * mult;
    timeCost = 6;
    state.boostTimer = 11;
    label = 'Iced Espresso Boost!';
  } else if (kind === 'chill') {
    energyGain = 40 * mult;
    focusGain = 30 * mult;
    timeCost = 12;
    label = 'Refreshed & Focused!';
  } else {
    energyGain = 62 * mult;
    focusGain = 45 * mult;
    timeCost = 20;
    label = 'Power Nap Complete!';
  }

  state.energy = Math.min(100, state.energy + energyGain);
  state.focus = Math.min(100, state.focus + focusGain);
  state.elapsed = Math.min(state.durationSec, state.elapsed + timeCost);
  state.timeRemaining = Math.max(0, state.durationSec - state.elapsed);
  state.restsTaken += 1;

  sound.rest();
  engine.celebrateAtPlayer(0x10b981);
  closeModal();

  hud.showToast({
    title: label,
    detail: `+${Math.round(energyGain)} Energy, +${Math.round(focusGain)} Focus (-${timeCost}s)`,
    icon: '☕',
    tone: 'success',
  });

  if (state.timeRemaining <= 0) {
    state.exhaustionReason = 'time';
    finishGame();
  }
}

function handleDistraction(info) {
  const resist = state.character.bonuses.distractionResist || 0;
  const focusLoss = Math.max(4, Math.round(info.focusLoss * (1 - resist)));
  const timeLoss = Math.max(3, Math.round(info.timeLoss * (1 - resist * 0.5)));

  state.focus = Math.max(0, state.focus - focusLoss);
  state.elapsed = Math.min(state.durationSec, state.elapsed + timeLoss);
  state.timeRemaining = Math.max(0, state.durationSec - state.elapsed);
  state.combo = 0;
  state.hurtFlash = 1.0;
  state.distractionsHit += 1;

  sound.distraction();
  hud.showToast({
    title: info.title,
    detail: `${info.quote} (-${focusLoss} Focus, -${timeLoss}s)`,
    icon: info.kind === 'social' ? '📱' : '🗣️',
    tone: 'danger',
  });
}

function handlePickup(kind) {
  state.pickupsCollected += 1;
  sound.pickup();
  if (kind === 'coffee') {
    state.energy = Math.min(100, state.energy + 22);
    state.focus = Math.min(100, state.focus + 10);
    state.boostTimer = 8;
    state.score += 35;
    hud.showToast({
      title: 'Cold Brew Grabbed!',
      detail: '+22 Energy, +10 Focus & Speed Boost (+35 pts)',
      icon: '☕',
      tone: 'success',
    });
  } else {
    state.energy = Math.min(100, state.energy + 18);
    state.focus = Math.min(100, state.focus + 16);
    state.score += 30;
    hud.showToast({
      title: 'Power Snack!',
      detail: '+18 Energy & +16 Focus (+30 pts)',
      icon: '🥨',
      tone: 'success',
    });
  }
}

async function triggerAIChallenge(manual = false) {
  if (state.screen !== 'playing' || state.activeModal || isFetchingChallenge) return;
  isFetchingChallenge = true;
  state.challengeCooldown = 46;

  if (manual) sound.click();
  hud.showToast({
    title: state.geminiStatus.configured ? 'Gemini AI cooking a twist…' : 'Incoming Campus Event…',
    icon: '🤖',
    tone: 'warning',
  });

  const challenge = await generateChallenge(state);
  isFetchingChallenge = false;

  if (state.screen !== 'playing' || state.activeModal) return;

  state.activeChallenge = challenge;
  state.challengeOutcome = null;
  state.activeModal = 'ai';
  state.recentChallengeTitles.push(challenge.title);
  sound.challengePopup();

  showAIModal();
}

function showAIModal() {
  if (!state.activeChallenge) return;
  renderAIChallengeModal(uiRoot, state.activeChallenge, {
    outcome: state.challengeOutcome,
    onChoose: (choice) => {
      const e = choice.effects;
      state.energy = Math.max(2, Math.min(100, state.energy + e.energy));
      state.focus = Math.max(0, Math.min(100, state.focus + e.focus));
      state.score = Math.max(0, state.score + e.score);
      state.timeRemaining = Math.max(0, Math.min(state.durationSec, state.timeRemaining + e.time));
      state.elapsed = Math.max(0, state.durationSec - state.timeRemaining);
      state.aiChallengesAnswered += 1;
      state.challengeOutcome = choice;

      if (e.score >= 80 || e.energy > 10) sound.pickup();
      else sound.click();
      showAIModal();
    },
    onContinue: () => {
      sound.click();
      closeModal();
      if (state.timeRemaining <= 0) {
        state.exhaustionReason = 'time';
        finishGame();
      }
    },
  });
}

function handleEscape() {
  if (state.activeModal) {
    sound.click();
    closeModal();
    return;
  }
  togglePause();
}

function togglePause() {
  if (state.screen === 'playing') {
    sound.click();
    state.screen = 'paused';
    sound.setMusicDuck(true);
    showPause();
  } else if (state.screen === 'paused') {
    sound.click();
    closeModal();
    state.screen = 'playing';
    sound.setMusicDuck(false);
  }
}

function showPause() {
  renderPauseMenu(uiRoot, {
    muted: sound.muted,
    musicVolume: sound.musicVolume,
    onVolumeChange: (vol) => {
      sound.setMusicVolume(vol);
      saveSettings({ musicVolume: vol });
    },
    onResume: () => {
      sound.click();
      closeModal();
      state.screen = 'playing';
      sound.setMusicDuck(false);
    },
    onOpenMap: () => openFullMap(),
    onOpenHelp: () => openHelpOverlay(),
    onToggleMute: () => toggleMute(),
    onRestart: () => {
      sound.click();
      sound.setMusicDuck(false);
      closeModal();
      startNewRun();
    },
    onMenu: () => {
      sound.click();
      sound.setMusicDuck(false);
      closeModal();
      showMenu();
    },
  });
}

function handleGameTick(dt) {
  state.elapsed += dt;
  state.timeRemaining = Math.max(0, state.durationSec - state.elapsed);

  const keys = engine.keys;
  const isMoving =
    keys.has('KeyW') || keys.has('KeyS') || keys.has('KeyA') || keys.has('KeyD') ||
    keys.has('ArrowUp') || keys.has('ArrowDown') || keys.has('ArrowLeft') || keys.has('ArrowRight');
  const isRunning = isMoving && (keys.has('ShiftLeft') || keys.has('ShiftRight')) && state.energy > 8;

  const energyDrain = isRunning ? 3.8 : isMoving ? 1.15 : 0.45;
  state.energy = Math.max(0, state.energy - energyDrain * dt);
  if (state.energy < 25) {
    state.focus = Math.max(0, state.focus - 1.4 * dt);
  } else {
    state.focus = Math.max(0, state.focus - 0.32 * dt);
  }

  if (state.boostTimer > 0) state.boostTimer = Math.max(0, state.boostTimer - dt);
  if (state.hurtFlash > 0) state.hurtFlash = Math.max(0, state.hurtFlash - dt * 2.2);

  // Check missed task deadlines
  for (const t of state.tasks) {
    if (t.status === 'active' && state.elapsed >= t.deadlineAtElapsed) {
      t.status = 'missed';
      const pen = Math.round(t.penalty * (PRIORITY_META[t.priority]?.penaltyMult || 1));
      state.score = Math.max(0, state.score - pen);
      state.focus = Math.max(0, state.focus - 10);
      state.combo = 0;
      sound.taskMissed();
      hud.showToast({
        title: `Deadline Missed! -${pen} pts`,
        detail: `${t.title} expired.`,
        icon: '💥',
        tone: 'danger',
      });
      if (state.trackedTaskId === t.id) {
        state.trackedTaskId = getUrgentActiveTask(state)?.id || null;
      }
    }
  }

  // Trigger AI challenge periodically
  state.challengeCooldown -= dt;
  if (state.challengeCooldown <= 0 && state.timeRemaining > 22 && !state.activeModal) {
    triggerAIChallenge(false);
  }

  // Last 10 seconds tick audio
  const ceilSec = Math.ceil(state.timeRemaining);
  if (ceilSec <= 10 && ceilSec > 0 && ceilSec !== lastUrgentSecond) {
    lastUrgentSecond = ceilSec;
    sound.tickUrgent();
  }

  hud.update(state, engine.getPlayerPosition(), engine.getNearbyBuilding(), engine.entities);

  if (state.energy <= 0) {
    state.exhaustionReason = 'energy';
    finishGame();
  } else if (state.timeRemaining <= 0) {
    state.exhaustionReason = 'time';
    finishGame();
  }
}

function finishGame() {
  closeModal();
  hud.unmount();
  state.ending = evaluateEnding(state);
  state.screen = 'gameover';

  const completed = state.tasks.filter((t) => t.status === 'completed').length;
  if (!state.lastResultSaved) {
    state.lastResultSaved = true;
    saveScoreEntry({
      name: state.playerName,
      character: state.character.name,
      score: state.score,
      completed,
      total: state.tasks.length,
      ending: state.ending,
      mode: state.modeId,
    });
    recordRunProgress({
      score: state.score,
      completed,
      ending: state.ending,
      aiChallengesAnswered: state.aiChallengesAnswered,
    });
  }

  sound.ending(state.ending);
  if (state.ending === 'survivor') {
    engine.celebrateAtPlayer(0xfbbf24);
  }

  renderGameOverScreen(uiRoot, state, {
    onPlayAgain: () => {
      sound.click();
      startNewRun();
    },
    onLeaderboard: () => {
      sound.click();
      renderLeaderboard(uiRoot, {
        onBack: () => {
          sound.click();
          showMenu();
        },
      });
    },
    onMenu: () => {
      sound.click();
      showMenu();
    },
  });
}

// Launch Main Menu!
showMenu();
