/**
 * Curated offline student-life challenge deck + live Gemini API client.
 * Never touches any API key on the frontend — calls POST /api/challenge on the server.
 */

export const OFFLINE_CHALLENGES = [
  {
    id: 'off-battery',
    title: 'Laptop Battery at 6%!',
    category: 'Tech',
    icon: '🔋',
    scenario: 'Your laptop flashes CRITICAL BATTERY right before pushing your code. Every outlet nearby is taken!',
    choices: [
      {
        label: 'Sprint to Lab Outlet',
        detail: '-14s, -8 Energy, +120 Score',
        outcome: 'You snagged the last corner socket and pushed clean code just in time!',
        effects: { energy: -8, focus: 5, time: -14, score: 120 },
      },
      {
        label: 'Borrow Friend’s Charger',
        detail: '+10 Focus, -5s, +70 Score',
        outcome: 'A classmate lent you a USB-C brick in exchange for your notes.',
        effects: { energy: 0, focus: 10, time: -5, score: 70 },
      },
      {
        label: 'Drop Brightness & Risk It',
        detail: '+10s saved, -15 Focus, +40 Score',
        outcome: 'Barely saved at 1%! Your eyes are tired, though.',
        effects: { energy: -4, focus: -15, time: 8, score: 40 },
      },
    ],
  },
  {
    id: 'off-teammate',
    title: 'Urgent Teammate SOS',
    category: 'Teamwork',
    icon: '🆘',
    scenario: 'Your project partner accidentally deleted the demo CSS 10 minutes before the review!',
    choices: [
      {
        label: 'Emergency Pair-Fix',
        detail: '-12 Energy, -10s, +170 Score',
        outcome: 'Legend move! You restored the repo from reflog and earned huge trust.',
        effects: { energy: -12, focus: 6, time: -10, score: 170 },
      },
      {
        label: 'Send Quick Git Guide',
        detail: '-5 Focus, +85 Score',
        outcome: 'They recovered half the styles themselves while you stayed on track.',
        effects: { energy: -2, focus: -5, time: 0, score: 85 },
      },
      {
        label: 'Mute & Focus on Exam',
        detail: '+12 Focus, -60 Score',
        outcome: 'Your own prep stayed sharp, though the team Slack is exploding.',
        effects: { energy: 4, focus: 12, time: 5, score: -60 },
      },
    ],
  },
  {
    id: 'off-early-deadline',
    title: 'Surprise Early Deadline!',
    category: 'Academic',
    icon: '⏰',
    scenario: 'Professor announces the portal closes earlier than listed due to “server maintenance.”',
    choices: [
      {
        label: 'Turbo Submit Draft',
        detail: '-14 Energy, +135 Score',
        outcome: 'Not flawless, but timestamped early! The professor appreciates the hustle.',
        effects: { energy: -14, focus: -6, time: 10, score: 135 },
      },
      {
        label: 'Email Polite Extension',
        detail: '+16s time, -10 Focus',
        outcome: 'Approved! You got a tiny grace window — spend it wisely.',
        effects: { energy: 0, focus: -10, time: 16, score: 35 },
      },
      {
        label: 'Polish & Gamble',
        detail: '-12s, +160 Score',
        outcome: 'You hit Submit with 3 seconds to spare. Pure adrenaline!',
        effects: { energy: -10, focus: -8, time: -12, score: 160 },
      },
    ],
  },
  {
    id: 'off-wifi',
    title: 'Campus Wi-Fi Crashed!',
    category: 'Tech',
    icon: '📶',
    scenario: 'Every laptop in the quad just lost internet during peak submission hour.',
    choices: [
      {
        label: 'Use Phone Hotspot',
        detail: '-6 Focus, +110 Score',
        outcome: 'Data bill ouch, but you stayed connected and kept your momentum!',
        effects: { energy: -3, focus: -6, time: 0, score: 110 },
      },
      {
        label: 'Run to Computer Lab LAN',
        detail: '-12 Energy, +145 Score',
        outcome: 'Gigabit Ethernet saved the day — uploads flew in milliseconds!',
        effects: { energy: -12, focus: 10, time: -6, score: 145 },
      },
      {
        label: 'Work Offline & Breathe',
        detail: '+16 Energy, +12 Focus',
        outcome: 'Zero distractions helped you draft your clearest solution yet.',
        effects: { energy: 16, focus: 12, time: -8, score: 50 },
      },
    ],
  },
  {
    id: 'off-popquiz',
    title: 'Unexpected Pop Quiz!',
    category: 'Academic',
    icon: '📋',
    scenario: 'The TA drops a surprise 5-minute bonus quiz on the front desk as you walk past.',
    choices: [
      {
        label: 'Tackle It Confidently',
        detail: '-10 Energy, +155 Score',
        outcome: 'Nailed the tricky edge case! Bonus marks locked in.',
        effects: { energy: -10, focus: 6, time: -8, score: 155 },
      },
      {
        label: 'Quick Guess & Dash',
        detail: '-4 Focus, +60 Score',
        outcome: 'Partial credit earned without wrecking your schedule.',
        effects: { energy: -3, focus: -4, time: 4, score: 60 },
      },
      {
        label: 'Skip to Guard Energy',
        detail: '+10 Energy, -45 Score',
        outcome: 'You stayed fresh for higher-priority deadlines waiting across campus.',
        effects: { energy: 10, focus: 5, time: 8, score: -45 },
      },
    ],
  },
  {
    id: 'off-coffee',
    title: 'Free Cold Brew Cart!',
    category: 'Wellness',
    icon: '☕',
    scenario: 'A campus club is giving away iced espresso samples near the fountain — huge line forming!',
    choices: [
      {
        label: 'Double Shot Power-Up',
        detail: '+28 Energy, -8s, +40 Score',
        outcome: 'Instant caffeine warp! Your stride feels unstoppable.',
        effects: { energy: 28, focus: 8, time: -8, score: 40 },
      },
      {
        label: 'Quick Water & Stretch',
        detail: '+14 Energy, +16 Focus',
        outcome: 'Hydrated and calm — zero caffeine crash later!',
        effects: { energy: 14, focus: 16, time: -2, score: 50 },
      },
      {
        label: 'Keep Sprinting Past',
        detail: '+6s saved, +80 Score',
        outcome: 'Iron discipline! You beat the crowd straight to your task.',
        effects: { energy: -4, focus: 4, time: 6, score: 80 },
      },
    ],
  },
  {
    id: 'off-printer',
    title: 'Library Printer Jam',
    category: 'Tech',
    icon: '🖨️',
    scenario: 'The only printer holding your lab report flashes “PAPER JAM 0x42” with 3 students watching.',
    choices: [
      {
        label: 'Fix the Roller Like a Pro',
        detail: '-6 Energy, +130 Score',
        outcome: 'Everyone claps as the pages slide out warm and crisp!',
        effects: { energy: -6, focus: 12, time: -6, score: 130 },
      },
      {
        label: 'Switch to PDF Link',
        detail: '+10s saved, +65 Score',
        outcome: 'Digital submission accepted — smart shortcut!',
        effects: { energy: 0, focus: 2, time: 10, score: 65 },
      },
      {
        label: 'Wait in Backup Queue',
        detail: '-15s, +12 Energy',
        outcome: 'Slow line, but you caught your breath scrolling flashcards.',
        effects: { energy: 12, focus: 5, time: -15, score: 20 },
      },
    ],
  },
  {
    id: 'off-memes',
    title: 'Group Chat Meltdown',
    category: 'Social',
    icon: '💬',
    scenario: 'Your hostel group just sent 47 messages debating tonight’s pizza toppings.',
    choices: [
      {
        label: 'Enable Do-Not-Disturb',
        detail: '+18 Focus, +90 Score',
        outcome: 'Sweet silence! Your productivity instantly bounced back.',
        effects: { energy: 4, focus: 18, time: 4, score: 90 },
      },
      {
        label: 'Vote Pepperoni & Bounce',
        detail: '+6 Energy, -4s, +50 Score',
        outcome: 'Dinner secured in 5 seconds flat.',
        effects: { energy: 6, focus: 0, time: -4, score: 50 },
      },
      {
        label: 'Argue for Pineapple',
        detail: '-14 Focus, -12s, +10 Score',
        outcome: 'Chaotic debate accomplished nothing, yet you feel weirdly energized.',
        effects: { energy: 12, focus: -14, time: -12, score: 10 },
      },
    ],
  },
  {
    id: 'off-office-hours',
    title: 'Golden Office Hours Tip',
    category: 'Academic',
    icon: '💡',
    scenario: 'You spot the professor leaving the Exam Hall early — she waves you over!',
    choices: [
      {
        label: 'Ask About Topic Weight',
        detail: '+18 Focus, +140 Score',
        outcome: 'Jackpot! She confirmed Dynamic Programming is worth double marks.',
        effects: { energy: -4, focus: 18, time: -6, score: 140 },
      },
      {
        label: 'Review Project Rubric',
        detail: '+110 Score, +8 Focus',
        outcome: 'Easy extra points spotted on your live demo checklist!',
        effects: { energy: 0, focus: 8, time: -4, score: 110 },
      },
      {
        label: 'Wave & Keep Moving',
        detail: '+10s saved, +35 Score',
        outcome: 'You stayed glued to your own game plan.',
        effects: { energy: 2, focus: 0, time: 10, score: 35 },
      },
    ],
  },
  {
    id: 'off-powernap',
    title: 'Sunlit Bench Temptation',
    category: 'Wellness',
    icon: '😴',
    scenario: 'A cool breeze hits the quad bench. Your eyes feel heavy after pulling an all-nighter.',
    choices: [
      {
        label: '10-Min Power Nap',
        detail: '+32 Energy, -16s',
        outcome: 'You woke up refreshed — brain fog completely cleared!',
        effects: { energy: 32, focus: 14, time: -16, score: 25 },
      },
      {
        label: 'Jumping Jacks Reset',
        detail: '+16 Energy, +10 Focus',
        outcome: 'Blood flowing again without losing precious clock time!',
        effects: { energy: 16, focus: 10, time: -3, score: 55 },
      },
      {
        label: 'Push Through Fatigue',
        detail: '-15 Energy, +95 Score',
        outcome: 'Pure grit! Just remember to visit the Rest Area Café soon.',
        effects: { energy: -15, focus: -8, time: 6, score: 95 },
      },
    ],
  },
  {
    id: 'off-git-conflict',
    title: 'Massive Merge Conflict!',
    category: 'Tech',
    icon: '🔀',
    scenario: '38 files turned red with `<<<<<<< HEAD` markers right before your lab assessment.',
    choices: [
      {
        label: 'Careful Manual Resolve',
        detail: '-10 Energy, -10s, +165 Score',
        outcome: 'Zero regressions and all tests green. Ship it!',
        effects: { energy: -10, focus: -4, time: -10, score: 165 },
      },
      {
        label: 'Checkout Clean Branch',
        detail: '+8 Focus, +80 Score',
        outcome: 'Safely cherry-picked the core feature and stayed calm.',
        effects: { energy: -2, focus: 8, time: -2, score: 80 },
      },
      {
        label: 'Accept Ours & Pray',
        detail: '+10s saved, -16 Focus',
        outcome: 'Fast! Wait… did someone’s navbar just disappear?',
        effects: { energy: 0, focus: -16, time: 10, score: 20 },
      },
    ],
  },
  {
    id: 'off-mentor',
    title: 'Hackathon Mentor Drop-In',
    category: 'Teamwork',
    icon: '🧑‍🏫',
    scenario: 'An alumni engineer stops by your bench offering 2 minutes of honest pitch feedback.',
    choices: [
      {
        label: 'Pitch Full Demo Flow',
        detail: '-6 Energy, +150 Score',
        outcome: 'Her UX suggestion made your project 10x clearer for judges!',
        effects: { energy: -6, focus: 12, time: -6, score: 150 },
      },
      {
        label: 'Ask One Quick Question',
        detail: '+90 Score, +10 Focus',
        outcome: 'Crisp insight without interrupting your sprint.',
        effects: { energy: 0, focus: 10, time: -2, score: 90 },
      },
      {
        label: 'Trade Contacts Later',
        detail: '+8s saved, +30 Score',
        outcome: 'You kept racing the clock and grabbed her card.',
        effects: { energy: 4, focus: 0, time: 8, score: 30 },
      },
    ],
  },
];

