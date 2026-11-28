# NammaRoute — 3-Minute YouTube Demo Script

**Target Duration:** 2:50 – 3:00 minutes  
**Recording Setup:** Chrome browser open at `http://localhost:3000` (mobile viewport or clean desktop view), microphone enabled, speaker audio audible.

---

### [0:00 – 0:25] Hook & Problem Statement
- **Visual:** Show NammaRoute Welcome Screen (`"வணக்கம்! எங்கே போகணும்? சொல்லுங்க, வழி காட்டுறேன்."`).
- **Narration:**  
  "Every morning across rural and semi-urban India, millions of college students, daily-wage workers, and elderly citizens depend on state buses. Most transit apps assume you can read English maps, type exact stop names, and afford mobile data for heavy UIs. In reality, people think and speak in Tamil, Tanglish, Hindi, or Telugu. That's why we built **NammaRoute** — a voice-first public transport assistant."

---

### [0:25 – 0:55] Step 1 & 2 — Natural Code-Switched Voice Input
- **Visual:** Select **Tanglish** in the top language bar. Tap the large Navy Microphone button. Speak clearly:  
  > *"Sathyamangalam la irundhu BIT ku 9 AM kulla poganum."*
- **Visual:** Point out the live listening wave, the recognised transcript box (highlight that it is editable if background noise causes a typo), and how NammaRoute extracts Origin, Destination, and Arrival Time.
- **Narration:**  
  "Notice how I mixed Tamil grammar and English acronyms—'Sathyamangalam la irundhu BIT ku 9 AM kulla poganum.' NammaRoute normalizes regional pronunciations like 'Sathy' or 'BIT' and immediately verifies the journey before showing any routes."

---

### [0:55 – 1:35] Step 3 & 4 — Confirmation & Structured Demo Route
- **Visual:** Show the Confirmation Card (`From: Sathyamangalam`, `To: Bannari Amman Institute of Technology`, `Arrival: Before 9:00 AM`, `"Is this journey correct?"`). Tap **Confirm**.
- **Visual:** Scroll gently through the **DEMO DATA** route card: Starting bus stop (`Platform 2`), Boarding instructions (`14A / 14B`), Transfer points (`Direct bus`), Estimated duration (`20–28 mins`), and Walking instructions (`300 m into BIT Gate`).
- **Narration:**  
  "We explicitly show a confirmation card so riders never board the wrong bus. Once confirmed, NammaRoute displays clear, jargon-free boarding, transfer, and walking instructions—transparently labeled as Demo Data without inventing fake live GPS timings."

---

### [1:35 – 2:15] Step 5 & 6 — Spoken Directions & Follow-Up Conversation
- **Visual:** Show the Voice Guidance bar actively speaking Step 1, Step 2. Click **Pause**, **Next step**, and **Repeat**.  
  Then tap the Follow-up microphone (or quick chip) and ask:  
  1. *"Bus miss aana enna panradhu?"*  
  2. *"Tamil la sollunga."*
- **Visual:** Show the UI switch to Tamil and speak the route instructions in Tamil!
- **Narration:**  
  "Elderly or visually impaired passengers don't even need to read the screen—they can listen step by step, pause, or repeat. And in follow-up chat, if someone asks 'Bus miss aana enna panradhu?' or 'Tamil la sollunga,' NammaRoute preserves the active route context, switches to Tamil, and answers strictly from the route data."

---

### [2:15 – 2:45] Safety & Graceful Fallbacks
- **Visual:** Click **New Journey**, tap the Tamil ambiguous sample:  
  > *"நான் சத்தியமங்கலத்திலிருந்து கல்லூரிக்கு போகணும்."*  
  Show the **Clarification Card** asking whether they mean *Bannari Amman Institute of Technology* or *Gobi Arts & Science College*. Also show the clean text-input fallback when mic access is unavailable.
- **Narration:**  
  "When a user says just 'college' or 'hospital,' NammaRoute never guesses—it asks a polite clarification question. And if microphone permissions are denied or a browser lacks Tamil STT, it falls back cleanly to text input."

---

### [2:45 – 3:00] Closing
- **Visual:** Return to Home Screen / Architecture slide.
- **Narration:**  
  "NammaRoute runs in a single Docker container on port 3000 with zero required API keys—built to make India's public transport truly accessible by voice. Thank you!"
