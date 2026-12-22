import { DEFAULT_LEADERBOARD, createDefaultTaskPlans } from './constants.js';

const KEYS = {
  leaderboard: 'deadline_dash_leaderboard_v1',
  settings: 'deadline_dash_settings_v1',
  progress: 'deadline_dash_progress_v1',
  taskPlans: 'deadline_dash_task_plans_v1',
};

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode failures
  }
}

export function getLeaderboard() {
  const list = safeRead(KEYS.leaderboard, null);
  if (!Array.isArray(list) || list.length === 0) {
    return [...DEFAULT_LEADERBOARD];
  }
  return list.sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 12);
}

export function saveScoreEntry(entry) {
  const current = getLeaderboard();
  const sanitized = {
    name: String(entry.name || 'Player').trim().slice(0, 18) || 'Player',
    character: String(entry.character || 'Aria'),
    score: Math.max(0, Math.round(Number(entry.score) || 0)),
    completed: Number(entry.completed) || 0,
    total: Number(entry.total) || 8,
    ending: entry.ending || 'barely',
    mode: entry.mode || 'standard',
    date: new Date().toISOString().slice(0, 10),
  };
  const updated = [...current, sanitized]
    .sort((a, b) => b.score - a.score)
    .slice(0, 12);
  safeWrite(KEYS.leaderboard, updated);
  return updated;
}

export function clearLeaderboard() {
  safeWrite(KEYS.leaderboard, []);
  return [];
}

export function getSettings() {
  return safeRead(KEYS.settings, {
    muted: false,
    musicVolume: 0.38,
    playerName: 'StudentHero',
    lastCharacterId: 'aria',
    modeId: 'standard',
    customDurationSec: 300,
  });
}

export function saveSettings(patch) {
  const next = { ...getSettings(), ...patch };
  safeWrite(KEYS.settings, next);
  return next;
}

export function getSavedTaskPlans(fallbackDurationSec = 300) {
  const plans = safeRead(KEYS.taskPlans, null);
  if (Array.isArray(plans) && plans.length > 0) {
    // Keep any user-customized tasks, but upgrade untouched v1 Library defaults to Reading Context
    const hasCustom = plans.some((p) => p.isCustom);
    const hasReadingOrDesc = plans.some(
      (p) => p.quiz?.mode === 'reading' || p.quiz?.mode === 'descriptive'
    );
    if (!hasCustom && !hasReadingOrDesc) {
      const upgraded = createDefaultTaskPlans(fallbackDurationSec);
      safeWrite(KEYS.taskPlans, upgraded);
      return upgraded;
    }
    return plans;
  }
  return createDefaultTaskPlans(fallbackDurationSec);
}

export function saveTaskPlans(plans) {
  if (!Array.isArray(plans)) return [];
  safeWrite(KEYS.taskPlans, plans);
  return plans;
}

export function resetTaskPlans(durationSec = 300) {
  const defaults = createDefaultTaskPlans(durationSec);
  safeWrite(KEYS.taskPlans, defaults);
  return defaults;
}

export function getProgress() {
  return safeRead(KEYS.progress, {
    gamesPlayed: 0,
    totalTasksDone: 0,
    bestScore: 0,
    survivorWins: 0,
    aiChallengesAnswered: 0,
    unlockedCharacters: ['aria', 'leo', 'maya', 'zain'],
  });
}

export function recordRunProgress({ score, completed, ending, aiChallengesAnswered }) {
  const current = getProgress();
  const next = {
    ...current,
    gamesPlayed: (current.gamesPlayed || 0) + 1,
    totalTasksDone: (current.totalTasksDone || 0) + (completed || 0),
    bestScore: Math.max(current.bestScore || 0, Math.round(score || 0)),
    survivorWins: (current.survivorWins || 0) + (ending === 'survivor' ? 1 : 0),
    aiChallengesAnswered: (current.aiChallengesAnswered || 0) + (aiChallengesAnswered || 0),
  };
  safeWrite(KEYS.progress, next);
  return next;
}