export async function checkGeminiHealth() {
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    if (!res.ok) return { configured: false, model: null };
    const data = await res.json();
    return {
      configured: Boolean(data.geminiConfigured),
      model: data.model || null,
    };
  } catch {
    return { configured: false, model: null };
  }
}

export async function generateChallenge(state) {
  const activeUrgent = state.tasks
    .filter((t) => t.status === 'active')
    .sort((a, b) => a.deadlineAtElapsed - b.deadlineAtElapsed)[0];

  const payload = {
    characterName: `${state.character.name} (${state.character.title})`,
    timeRemainingSec: state.timeRemaining,
    energy: state.energy,
    focus: state.focus,
    completedCount: state.tasks.filter((t) => t.status === 'completed').length,
    totalTasks: state.tasks.length,
    urgentTaskTitle: activeUrgent?.title || 'Final Capstone',
    recentTitles: state.recentChallengeTitles.slice(-5),
  };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch('/api/challenge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify(payload),
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      if (data?.source === 'gemini' && data?.challenge) {
        return data.challenge;
      }
    }
  } catch {
    // Graceful fallback to offline deck
  }

  return pickOfflineChallenge(state.recentChallengeTitles);
}

function pickOfflineChallenge(recentTitles = []) {
  const pool = OFFLINE_CHALLENGES.filter((c) => !recentTitles.includes(c.title));
  const list = pool.length ? pool : OFFLINE_CHALLENGES;
  const chosen = list[Math.floor(Math.random() * list.length)];
  return {
    ...chosen,
    source: 'offline',
    choices: chosen.choices.map((c, idx) => ({ ...c, id: `c-${idx}` })),
  };
}

