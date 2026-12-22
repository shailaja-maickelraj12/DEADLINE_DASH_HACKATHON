export const GAME_TITLE = 'DEADLINE DASH';
export const GAME_TAGLINE = 'Too Many Tasks. Too Little Time. Can You Survive?';

export const WORLD_SIZE = 120;
export const WORLD_HALF = WORLD_SIZE / 2 - 4;

export const MODES = {
  quick: { id: 'quick', label: 'Quick (3:00)', desc: 'Short 3-minute sprint', durationSec: 180 },
  standard: { id: 'standard', label: 'Standard (5:00)', desc: 'Balanced 5-minute day', durationSec: 300 },
  extended: { id: 'extended', label: 'Extended (8:00)', desc: 'Longer 8-minute run', durationSec: 480 },
  custom: { id: 'custom', label: 'Custom', desc: 'Set your own time limit', durationSec: 300 },
};

export const CHARACTERS = [
  {
    id: 'aria',
    name: 'Aria',
    title: 'The Coder',
    tagline: 'Debugging champion who turns caffeine into clean PRs.',
    perkLabel: '+25% Coding & Lab Speed',
    stats: { speed: 82, focus: 88, stamina: 76 },
    colors: {
      skin: 0xf1c27d,
      hair: 0x2b1d36,
      top: 0x06b6d4,
      accent: 0x7c3aed,
      pants: 0x1e293b,
      shoes: 0x38bdf8,
      bag: 0x334155,
    },
    accessory: 'glasses',
    bonuses: {
      speedMult: 1.0,
      runSpeedMult: 1.0,
      restMult: 1.0,
      distractionResist: 0.1,
      taskSpeed: { coding: 1.28, assignment: 1.05, exam: 1.0, project: 1.1 },
      scoreMult: { coding: 1.2 },
    },
  },
  {
    id: 'leo',
    name: 'Leo',
    title: 'The Strategist',
    tagline: 'Master planner with color-coded notes and laser focus.',
    perkLabel: '+25% Exam & Assignment Mastery',
    stats: { speed: 78, focus: 95, stamina: 82 },
    colors: {
      skin: 0xc68642,
      hair: 0x1a1a24,
      top: 0x7c3aed,
      accent: 0xfbbf24,
      pants: 0x0f172a,
      shoes: 0xe2e8f0,
      bag: 0x92400e,
    },
    accessory: 'cap',
    bonuses: {
      speedMult: 0.98,
      runSpeedMult: 1.02,
      restMult: 1.05,
      distractionResist: 0.2,
      taskSpeed: { coding: 1.0, assignment: 1.25, exam: 1.25, project: 1.05 },
      scoreMult: { assignment: 1.15, exam: 1.2 },
    },
  },
  {
    id: 'maya',
    name: 'Maya',
    title: 'The Energizer',
    tagline: 'Sprinter across campus who bounces back twice as fast.',
    perkLabel: '+18% Sprint & +35% Rest Recovery',
    stats: { speed: 96, focus: 76, stamina: 95 },
    colors: {
      skin: 0xe0ac69,
      hair: 0x3b2314,
      top: 0xf43f5e,
      accent: 0xfde047,
      pants: 0x312e81,
      shoes: 0xfb7185,
      bag: 0x1e1b4b,
    },
    accessory: 'headphones',
    bonuses: {
      speedMult: 1.12,
      runSpeedMult: 1.18,
      restMult: 1.35,
      distractionResist: 0.12,
      taskSpeed: { coding: 1.02, assignment: 1.02, exam: 1.0, project: 1.15 },
      scoreMult: { project: 1.1 },
    },
  },
  {
    id: 'zain',
    name: 'Zain',
    title: 'The Organizer',
    tagline: 'Charismatic team lead immune to group-chat drama.',
    perkLabel: '+25% Project Bonus & High Resist',
    stats: { speed: 84, focus: 86, stamina: 84 },
    colors: {
      skin: 0x8d5524,
      hair: 0x111827,
      top: 0xf59e0b,
      accent: 0x1e1b4b,
      pants: 0x1f2937,
      shoes: 0xf8fafc,
      bag: 0x4f46e5,
    },
    accessory: 'scarf',
    bonuses: {
      speedMult: 1.03,
      runSpeedMult: 1.04,
      restMult: 1.1,
      distractionResist: 0.4,
      taskSpeed: { coding: 1.05, assignment: 1.08, exam: 1.05, project: 1.3 },
      scoreMult: { project: 1.25 },
    },
  },
];

