# 🎓 DEADLINE DASH – Survive the Student Life

> **Too Many Tasks. Too Little Time. Can You Survive?**

A playable **3D college survival & active-study game** built with **Three.js**, **Vite**, **Vanilla JS/CSS**, **Web Audio API**, **LocalStorage**, and a **server-side Gemini API proxy** for dynamic AI-generated challenges.

---

## 🎮 What It Does

Explore a sunlit-to-twilight 3D college campus (**Library**, **Computer Lab**, **Examination Hall**, **Project Room**, and **Rest Area Café**), pick from **4 student heroes** (*Aria*, *Leo*, *Maya*, *Zain*), dodge social-media pings and chatty NPC friends, grab coffee/snack pickups, handle unexpected AI dilemma events, and survive before the countdown runs out to reach one of **3 endings**: **SURVIVOR**, **BARELY SURVIVED**, or **DEADLINE DISASTER**.

### Key Features
- **Custom Time Limits:** Choose **Quick (3:00)**, **Standard (5:00)**, **Extended (8:00)**, or **Custom (1–30 minutes)**.
- **3D Navigation:** Floating always-facing 3D building nameplates with live task counts, golden floor waypointer arrow, enlarged corner mini-map, and **Full Interactive Campus Map (`M`)**.
- **Dynamic Atmosphere & Audio:** Morning → Sunset → Twilight sky & lamp lighting, looping background music (`public/audio/bg-music.m4a`) with pause ducking & volume slider, plus procedural Web Audio API sound effects.
- **Leaderboard & Persistence:** Saves top scores, runs played, tasks cleared, hero choice, audio volume, and custom tasks in browser `LocalStorage`.

---

## ✨ Our Twist

Instead of generic mini-games, **players turn their own real study schedule into a 3D survival run**:
- Open **📝 Assign Tasks** (Main Menu) or **`Tab` → ＋ Assign New Task** (mid-game) to assign **custom tasks, priorities, exact per-task time limits, and study activities** to any campus block — with a **live in-game preview**.
- **4 Activity Modes** (so the game is genuinely useful for studying):
  - **📖 Reading Context Challenge (Library — no quiz question!):** Read a real study passage, check off key ideas, and add an optional 1-line summary note.
  - **✍️ Descriptive Answer:** Write a multi-line explanation with a **live word counter** and **real-time key-concept chips** that turn green as you cover them, then compare against the sample answer.
  - **🔘 Multiple Choice (A / B / C)** with instant explanation/study takeaway.
  - **⚡ Short Answer Flashcard** with instant feedback.
- Every run ends with a **📚 Real-Time Study Recap** reviewing your answers and takeaways.

---

## 🤖 AI Mode & Free Models Used

- **Model:** **`gemini-2.0-flash`** (configurable via server env `GEMINI_MODEL`) called through Vite server-side middleware so `GEMINI_API_KEY` is **never exposed in frontend code**.
- **Two Server Endpoints** ([src/ai/apiMiddleware.js](src/ai/apiMiddleware.js)):
  - `POST /api/challenge` — Generates dynamic unexpected student-life dilemma popups (battery dying, teammate SOS, pop quizzes, Wi-Fi outages) with 3 strategic choices and validated integer consequences.
  - `POST /api/question` — Drafts a helpful multiple-choice study question + explanation for a user-assigned task title when clicking **✨ Auto-Suggest Question**.
- **Automatic Offline Fallback:** If `GEMINI_API_KEY` is not set or unreachable, the game seamlessly runs with a **12-card offline dilemma deck** and built-in **offline study-question helper**.

---

## 🏆 Scoring & Endings

| Action / Event | Points / Effect |
|---|---|
| **CRITICAL** task base reward | `+280 pts` (`-20 Energy`, `-14 Focus`) |
| **HIGH** task base reward | `+220 pts` (`-16 Energy`, `-12 Focus`) |
| **MEDIUM** task base reward | `+175 pts` (`-13 Energy`, `-9 Focus`) |
| **Study Question / Reading / Descriptive Bonus** | `+100 pts`, `+55–60%` progress, `+8–10 Focus` |
| **Combo Multiplier** (consecutive completions) | Up to **x5** (`+12%` per combo tier) |
| **Character Category Bonus** | Up to `+25%` score (e.g., Aria Coding, Zain Projects) |
| **Pickups** (Coffee / Snack) | `+35 / +30 pts`, Energy & Focus boost |
| **Early Victory Bonus** (all tasks done early) | `+4 pts` per second remaining |
| **Missed Deadline Penalty** | `-1.0×` to `-1.5×` base penalty, `-10 Focus`, combo reset |

