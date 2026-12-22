/**
 * Server-side Vite middleware that proxies AI challenge generation to Gemini API.
 * Keeps GEMINI_API_KEY strictly on the server so it is NEVER exposed in frontend code.
 */
export function createChallengeMiddleware({ apiKey, model = 'gemini-2.0-flash' }) {
  return async (req, res, next) => {
    const urlPath = (req.url || '').split('?')[0];

    if (urlPath === '/api/health' && req.method === 'GET') {
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          ok: true,
          geminiConfigured: Boolean(apiKey),
          model: apiKey ? model : null,
        })
      );
      return;
    }

    if (urlPath === '/api/question' && req.method === 'POST') {
      res.setHeader('Content-Type', 'application/json');
      if (!apiKey) {
        res.statusCode = 200;
        res.end(JSON.stringify({ source: 'offline', question: null }));
        return;
      }
      try {
        const body = await readJsonBody(req);
        const question = await fetchGeminiQuestion({ apiKey, model, context: body });
        res.statusCode = 200;
        res.end(JSON.stringify({ source: 'gemini', question }));
      } catch {
        res.statusCode = 200;
        res.end(JSON.stringify({ source: 'offline', question: null }));
      }
      return;
    }

    if (urlPath !== '/api/challenge' || req.method !== 'POST') {
      next();
      return;
    }

    res.setHeader('Content-Type', 'application/json');

    if (!apiKey) {
      res.statusCode = 200;
      res.end(
        JSON.stringify({
          source: 'offline',
          reason: 'GEMINI_API_KEY not configured on server',
          challenge: null,
        })
      );
      return;
    }

    try {
      const body = await readJsonBody(req);
      const challenge = await fetchGeminiChallenge({ apiKey, model, context: body });
      res.statusCode = 200;
      res.end(JSON.stringify({ source: 'gemini', challenge }));
    } catch (err) {
      res.statusCode = 200;
      res.end(
        JSON.stringify({
          source: 'offline',
          reason: err?.message || 'Gemini API request failed',
          challenge: null,
        })
      );
    }
  };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 32 * 1024) {
        reject(new Error('Request payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

async function fetchGeminiChallenge({ apiKey, model, context }) {
  const {
    characterName = 'Student',
    timeRemainingSec = 180,
    energy = 70,
    focus = 70,
    completedCount = 0,
    totalTasks = 8,
    urgentTaskTitle = 'Midterm Exam',
    recentTitles = [],
  } = context || {};

  const prompt = [
    'You are the dynamic event director for a humorous, relatable 3D college survival game called "DEADLINE DASH".',
    'Generate ONE crisp, punchy unexpected student-life dilemma popup in STRICT JSON format (no markdown fences).',
    `Current state: character=${characterName}, timeLeft=${Math.round(timeRemainingSec)}s, energy=${Math.round(energy)}/100, focus=${Math.round(focus)}/100, tasksDone=${completedCount}/${totalTasks}, nextUrgentTask="${urgentTaskTitle}".`,
    recentTitles.length ? `Avoid repeating these recent scenarios: ${recentTitles.join('; ')}.` : '',
    'Pick a realistic scenario type such as: urgent teammate request, early assignment deadline, unexpected pop quiz, laptop battery emergency, campus Wi-Fi outage, professor office-hour surprise, printer jam, club chaos, or coffee spill.',
    'Output EXACTLY this JSON schema:',
    '{',
    '  "title": "Short catchy title (3-6 words)",',
    '  "category": "Tech" | "Social" | "Academic" | "Wellness" | "Teamwork",',
    '  "icon": "single emoji",',
    '  "scenario": "Vivid 1-2 sentence situation (max 190 chars)",',
    '  "choices": [',
    '    {',
    '      "label": "Choice action (2-5 words)",',
    '      "detail": "Short trade-off hint (max 45 chars)",',
    '      "outcome": "Witty 1-sentence result (max 110 chars)",',
    '      "effects": { "energy": -30..30, "focus": -30..30, "time": -30..25, "score": -80..180 }',
    '    }',
    '  ]',
    '}',
    'Provide exactly 3 meaningfully different choices (risky/rewarding, balanced, safe/recovery). Keep numbers integer and balanced.',
  ]
    .filter(Boolean)
    .join('\n');

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.9,
          maxOutputTokens: 450,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini HTTP ${response.status}`);
    }

    const data = await response.json();
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim() || '';

    const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsed = JSON.parse(cleaned);
    return sanitizeChallenge(parsed);
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchGeminiQuestion({ apiKey, model, context }) {
  const { title = 'Study Task', buildingName = 'Campus', category = 'assignment', prompt = '' } = context || {};
  const userPrompt = [
    `Create ONE helpful, accurate college-level multiple-choice study question for a student task.`,
    `Task Title: "${title}"`,
    `Block/Category: ${buildingName} (${category})`,
    prompt ? `Student note: "${prompt}"` : '',
    'Respond in STRICT JSON (no markdown fences) with EXACTLY this schema:',
    '{',
    '  "question": "Clear concise question (max 120 chars)",',
    '  "options": ["Option A", "Option B", "Option C"],',
    '  "correct": 0,',
    '  "explanation": "Short helpful takeaway explaining WHY the answer is correct (max 140 chars)"',
    '}',
  ]
    .filter(Boolean)
    .join('\n');

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 280,
          responseMimeType: 'application/json',
        },
      }),
    });
    if (!response.ok) throw new Error(`Gemini HTTP ${response.status}`);
    const data = await response.json();
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim() || '';
    const parsed = JSON.parse(text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim());
    if (!parsed?.question || !Array.isArray(parsed.options) || parsed.options.length < 3) {
      throw new Error('Invalid question JSON');
    }
    return {
      mode: 'mcq',
      question: String(parsed.question).slice(0, 140),
      options: parsed.options.slice(0, 3).map((o) => String(o).slice(0, 60)),
      correct: Math.max(0, Math.min(2, Number(parsed.correct) || 0)),
      explanation: String(parsed.explanation || 'Review this concept before your deadline!').slice(0, 160),
    };
  } finally {
    clearTimeout(timeout);
  }
}

function clampInt(val, min, max, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function sanitizeChallenge(raw) {
  if (!raw || typeof raw.title !== 'string' || !Array.isArray(raw.choices) || raw.choices.length < 2) {
    throw new Error('Malformed Gemini JSON challenge');
  }

  return {
    id: `ai-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: raw.title.slice(0, 60),
    category: String(raw.category || 'Academic').slice(0, 20),
    icon: String(raw.icon || '⚡').slice(0, 4),
    scenario: String(raw.scenario || 'An unexpected campus twist interrupts your sprint!').slice(0, 220),
    source: 'gemini',
    choices: raw.choices.slice(0, 3).map((choice, idx) => ({
      id: `c-${idx}`,
      label: String(choice?.label || `Option ${idx + 1}`).slice(0, 45),
      detail: String(choice?.detail || 'Weigh the trade-off').slice(0, 60),
      outcome: String(choice?.outcome || 'You adapt on the fly and keep moving!').slice(0, 140),
      effects: {
        energy: clampInt(choice?.effects?.energy, -35, 35, 0),
        focus: clampInt(choice?.effects?.focus, -35, 35, 0),
        time: clampInt(choice?.effects?.time, -35, 25, 0),
        score: clampInt(choice?.effects?.score, -100, 220, 0),
      },
    })),
  };
}