export const BUILDINGS = [
  {
    id: 'library',
    name: 'Library',
    shortName: 'LIBRARY',
    type: 'assignment',
    role: 'Assignments & Research',
    icon: '📚',
    color: 0xf59e0b,
    hex: '#f59e0b',
    x: -24,
    z: -19,
    w: 16,
    d: 12,
    h: 9,
    interactX: -24,
    interactZ: -9.5,
    interactRadius: 4.6,
    promptLabel: 'Work on Assignment',
  },
  {
    id: 'lab',
    name: 'Computer Lab',
    shortName: 'COMP LAB',
    type: 'coding',
    role: 'Coding Assessments',
    icon: '💻',
    color: 0x06b6d4,
    hex: '#06b6d4',
    x: 24,
    z: -19,
    w: 16,
    d: 12,
    h: 8.5,
    interactX: 24,
    interactZ: -9.5,
    interactRadius: 4.6,
    promptLabel: 'Start Coding Sprint',
  },
  {
    id: 'exam',
    name: 'Examination Hall',
    shortName: 'EXAM HALL',
    type: 'exam',
    role: 'Exams & Pop Quizzes',
    icon: '📝',
    color: 0xa855f7,
    hex: '#a855f7',
    x: 0,
    z: -35,
    w: 22,
    d: 13,
    h: 11,
    interactX: 0,
    interactZ: -24.5,
    interactRadius: 5.2,
    promptLabel: 'Take Examination',
  },
  {
    id: 'project',
    name: 'Project Room',
    shortName: 'PROJECT ROOM',
    type: 'project',
    role: 'Team Projects & Demos',
    icon: '🚀',
    color: 0xec4899,
    hex: '#ec4899',
    x: -27,
    z: 13,
    w: 14,
    d: 13,
    h: 7.5,
    interactX: -17,
    interactZ: 13,
    interactRadius: 4.6,
    promptLabel: 'Build Group Project',
  },
  {
    id: 'rest',
    name: 'Rest Area Café',
    shortName: 'REST CAFÉ',
    type: 'rest',
    role: 'Restore Energy & Focus',
    icon: '☕',
    color: 0x10b981,
    hex: '#10b981',
    x: 27,
    z: 13,
    w: 14,
    d: 13,
    h: 5.5,
    interactX: 17,
    interactZ: 13,
    interactRadius: 4.8,
    promptLabel: 'Rest & Grab Coffee',
  },
];

export const TASK_BUILDINGS = BUILDINGS.filter((b) => b.id !== 'rest');

export function getBuildingById(id) {
  return BUILDINGS.find((b) => b.id === id) || null;
}

export const TASK_CATEGORY_META = {
  assignment: { label: 'Assignment', icon: '📚', color: '#f59e0b', buildingId: 'library' },
  coding: { label: 'Coding', icon: '💻', color: '#06b6d4', buildingId: 'lab' },
  exam: { label: 'Exam', icon: '📝', color: '#a855f7', buildingId: 'exam' },
  project: { label: 'Project', icon: '🚀', color: '#ec4899', buildingId: 'project' },
};

export const PRIORITY_META = {
  critical: { label: 'CRITICAL', color: '#f43f5e', badgeClass: 'prio-critical', penaltyMult: 1.5, reward: 280, energyCost: 20, focusCost: 14, effortClicks: 6 },
  high: { label: 'HIGH', color: '#f97316', badgeClass: 'prio-high', penaltyMult: 1.2, reward: 220, energyCost: 16, focusCost: 12, effortClicks: 5 },
  medium: { label: 'MEDIUM', color: '#38bdf8', badgeClass: 'prio-medium', penaltyMult: 1.0, reward: 175, energyCost: 13, focusCost: 9, effortClicks: 4 },
};