const OFFLINE_STUDY_BANK = {
  assignment: [
    {
      question: 'Which approach gives you the strongest start on a technical report?',
      options: ['Write an outline & key citations first', 'Copy raw notes with no headings', 'Skip proofreading to finish fast'],
      correct: 0,
      explanation: 'An outline structures your argument clearly and saves rewriting time later.',
    },
    {
      question: 'In academic writing, why is citing sources important?',
      options: ['It increases page count', 'It verifies claims & avoids plagiarism', 'It hides weak arguments'],
      correct: 1,
      explanation: 'Proper citations credit original authors and let readers verify your evidence.',
    },
  ],
  coding: [
    {
      question: 'What is the smartest first step when fixing a production bug?',
      options: ['Reproduce reliably & read error logs', 'Rewrite the whole module from scratch', 'Remove all try/catch blocks'],
      correct: 0,
      explanation: 'Reproducing the bug and checking logs isolates the root cause in minutes.',
    },
    {
      question: 'Which HTTP status code means the request succeeded and created a resource?',
      options: ['200 OK', '201 Created', '400 Bad Request'],
      correct: 1,
      explanation: '201 Created explicitly signals that a POST request created a new resource.',
    },
  ],
  exam: [
    {
      question: 'What is the best time-management tactic during a timed exam?',
      options: ['Answer easy/high-weight items first', 'Spend half the clock on question 1', 'Never leave time to review'],
      correct: 0,
      explanation: 'Locking in confident marks first lowers stress and maximizes your total score.',
    },
    {
      question: 'Which study technique has the strongest evidence for long-term recall?',
      options: ['Passive re-reading only', 'Active recall & practice testing', 'Highlighting every sentence'],
      correct: 1,
      explanation: 'Testing yourself forces retrieval from memory, strengthening retention dramatically.',
    },
  ],
  project: [
    {
      question: 'What makes a hackathon project demo memorable to judges?',
      options: ['Clear problem + smooth live flow', 'Reading 25 dense bullet slides', 'Explaining unfinished boilerplate'],
      correct: 0,
      explanation: 'Judges remember a real working solution that clearly solves a relatable problem.',
    },
    {
      question: 'How should a team prevent last-minute merge disasters?',
      options: ['Push all edits to main untested', 'Work on feature branches & commit often', 'Zip files over chat once a day'],
      correct: 1,
      explanation: 'Small frequent commits on branches make integration and rollbacks effortless.',
    },
  ],
};

/**
 * Generates a helpful study question for a user-assigned task.
 * Uses server-side Gemini (/api/question) if configured, otherwise falls back cleanly offline.
 */
export async function generateStudyQuestion({ title, buildingName, category = 'assignment', prompt = '' }) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch('/api/question', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ title, buildingName, category, prompt }),
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data?.source === 'gemini' && data?.question) {
        return { ...data.question, source: 'gemini' };
      }
    }
  } catch {
    // Fallback to offline helper
  }

  const bank = OFFLINE_STUDY_BANK[category] || OFFLINE_STUDY_BANK.assignment;
  const pick = bank[Math.floor(Math.random() * bank.length)];
  return {
    mode: 'mcq',
    ...pick,
    source: 'offline',
  };
}
