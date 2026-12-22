# 🎓 DEADLINE DASH – Survive the Student Life

> **Too Many Tasks. Too Little Time. Can You Survive?**

A complete, playable **3D browser-based college survival game** built for hackathon demonstrations using **Three.js**, **Vite**, **Vanilla JS/CSS**, **Web Audio API**, **LocalStorage**, and a **server-side Gemini API proxy** for dynamic AI-generated challenges.

---

## ✨ Features

- **Interactive 3D College Campus**
  - **Library** — Assignments & Research
  - **Computer Lab** — Coding Assessments
  - **Examination Hall** — Exams & Pop Quizzes
  - **Project Room** — Group Projects & Capstone Demos
  - **Rest Area Café** — Espresso, Beanbag Chill & Power Naps to recover Energy & Focus
  - Central fountain plaza, welcome arch, perimeter loop road, campus shuttle bus, trees, benches, flower planters, pennant flags, vending machine, clouds, and **dynamic Morning → Golden Hour → Twilight lighting** where streetlamps and windows turn on as deadlines close in!
- **4 Selectable Student Characters** (live 3D rotating preview!)
  - **Aria** (*The Coder*) — `+25% Coding & Lab Speed`
  - **Leo** (*The Strategist*) — `+25% Exam & Assignment Mastery`
  - **Maya** (*The Energizer*) — `+18% Sprint & +35% Rest Recovery`
  - **Zain** (*The Organizer*) — `+25% Project Bonus & High Distraction Resistance`
- **Full Gameplay Loop**
  - Countdown clock (5:00 Full Day or 3:00 Hackathon Demo Blitz mode)
  - Energy & Focus meters with fatigue speed penalty and warning vignette
  - Task Dashboard (`Tab`), 3D floor waypointer arrow, glowing roof beacons, and live **Campus Radar Mini-Map**
  - Interactive Task Action mini-game with burst clicks + bonus quick-check question (`+75 pts`)
  - Roaming chatty NPC friends, drifting social-media ping traps, and respawning coffee/snack pickups
  - Combo multiplier, priority deadlines (`CRITICAL`, `HIGH`, `MEDIUM`), rewards & missed-deadline penalties
  - **Three Endings:** `SURVIVOR`, `BARELY SURVIVED`, and `DEADLINE DISASTER`
- **Gemini AI Integration (Zero Frontend Key Exposure)**
  - Uses a Vite server-side middleware endpoint (`POST /api/challenge`) reading `GEMINI_API_KEY` from server environment variables.
  - The API key is **never** prefixed with `VITE_` and **never** bundled into frontend JavaScript.
  - Automatically falls back to a curated **12-card offline challenge deck** whenever the key is missing or the API is unreachable.
- **Persistence & Polish**
  - Top scores, best run, games played, tasks cleared, selected hero, and mute preference saved in `LocalStorage`.
  - Procedural Web Audio API sound effects (no external MP3 files required).
  - Smooth purple/navy glassmorphic gaming UI with responsive layout.

---

## 🎮 Controls

| Key / Input | Action |
|---|---|
| `W` `A` `S` `D` / Arrow Keys | Move around campus |
| `Shift` | Sprint (uses extra Energy) |
| `E` | Interact with nearby building or Rest Area Café |
| `Tab` | Toggle Task Dashboard |
| `Mouse Drag` / `Q` `R` | Orbit third-person camera |
| `Mouse Wheel` | Zoom camera in/out |
| `Esc` | Close modal or Pause game |

---

## 📁 Folder Structure

```text
d:\GAME_HACKATHON/
├── index.html                 # Entry HTML & font imports
├── package.json               # Vite + Three.js dependencies
├── vite.config.js             # Vite config + server-side Gemini middleware
├── .env.example               # Template for optional server-side GEMINI_API_KEY
├── README.md                  # Setup & hackathon demo guide
└── src/
    ├── main.js                # Game bootstrap, state wiring & loop handlers
    ├── styles/
    │   └── main.css           # Purple/navy gaming UI theme, HUD & animations
    ├── core/
    │   ├── constants.js       # Characters, buildings, tasks, endings, tuning
    │   ├── state.js           # Game state factory, clocks & ending evaluation
    │   ├── storage.js         # LocalStorage leaderboard, settings & progress
    │   └── audio.js           # Procedural Web Audio API sound effects
    ├── game/
    │   ├── campus.js          # 3D campus builder, colliders & day/night beacons
    │   ├── character.js       # Articulated 3D student avatar & floor waypointer
    │   ├── distractions.js    # Roaming NPC friends, social pings & pickups
    │   ├── particles.js       # 3D confetti/sparkle burst system
    │   └── engine.js          # Three.js renderer, camera, movement & collisions
    ├── ai/
    │   ├── apiMiddleware.js   # Server-side Gemini REST proxy (/api/challenge)
    │   └── challenges.js      # Offline challenge deck & client API helper
    └── ui/
        ├── hud.js             # Live HUD, radar mini-map, prompt & toasts
        └── screens.js         # Menu, instructions, leaderboard, select, modals & ending
```

---

## 🚀 Installation & Running Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Optional: Enable Live Gemini AI Challenges
Copy `.env.example` to `.env` and add your Gemini API key (server-side only):
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash
```
> **Note:** If you skip this step, the game automatically displays `OFFLINE CHALLENGE DECK` and runs smoothly with 12 built-in student-life dilemmas!

### 3. Start the Development Server
```bash
npm run dev
```
Open the URL shown in your terminal (typically `http://localhost:5173`).

### 4. Production Build & Preview
```bash
npm run build
npm run preview
```

---

## 🎤 Hackathon Demo Tips
1. Select **Hackathon Demo (3:00)** on the Main Menu for a fast, high-energy stage run.
2. Click the **🤖 Event** button in the top-right HUD at any time to showcase an AI-generated challenge popup live for judges!
3. Highlight the **campus sunset transition**, **3D waypointer arrow**, **mini-map**, and **LocalStorage leaderboard persistence**.