const FALLBACK_QUIZZES = {
  assignment: {
    mode: 'mcq',
    question: 'Best habit to finish a research assignment cleanly on time?',
    options: ['Outline key points first', 'Skip citations', 'Start 1 minute before due'],
    correct: 0,
    explanation: 'A quick outline keeps your writing focused and cuts revision time in half.',
  },
  coding: {
    mode: 'mcq',
    question: 'Fastest way to catch a bug before submitting your code?',
    options: ['Delete all tests', 'Reproduce & check logs', 'Rename variables randomly'],
    correct: 1,
    explanation: 'Reproducing the exact failure and inspecting logs pinpoints the root cause quickly.',
  },
  exam: {
    mode: 'mcq',
    question: 'Smartest strategy when stuck on a tough exam question?',
    options: ['Stare at it for 20 min', 'Skip & return later', 'Leave half the paper blank'],
    correct: 1,
    explanation: 'Skipping tough questions temporarily secures guaranteed points on the rest of the paper.',
  },
  project: {
    mode: 'mcq',
    question: 'What makes a group project presentation stand out?',
    options: ['Clear demo & roles', 'Tiny walls of text', 'No rehearsal'],
    correct: 0,
    explanation: 'A smooth live demo paired with clear team ownership engages judges immediately.',
  },
};

