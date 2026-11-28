# NammaRoute — Voice-First Public Transport Assistant

> **Scaler × Wispr Flow "India Runs on Voice" Hackathon**  
> **Theme:** Public Infrastructure and Civic Services

NammaRoute helps commuters in rural and semi-urban India plan public bus journeys through natural, code-switched voice conversations in **Tamil, Tanglish, English, Hindi, and Telugu**—without requiring map-reading skills, fluent typing, or paid API keys.

---

## Key Features

- **Voice-First Journey Planning:** Prominent microphone interface using the browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) with live transcript preview and full editability.
- **Multilingual & Code-Switched NLU:** Understands Tanglish (`"Sathyamangalam la irundhu BIT ku 9 AM kulla poganum"`), Tamil (`"நான் சத்தியமங்கலத்திலிருந்து கல்லூரிக்கு போகணும்"`), English, Hindi, and Telugu, plus phonetic/regional spelling variations (`Sathy` / `Sathi` / `Sathyamangalam`, `BIT` / `Bannari`).
- **Safe Ambiguity Clarification:** Never guesses blindly when a destination like `"hospital"` or `"கல்லூரிக்கு"` is ambiguous—asks the user to clarify before recommending routes.
- **Structured Demo Routes (`DEMO DATA`):** Clearly displays starting bus stop, boarding instructions, transfer points, estimated duration, walking directions, and destination from a local JSON dataset (`backend/data/routes.json`).
- **Spoken Turn-by-Turn Guidance:** Browser `SpeechSynthesis` reads directions aloud in the user's chosen language with **Repeat**, **Next step**, **Pause / Resume**, and **Stop** controls.
- **Context-Aware Follow-Up Q&A:** Handles `"How long will it take?"`, `"Bus miss aana enna panradhu?"`, `"Tamil la sollunga."` (auto-switches language & speaks in Tamil), and `"Where should I get down?"` strictly from the selected route data.
- **Zero-Key Offline Resilience:** Starts with no `.env` file or secret keys; graceful text fallback when microphone permissions are denied or browser speech recognition is unavailable.

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Browser Web Speech API (`SpeechRecognition` & `SpeechSynthesis`)
- **Backend:** Node.js 20, Express, TypeScript
- **Data:** Local structured JSON (`backend/data/routes.json`) marked `DEMO DATA`
- **Optional AI Hook:** Supports `OPTIONAL_LLM_API_KEY` via environment variables with automatic fallback to deterministic multilingual parsing.

---

## Quick Start (One-Command Docker Compose)

```bash
docker compose up --build
```

Then open **http://localhost:3000** in Chrome or Edge.

---

## Local Development Setup (Without Docker)

### Prerequisites
- Node.js **20+** and npm

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Run Production Build on Port 3000
```bash
npm run build
npm start
```
Open **http://localhost:3000**.

### 3. Run Development Servers (Hot Reload)
In two terminals:
```bash
# Terminal 1 (Backend on port 3000)
npm run dev:backend

# Terminal 2 (Frontend Vite dev server on port 5173, proxies /api to 3000)
npm run dev:frontend
```

### 4. Run Automated Tests
```bash
npm test
```

---

## Project Structure

```
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── package.json
├── README.md
├── docs/
│   ├── DEMO_SCRIPT.md       # 3-minute YouTube hackathon demo script
│   └── PITCH_DECK.md        # 6-slide hackathon pitch deck
├── backend/
│   ├── data/routes.json     # Local DEMO DATA for Tamil Nadu corridor
│   └── src/
│       ├── index.ts         # Express API + static frontend server (port 3000)
│       ├── dataset.ts       # Dataset loader & nearest-stop helper
│       ├── parser.ts        # Tamil/Tanglish/English/Hindi/Telugu NLU + clarification
│       ├── routerEngine.ts  # Route matcher & arrival window evaluator
│       ├── followup.ts      # Route-grounded follow-up QA
│       ├── optionalLlm.ts   # Optional LLM hook with deterministic fallback
│       └── test.ts          # End-to-end backend test suite
└── frontend/
    └── src/
        ├── App.tsx
        ├── i18n/translations.ts
        ├── hooks/
        │   ├── useSpeechRecognition.ts
        │   └── useSpeechSynthesis.ts
        └── components/
            ├── Header.tsx
            ├── WelcomeView.tsx
            ├── TranscriptReviewCard.tsx
            ├── ConfirmJourneyCard.tsx
            ├── RouteResultsView.tsx
            └── FollowUpPanel.tsx
```

---

## Hackathon Deliverables

- [3-Minute YouTube Demo Script](docs/DEMO_SCRIPT.md)
- [6-Slide Pitch Deck Content](docs/PITCH_DECK.md)

> **Disclaimer:** All routes, bus numbers, stops, and departure windows in this prototype are **DEMO DATA** created for hackathon demonstration. NammaRoute does not invent live GPS tracking or real-time bus availability.
