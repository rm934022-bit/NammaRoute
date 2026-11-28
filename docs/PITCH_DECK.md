# NammaRoute — 6-Slide Hackathon Pitch Deck

---

## Slide 1: Problem & Solution
**Headline:** Public Transport Runs Locally; Transit Apps Don't.

- **The Problem:**
  - Over 70% of rural and semi-urban commuters rely on state town and mofussil buses (TNSTC, APSRTC, MSRTC), yet existing map apps are map-first, English-first, and typing-heavy.
  - Passengers struggle with regional stop names, multi-bus transfers, and platform numbers—especially first-time students, elderly patients, and women travelling to unfamiliar towns.
- **The Solution — NammaRoute:**
  - A **voice-first, multilingual public transport assistant** supporting Tamil, Tanglish, English, Hindi, and Telugu.
  - Speaks back clear, step-by-step boarding, transfer, and walking instructions grounded in verified stop data—never inventing fake live bus timings.

---

## Slide 2: Target Users & Potential Scale
**Headline:** Designed for Bharat's Everyday Commuters

- **Primary User Personas:**
  1. **Rural College Students:** Daily commutes from taluk towns (e.g., Sathyamangalam, Gobichettipalayam) to campus gates.
  2. **Daily-Wage Workers:** Time-sensitive morning trips without needing map literacy.
  3. **Elderly Patients:** Stress-free spoken guidance to district government hospitals.
  4. **Women Travellers:** Clear alighting and transfer checkpoints before reaching unfamiliar hubs.
- **Potential Scale:**
  - India's State Transport Undertakings carry **~70 million+ passengers daily**.
  - Starting with one district corridor (Sathyamangalam–Gobi–Erode), the JSON route schema scales horizontally to any district bus network or state GTFS feed.

---

## Slide 3: Technology & External Dependencies
**Headline:** Simple, Modular, Zero-Key Architecture

- **Frontend:** React, TypeScript, Vite, Tailwind CSS + Browser **Web Speech API** (`SpeechRecognition` for STT, `SpeechSynthesis` for TTS).
- **Backend:** Node.js + Express + TypeScript serving both REST APIs (`/api/parse`, `/api/routes`, `/api/followup`) and the compiled UI on port `3000`.
- **NLU & Grounding:**
  - Deterministic phonetic & code-switched parser (handles Tamil inflections, Tanglish suffixes like `la irundhu` / `kulla`, fuzzy stop matching, and ambiguity detection).
  - Strictly grounded in local structured `routes.json` (**no hallucinations**).
- **External Dependencies:** **Zero mandatory paid APIs or keys.** Optional LLM enhancement via `OPTIONAL_LLM_API_KEY` env var when deployed with cloud budgets.

---

## Slide 4: Cost & Service-Failure Fallback Strategy
**Headline:** Built to Survive Low Connectivity, Noisy Mic, and Zero Budget

- **Infrastructure Cost:**
  - Runs on a single lightweight Node.js container (`<150 MB` RAM) with browser-native speech APIs—**₹0 per query** in baseline mode.
- **Graceful Service-Failure Fallbacks:**
  1. **No Mic / Permission Denied / Browser Unsupported:** Automatically highlights accessible text input and quick stop chips; never fakes recognition.
  2. **Noisy Audio / Low Confidence:** Flags low-confidence transcripts for 1-tap editing before route lookup.
  3. **Ambiguous Destination (`"hospital"`, `"college"`):** Triggers structured clarification instead of wrong route generation.
  4. **Missing Native OS TTS Voice:** Falls back cleanly to `en-IN` / visual step highlighting.
  5. **Optional LLM Timeout/Failure:** Instantly falls back to deterministic local parser.

---

## Slide 5: Launch Plan & First Users
**Headline:** Hyperlocal Rollout Starting at College & Hospital Corridors

- **Phase 1 — Campus & Town Pilot (Weeks 1–4):**
  - Partner with 2–3 regional colleges (e.g., BIT Sathyamangalam, Gobi Arts College) and town bus stand helpdesks.
  - Place QR codes at Sathyamangalam & Gobichettipalayam bus stand platforms linking directly to NammaRoute web app (no app store install required).
- **Phase 2 — Civic & Hospital Expansion (Months 2–3):**
  - Onboard district hospital OPD counters and women's self-help groups to gather missing local stop aliases and audio edge cases.
- **Phase 3 — State Transit Open Data (Months 4–6):**
  - Integrate official TNSTC / state static GTFS schedules while keeping deterministic safety checks.

---

## Slide 6: Risks & Future Roadmap
**Headline:** Honest Guardrails Today, Smarter Civic Transit Tomorrow

- **Key Risks & Mitigations:**
  - *Schedule Drift:* Demo/static timetables can change -> Mitigated by explicit `DEMO DATA` labeling, platform/conductor confirmation prompts, and future GTFS sync.
  - *Dialect & Accent Diversity:* Rural Tamil/Telugu accents vary -> Mitigated by editable transcripts, phonetic dictionaries, and community-contributed alias tables.
  - *Browser STT Availability:* Older devices may lack Web Speech STT -> Mitigated by text fallback + future optional on-device/Whisper server toggle.
- **Future Roadmap:**
  - Offline-first PWA with cached district routes (`IndexedDB`).
  - Official TNSTC / state bus timetable & GTFS-RT integration.
  - Audio landmark cues (`"Get down right after the petrol bunk"`).
  - WhatsApp / IVR toll-free voice helpline for feature-phone users.