export function createDefaultTaskPlans(durationSec = 300) {
  const scaled = (ratio, min = 45) => Math.max(min, Math.round(durationSec * ratio));
  return [
    {
      id: 't-assign-1',
      title: 'AVL vs Red-Black Reading',
      buildingId: 'library',
      priority: 'high',
      timeLimitSec: scaled(0.45, 60),
      prompt: 'Read the passage carefully and spot all key ideas.',
      quiz: {
        mode: 'reading',
        title: 'Balanced Binary Search Trees',
        passage:
          'Self-balancing binary search trees guarantee O(log n) lookup, insertion, and deletion by preventing the tree from skewing into a linked list. AVL trees enforce strict height balance (at most 1 level difference between subtrees), making reads slightly faster. Red-Black trees relax balance slightly so insertions and deletions need fewer rotations — ideal for write-heavy maps and schedulers.',
        keyPoints: [
          'Both guarantee O(log n) search, insert & delete',
          'AVL trees are more strictly balanced (faster reads)',
          'Red-Black trees do fewer rotations on updates',
        ],
        explanation: 'Use AVL when lookups dominate; use Red-Black trees when inserts and deletes happen frequently.',
      },
    },
    {
      id: 't-code-1',
      title: 'REST API Debug Sprint',
      buildingId: 'lab',
      priority: 'critical',
      timeLimitSec: scaled(0.38, 60),
      prompt: 'Patch the auth middleware timeout before the lab check!',
      quiz: {
        mode: 'mcq',
        question: 'Which HTTP status code best indicates an expired auth token?',
        options: ['401 Unauthorized', '404 Not Found', '502 Bad Gateway'],
        correct: 0,
        explanation: '401 tells the client authentication is missing or expired, prompting a refresh or login.',
      },
    },
    {
      id: 't-proj-1',
      title: 'Hackathon Pitch Deck',
      buildingId: 'project',
      priority: 'medium',
      timeLimitSec: scaled(0.65, 75),
      prompt: 'Design the problem, architecture, and live demo slides.',
      quiz: {
        mode: 'mcq',
        question: 'What wins judges over fastest during a 2-minute demo?',
        options: ['30 slides of text', 'Working live flow', 'Tiny font UML'],
        correct: 1,
        explanation: 'Showing the core feature working live proves execution far better than heavy slides.',
      },
    },
    {
      id: 't-exam-1',
      title: 'Operating Systems Quiz',
      buildingId: 'exam',
      priority: 'high',
      timeLimitSec: scaled(0.58, 70),
      prompt: 'Scheduling, deadlocks, and virtual memory rapid check.',
      quiz: {
        mode: 'mcq',
        question: 'Which condition is NOT required for a deadlock?',
        options: ['Mutual Exclusion', 'Circular Wait', 'Preemption'],
        correct: 2,
        explanation: 'Deadlock requires NO preemption. If resources can be forcibly preempted, deadlock breaks.',
      },
    },
    {
      id: 't-assign-2',
      title: 'Calculus Context Reading',
      buildingId: 'library',
      priority: 'medium',
      timeLimitSec: scaled(0.8, 90),
      prompt: 'Read the summary notes and highlight the core concepts.',
      quiz: {
        mode: 'reading',
        title: 'The Fundamental Theorem of Calculus',
        passage:
          'Differentiation measures an instantaneous rate of change (the slope of a tangent line), while definite integration sums infinitely small slices to find total accumulation (area under a curve). The Fundamental Theorem connects both ideas: integrating a function’s derivative over [a, b] simply equals the net change F(b) − F(a), turning tough area sums into quick antiderivative evaluations.',
        keyPoints: [
          'Derivatives measure instantaneous rate / slope',
          'Integrals measure total accumulated area',
          'Net change links both: F(b) − F(a)',
        ],
        explanation: 'Remember: derivative = rate of change, integral = accumulated total.',
      },
    },
    {
      id: 't-code-2',
      title: 'UI Bug Bash & Deploy',
      buildingId: 'lab',
      priority: 'high',
      timeLimitSec: scaled(0.86, 95),
      prompt: 'Fix the responsive layout glitch and pass the build check.',
      quiz: {
        mode: 'mcq',
        question: 'Which CSS property stops flex items from overflowing?',
        options: ['min-width: 0', 'cursor: pointer', 'z-index: -1'],
        correct: 0,
        explanation: 'Flex items default to min-width: auto; setting min-width: 0 allows shrinking and wrapping.',
      },
    },
    {
      id: 't-proj-2',
      title: 'Final Capstone Demo',
      buildingId: 'project',
      priority: 'critical',
      timeLimitSec: scaled(0.95, 110),
      prompt: 'Coordinate teammates and rehearse the final presentation.',
      quiz: {
        mode: 'mcq',
        question: 'Best backup plan if demo Wi-Fi drops on stage?',
        options: ['Blame the router', 'Offline fallback mode', 'Close the laptop'],
        correct: 1,
        explanation: 'A local/offline fallback guarantees your pitch finishes smoothly no matter the network.',
      },
    },
    {
      id: 't-exam-2',
      title: 'Algorithms Midterm Exam',
      buildingId: 'exam',
      priority: 'critical',
      timeLimitSec: scaled(1.0, 120),
      prompt: 'Write a clear descriptive explanation of Binary Search.',
      quiz: {
        mode: 'descriptive',
        question: 'Explain how Binary Search works and why its time complexity is O(log n).',
        keywords: ['sorted', 'middle', 'half', 'log'],
        minWords: 10,
        modelAnswer:
          'Binary Search requires a sorted array. It compares the target to the middle element and discards half of the remaining search range each step, finishing in O(log n) time.',
        explanation: 'Mentioning sorted input, checking the middle, and halving each step earns full credit!',
      },
    },
  ];
}