**Endings:**
- **🏆 SURVIVOR:** Complete `75%+` of assigned tasks (or `100%` early).
- **😅 BARELY SURVIVED:** Complete `35%–74%` before time expires (or `60%+` with `500+ pts` on Energy collapse).
- **💥 DEADLINE DISASTER:** Below `35%` completed or Energy collapses to `0`.

---

## ✅ How Puzzles & Answers Are Checked

- **Reading Context (Library):** Tracks which **Key Ideas** the player explicitly checks off while reading; unlocks completion bonus once all key ideas are confirmed (optional reflection note saved to Study Recap).
- **Descriptive Answer:** Counts words in real time and checks case-insensitive **key-concept keywords** (requires `minWords` and at least `50%` of listed keywords for the bonus), then displays hit/missed concepts alongside the **Model / Sample Answer**.
- **Multiple Choice (MCQ):** Exact option index comparison (`0 / 1 / 2`) with instant correct-answer reveal and explanation.
- **Short Answer:** Normalized string comparison (lowercase, alphanumeric-only exact/substring match).
- **AI Challenges:** Strict JSON schema validation and integer range clamping on the server (`energy`/`focus` `-35..35`, `time` `-35..25`, `score` `-100..220`) before sending to the client.

---

## ⚠️ Known Limits

- **No cloud database / accounts:** Leaderboard scores, stats, and custom tasks are stored locally per browser in `LocalStorage`.
- **Descriptive answer grading is keyword-based** (plus word count), not semantic LLM grading, so equivalent synonyms outside the listed keywords may require manual comparison against the sample answer.
- **Desktop-first controls:** Designed for keyboard + mouse (`WASD`, `Shift`, `E`, `Tab`, `M`, `H`, `Esc`); no virtual touch joystick for mobile yet.
- **Audio autoplay policy:** Looping background music starts automatically after the first click or keypress in the browser.
- **Live Gemini mode requires a server-side `.env` key:** Static builds without the Vite preview/dev middleware automatically fall back to the built-in offline decks.

---

## 🎮 Controls

| Key / Input | Action |
|---|---|
| `W` `A` `S` `D` / Arrow Keys | Move around campus |
| `Shift` | Sprint (costs extra Energy) |
| `E` | Interact with building / Rest Area Café |
| `Tab` | Open Task Dashboard & assign new task |
| `M` | Full Interactive Campus Map |
| `H` | Guide, Features & Controls |
| `Mouse Drag` / `Q` `R` | Orbit third-person camera (`Scroll` to zoom) |
| `Esc` | Close modal or Pause / Music Volume |

---

## 🚀 Run Locally

```bash
npm install
npm run dev
```
Open **`http://localhost:5173`**.

*(Optional)* Enable live Gemini AI challenges by copying `.env.example` to `.env`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash
```

Production build:
```bash
npm run build
npm run preview
```

---

## 📸 Screenshots

| Main Menu | Task & Question Builder |
|---|---|
| ![Main Menu](screenshots/01-main-menu.png) | ![Task Planner](screenshots/02-task-planner.png) |

| Full Campus Map | AI Challenge Event |
|---|---|
| ![Campus Map](screenshots/06-full-campus-map.png) | ![AI Challenge](screenshots/05-ai-challenge-popup.png) |

---

## 📁 Folder Structure

```text
├── index.html
├── package.json
├── vite.config.js               # Vite config + server-side Gemini middleware
├── .env.example                 # Optional server-side GEMINI_API_KEY template
├── public/audio/bg-music.m4a    # Looping background music
├── screenshots/                 # 6 Devpost-ready 1200x800 (3:2) screenshots
└── src/
    ├── main.js                  # Game bootstrap, state wiring & loop
    ├── styles/main.css          # Purple/navy gaming UI & responsive styles
    ├── core/                    # constants.js, state.js, storage.js, audio.js
    ├── game/                    # campus.js, character.js, distractions.js, particles.js, engine.js
    ├── ai/                      # apiMiddleware.js, challenges.js
    └── ui/                      # hud.js, screens.js
```
