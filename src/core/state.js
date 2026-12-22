import { CHARACTERS, MODES, createInitialTasks } from './constants.js';

export function createInitialGameState({
  characterId = 'aria',
  modeId = 'standard',
  customDurationSec = 300,
  playerName = 'StudentHero',
  taskPlans = null,
} = {}) {
  const mode = MODES[modeId] || MODES.standard;
  const durationSec =
    mode.id === 'custom'
      ? Math.max(60, Math.min(1800, Math.round(Number(customDurationSec) || 300)))
      : mode.durationSec;

  const character = CHARACTERS.find((c) => c.id === characterId) || CHARACTERS[0];
  const tasks = createInitialTasks(durationSec, taskPlans);

  return {
    screen: 'menu', // menu | instructions | leaderboard | planner | select | playing | paused | gameover
    modeId: mode.id,
    customDurationSec: durationSec,
    durationSec,
    timeRemaining: durationSec,
    elapsed: 0,
    playerName: playerName || 'StudentHero',
    character,
    energy: 100,
    focus: 100,
    score: 0,
    combo: 0,
    maxCombo: 0,
    taskPlans: Array.isArray(taskPlans) ? taskPlans : null,
    tasks,
    trackedTaskId: tasks[0]?.id || null,
    activeModal: null, // null | 'tasks' | 'ai' | 'taskAction' | 'rest' | 'map' | 'help' | 'planner'
    activeTaskId: null,
    activeChallenge: null,
    challengeOutcome: null,
    challengeCooldown: 34,
    aiChallengesAnswered: 0,
    distractionsHit: 0,
    pickupsCollected: 0,
    restsTaken: 0,
    recentChallengeTitles: [],
    boostTimer: 0,
    hurtFlash: 0,
    exhaustionReason: null, // null | 'energy' | 'time' | 'early_victory'
    ending: null,
    lastResultSaved: false,
    geminiStatus: { checked: false, configured: false, model: null },
  };
}

export function getUrgentActiveTask(state) {
  const active = state.tasks.filter((t) => t.status === 'active');
  if (!active.length) return null;
  active.sort((a, b) => a.deadlineAtElapsed - b.deadlineAtElapsed);
  return active[0];
}

export function formatClockMMSS(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/** Maps elapsed game ratio (0..1) to campus day clock (08:00 AM .. 06:00 PM). */
export function formatCampusTime(elapsed, durationSec) {
  const ratio = Math.max(0, Math.min(1, elapsed / Math.max(1, durationSec)));
  const totalMinutes = 8 * 60 + Math.round(ratio * 10 * 60);
  const hours24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(mins).padStart(2, '0')} ${suffix}`;
}

export function evaluateEnding(state) {
  const completedTasks = state.tasks.filter((t) => t.status === 'completed');
  const completedCount = completedTasks.length;
  const total = Math.max(1, state.tasks.length);
  const ratio = completedCount / total;

  if (completedCount >= total) {
    return 'survivor';
  }
  if (state.exhaustionReason === 'energy') {
    return ratio >= 0.6 && state.score >= 500 ? 'barely' : 'disaster';
  }
  if (ratio >= 0.75) {
    return 'survivor';
  }
  if (ratio >= 0.35 || (completedCount >= 2 && total <= 4)) {
    return 'barely';
  }
  return 'disaster';
}