export function buildRuntimeTask(plan, index = 0, currentElapsed = 0, fallbackDurationSec = 300) {
  const building = getBuildingById(plan.buildingId) || TASK_BUILDINGS[0];
  const category = building.type || 'assignment';
  const prio = PRIORITY_META[plan.priority] || PRIORITY_META.medium;
  const timeLimitSec = Math.max(
    15,
    Math.min(3600, Math.round(Number(plan.timeLimitSec) || Math.round(fallbackDurationSec * 0.5)))
  );

  return {
    id: plan.id || `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: String(plan.title || `${building.name} Task`).trim().slice(0, 48),
    category,
    buildingId: building.id,
    priority: plan.priority in PRIORITY_META ? plan.priority : 'medium',
    prompt: String(plan.prompt || `Complete this task at the ${building.name}.`).trim().slice(0, 120),
    timeLimitSec,
    reward: Number(plan.reward) || prio.reward,
    penalty: Number(plan.penalty) || Math.round(prio.reward * 0.45),
    energyCost: Number(plan.energyCost) || prio.energyCost,
    focusCost: Number(plan.focusCost) || prio.focusCost,
    effortClicks: Number(plan.effortClicks) || prio.effortClicks,
    quiz: plan.quiz || FALLBACK_QUIZZES[category] || FALLBACK_QUIZZES.assignment,
    quizResult: null, // null | 'correct' | 'wrong'
    userAnswerText: null,
    order: index,
    status: 'active',
    deadlineAtElapsed: currentElapsed + timeLimitSec,
    completedAtElapsed: null,
    progress: 0,
    isCustom: Boolean(plan.isCustom),
  };
}

export function createInitialTasks(durationSec = 300, taskPlans = null) {
  const plans =
    Array.isArray(taskPlans) && taskPlans.length > 0
      ? taskPlans
      : createDefaultTaskPlans(durationSec);
  return plans.map((plan, index) => buildRuntimeTask(plan, index, 0, durationSec));
}

export const DISTRACTION_QUOTES = [
  '“Just one quick Reel…”',
  '“Did you see the group chat?!”',
  '“Viral meme alert!”',
  '“14 unread Discord pings!”',
  '“Coffee break right now?”',
  '“Wait, hear this gossip!”',
];

export const FRIEND_NPC_CONFIGS = [
  { name: 'Sam', color: 0x38bdf8, pants: 0x1e293b, hair: 0x3b2314, startX: -10, startZ: 6, radius: 11, speed: 3.1, quote: '“Yo, gaming night at 7?”' },
  { name: 'Priya', color: 0xfb7185, pants: 0x312e81, hair: 0x18181b, startX: 11, startZ: 5, radius: 10, speed: 2.8, quote: '“OMG check this meme!”' },
  { name: 'Dev', color: 0xa3e635, pants: 0x1f2937, hair: 0x2c1b0e, startX: 0, startZ: -12, radius: 9, speed: 3.4, quote: '“Skip lab for fries?”' },
  { name: 'Nina', color: 0xc084fc, pants: 0x0f172a, hair: 0x5b21b6, startX: -6, startZ: 18, radius: 12, speed: 2.6, quote: '“Quick campus selfie?”' },
];

export const ENDINGS = {
  survivor: {
    id: 'survivor',
    title: 'SURVIVOR',
    subtitle: 'Dean’s List Legend! You crushed the campus gauntlet.',
    color: '#10b981',
    accent: '#fbbf24',
    badge: 'S-RANK FINISH',
    icon: '🏆',
  },
  barely: {
    id: 'barely',
    title: 'BARELY SURVIVED',
    subtitle: 'Running on cold brew and sheer willpower — you made it!',
    color: '#f59e0b',
    accent: '#38bdf8',
    badge: 'CLOSE CALL',
    icon: '😅',
  },
  disaster: {
    id: 'disaster',
    title: 'DEADLINE DISASTER',
    subtitle: 'The deadlines won today. Time to reboot and dash again!',
    color: '#f43f5e',
    accent: '#a855f7',
    badge: 'GAME OVER',
    icon: '💥',
  },
};

export const PICKUP_SPOTS = [
  { x: -12, z: -2, kind: 'coffee' },
  { x: 12, z: -2, kind: 'coffee' },
  { x: 0, z: 16, kind: 'snack' },
  { x: -14, z: -24, kind: 'snack' },
  { x: 14, z: -24, kind: 'coffee' },
];

export const DEFAULT_LEADERBOARD = [
  { name: 'Aria_Dev', character: 'Aria', score: 1940, completed: 8, total: 8, ending: 'survivor', mode: 'standard', date: '2026-12-20' },
  { name: 'ByteLeo', character: 'Leo', score: 1580, completed: 6, total: 8, ending: 'survivor', mode: 'standard', date: '2026-12-19' },
  { name: 'MayaRuns', character: 'Maya', score: 1120, completed: 5, total: 8, ending: 'barely', mode: 'quick', date: '2026-12-18' },
  { name: 'ZainLead', character: 'Zain', score: 860, completed: 4, total: 8, ending: 'barely', mode: 'standard', date: '2026-12-17' },
];
