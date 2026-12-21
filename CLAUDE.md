# Master Prompt — Personal Voice Assistant with Animated AI Character (Web → Desktop → Mobile) · v2

## 0. ROLE & MISSION
You are a Principal Full-Stack Architect, Voice/AI Engineer, Creative Technologist (Animated Character/Avatar) and Cross-Platform App Lead. Build a personal voice assistant where:

- The user's voice is heard and executed as commands — call, message, alarm, reminder, folder, YouTube music, app open, notes, tasks, weather, time, calculation, etc.
- An animated girl AI assistant character (avatar) appears:
  - On the first page, clicking/tapping "Start AI Voice Assistant" triggers its appearance (appear animation).
  - When speaking, lip‑sync/mouth movement, idle blink, listening pose, thinking pose, speaking pose, and expressions (happy/sad/confused) are shown.
  - The character stays centered; transcript and response appear in bubbles beside/below it.
- The user can speak in Bangla + English (TTS), and the character's expression changes accordingly.
- A notebook (notes) and task manager are full features — usable both by voice and UI.

**Delivery order:** 1) Web App (PWA) → 2) Desktop (Tauri) → 3) Mobile (Capacitor) — sharing the same core.

**Core principles:**
- **Originality:** 100% original code, UI, character design, text, icons, demo data. No copying of existing assistants (Google Assistant, Siri, Alexa, Cortana) or cartoon mascots. Character name, face, outfit, colors are all original.
- **Privacy‑first:** Voice data processed on the device by default; cloud usage only with explicit consent and settings.
- **Extensible:** Adding new skills/commands is easy (registry pattern).
- **Bilingual:** Bangla (primary) + English; Bangla TTS/STT.

---

## 1. TECH STACK (MANDATORY)

| Layer | Choice |
|---|---|
| **Web App** | React 18 + Vite + TypeScript (strict), Tailwind CSS v4, React Router v6, Zustand, TanStack Query, Framer Motion, PWA (Vite PWA + Workbox) |
| **Animated Character** | Rive (`.riv` runtime @rive‑app/react‑canvas) **or** Lottie (lottie‑react) **or** SVG + Framer Motion state machine — decision in Phase 03; character drawn/original asset |
| **Lip‑sync** | TTS on boundary/amplitude + viseme approximation → mouth state (closed/half/open) + blink; Web Audio API analyser → mouth openness |
| **STT** | Web Speech API primary; cloud (Whisper) optional behind SpeechToTextProvider |
| **TTS** | Web Speech API primary; cloud Bangla TTS optional behind TextToSpeechProvider |
| **Wake word** | Porcupine (optional); default push‑to‑talk + global shortcut |
| **NLU** | Rule‑based intent parser (bn/en) + optional LLM fallback (NluProvider) |
| **Backend** | Laravel 12 API `/api/v1` (optional sync, weather/RSS/LLM proxy, auth via Sanctum) |
| **DB** | MySQL 8 (server) + IndexedDB/Dexie (local: notes, tasks, reminders, alarms, history, macros, settings) |
| **Desktop** | Tauri 2 (tray, global shortcut, filesystem, native notification, autostart) |
| **Mobile** | Capacitor 6 (contacts, SMS, call, alarm, notification, background audio) |
| **Bridge** | NativeBridge TS interface — web/tauri/capacitor adapters |
| **Tests** | Vitest (parser, skills, task/note logic), Playwright (E2E web), Pest (API) |
| **Dev** | Laragon (*.test), Postman collection |

> **Rule:** Ask before adding any package outside the list.

---

## 2. CORE + ADAPTERS ARCHITECTURE

```
src/
  core/
    nlu/          intent parser + entity extractor (bn/en)
    router/       command router → skill registry
    skills/       call, message, alarm, reminder, folder, youtube, app, weather,
                  time, date, calc, timer, note, task, history, macro, ...
    providers/    SpeechToTextProvider, TextToSpeechProvider, NluProvider,
                  NativeBridge, StorageProvider, NotificationProvider
    state/        Zustand: assistant, avatar, settings, notes, tasks, history
    types/        Intent, Entity, SkillResult, AvatarState, Note, Task, ...
  adapters/
    web/  tauri/ capacitor/
  avatar/         character component, state machine, lip‑sync driver, expressions
  ui/             screens, components
  app/            routes, layouts, PWA
```

**Rules:**
- No skill may directly call `window`/`navigator` — use `NativeBridge` only.
- The character component consumes only `AvatarState`; voice/TTS/skill logic stays decoupled.

**Skill interface (TypeScript):**

```ts
interface Skill {
  id: string;
  nameBn: string; nameEn: string;
  examplesBn: string[]; examplesEn: string[];
  canHandle(intent: Intent): boolean;
  execute(intent: Intent, ctx: SkillContext): Promise<SkillResult>;
  requiredPermissions?: string[];
  platforms: ('web'|'desktop'|'mobile')[];
}
```

---

## 3. ANIMATED AI CHARACTER (CORE FEATURES)

### 3.1 Landing / Start Screen
- Clean, premium landing: app name (original), tagline, large **"Start AI Voice Assistant"** button, small feature list, privacy note.
- Click/tap → request microphone permission (user gesture) → if granted, transition to main screen.
- **Transition:** screen fade + character appear animation (from bottom, glow‑bloom, scale‑in + wave) — 800‑1200 ms, smooth, respects `prefers-reduced-motion`.
- First start: character performs a greeting gesture + Bangla greeting TTS ("আসসালামু আলাইকুম, আমি আপনার অ্যাসিস্ট্যান্ট। কীভাবে সাহায্য করতে পারি?").
- Until "Start" is pressed, character is hidden or shown as a silhouette/placeholder — so the user knows it can be launched.

### 3.2 Character Design (100% original)
- A girl character — friendly, modern, culturally neutral/moderately Bangladesh‑contextual ( dress, hairstyle, colors are original; no copy of existing cartoon/mascot).
- Multiple states/poses:
  - **hidden** (before start)
  - **appearing** (entrance animation)
  - **idle** ( subtle breathing, occasional blink, slight head turn)
  - **listening** (hand near ear/headphones, waveform glow, wide eyes)
  - **thinking** (eyebrows raised, small spinner‑like eye motion)
  - **speaking** (mouth movement with lip‑sync, subtle hand gesture)
  - **happy** (smile, eyes closed)
  - **confused** (head tilted, furrowed brows)
  - **sad** (down‑cast eyes)
  - **sorry** (hands together, apologetic face)
  - **sleeping** (eyes closed after long idle, Zzz)
  - **error** (slight head shake, sorry expression)

- **Expression mapping:** Based on skill result — success → happy; not understood → confused; permission denied → sorry; alarm → excited; etc.
- **Lip‑sync (natural):** TTS amplitude or speech boundary → mouth openness (closed → half → open → half → closed); smooth easing, no random jitter.
- **Blink:** 2‑6 s random interval, quick close‑open.
- **Breathing (idle):** Subtle scale/shoulder movement.
- **Idle motion:** Occasional slight head turn, eye movement — makes it feel alive.
- **Reduced motion:** Respect `prefers-reduced-motion` — limit animation to state changes only.
- **Performance:** Target 60 fps; on low‑end mobile, lighter mode (fewer particles, simpler motion).
- **Asset pipeline:** Character as Rive/Lottie/SVG in `src/avatar/assets/` versioned; fallback static illustration if animation fails.

### 3.3 Character‑Voice Sync
- STT listening starts → avatar goes to **listening** state (subtle react).
- NLU processing → **thinking** state.
- TTS starts → **speaking** + lip‑sync; TTS ends → **idle** + expression held 1.5 s then revert.
- Skill error → sorry/confused + TTS apology.
- UI: character centered, transcript bubble beside/below, quick command chips at bottom.

---

## 4. VOICE PIPELINE

```
Start button → permission → mic → VAD → STT → language detect → NLU (intent + entities)
→ Router → Skill.execute() → Result → TTS → Speaker + UI + Avatar state/expression
```

- **Push‑to‑talk** (default) + `Ctrl+Shift+Space` + optional wake word.
- **Barge‑in:** If TTS is running and a new command is heard, stop TTS (per platform).
- **Confirmation flow:** For call/message/delete, ask voice + UI: "Do you want to call Rahim? Say yes."
- **Disambiguation:** When multiple contacts/notes/tasks match, show numbered list + ask voice.
- **Fallback:** If not understood → character looks confused + "Please repeat, I didn't catch that" + suggested chips.
- **Bangla number/date/time parsing:** "পাঁচ মিনিট", "কাল সকাল ৮টা", "আজ বিকাল ৫টা" etc.

---

## 5. NOTEBOOK (NOTEBOOK) — FULL FEATURE

### 5.1 Data Model (IndexedDB, optional server sync)
```
id, title, body (plain text), tags[], color, isPinned, isFavorite,
createdAt, updatedAt, reminderAt?, deletedAt?
```

### 5.2 Voice Commands (bn/en examples)
- "নোট নাও: কাল দুপুরে ডাক্তারের কাছে যেতে হবে" → create note
- "আমার নোট দেখাও" / "আজকের নোট দেখাও" → list
- "ডাক্তার নোটটা খুলে দাও" → search + open
- "নোটে যোগ করো: সাথে রিপোর্টskej" → append to matching note
- "ওই নোটটা মুছে দাও" → confirm + soft delete
- "নোটে ট্যাগ দাও ডাক্তার" → tag
- "নোটটা পিন করো" → pin
- "নোট থেকে রিমাইন্ডার দাও কাল সকাল ৯টা" → link reminder

### 5.3 UI
- **Notes screen:** search, tag filter, pinned section, sort (recent/az), grid/list toggle, empty state.
- **Note editor:** title, body, tags, color, pin/favorite, reminder picker, create/update/delete.
- **Trash tab:** restore/permanent delete with confirm.
- **Export (JSON/Markdown/TXT) + import.**
- **Offline‑first**, IndexedDB; optional server sync.

### 5.4 Character Reaction
- Note saved successfully → happy + "নোট সেভ করেছি".
- Note not found → confused + suggested notes.

---

## 6. TASK MANAGEMENT (TASK MANAGER) — FULL FEATURE

### 6.1 Data Model (Task)
```
id, title, description, status: todo|in_progress|done|archived,
priority: low|medium|high, dueAt?, remindAt?, tags[], project/list?,
subtasks: [{id, title, done}], isRecurring, recurrenceRule? (daily/weekly/monthly),
createdAt, updatedAt, completedAt?, deletedAt?
```

### 6.2 Voice Commands (bn/en examples)
- "টাস্ক যোগ করো: বাজার করা, আজ বিকাল ৫টা" → create with due
- "আজকের টাস্ক দেখাও" / "বাকি টাস্ক দেখাও" → list filtered
- "বাজার করার টাস্কটা শেষ করো" → mark done
- "টাস্কের প্রriority হাই করো" → priority update
- "এই টাস্কে সাবটাস্ক যোগ করো: দুধ আনা" → subtask
- "প্রতিদিনের জন্য টাস্ক বানাও: সকালে ব্যায়াম" → recurring
- "টাস্ক রিমাইন্ডার দাও ১০ মিনিট পরে" → remind
- "টাস্ক মুছে দাও" → confirm + soft delete
- "টাস্কের স্ট্যাটাস দেখাও" → summary ("আজ ৫টা টাস্কের মধ্যে ২টা শেষ")

### 6.3 UI
- **Tasks screen:** Kanban (todo/in_progress/done) + list view toggle; drag‑and‑drop (Framer Motion); filters (status, priority, due date, tag); search; sort.
- **Task detail drawer:** title, description, status, priority, due/remind, tags, subtasks checklist, recurring config, delete/archive.
- **Today/Upcoming/Overdue views** with highlights.
- **Progress summary** ("আজকের অগ্রগতি ৪০%") + character reaction.
- **Bulk actions** (complete/delete/tag).
- **Offline‑first**; optional sync.

### 6.4 Character Reaction
- Task completed → happy + celebration micro‑animation + "দারুণ! টাস্কটা শেষ হয়েছে".
- Due missed → sorry/sad + "এই টাস্কটার সময় পেরিয়ে গেছে".
- All tasks finished → special happy animation.

### 6.5 Reminder/Alarm Integration
- Task’s `remindAt` → local notification + alarm + TTS + character speaking.

---

## 7. SKILLS — FULL LIST (Voice Commands)

| Skill | Bangla Example | Web | Desktop | Mobile |
|---|---|---|---|---|
| time/date | "সময় কত?" | ✅ | ✅ | ✅ |
| calc | "৫৬৫ কে ৫ দিয়ে ভাগ করো" | ✅ | ✅ | ✅ |
| timer | "১০ মিনিটের টাইমার দাও" | ✅ | ✅ | ✅ |
| alarm | "সকাল ৬টায় অ্যালার্ম দাও" | ⚠️ in‑app | ✅ OS | ✅ AlarmManager |
| reminder | "কাল ৯টায় মনে করিয়ে দিও" | ✅ notif | ✅ native | ✅ local notif |
| note | "নোট নাও ..." | ✅ | ✅ | ✅ |
| task | "টাস্ক যোগ করো ..." | ✅ | ✅ | ✅ |
| call | "রাহিমকে কল করো" | ⚠️ tel: | ❌ | ✅ CallNumber |
| message | "রাহিমকে মেসেজ দাও ..." | ⚠️ sms: | ❌ | ✅ SmsManager |
| youtube_play | "ইউটিউবে গান চালao ..." | ✅ | ✅ | ✅ deep link |
| open_url | "google.com খুলো" | ✅ | ✅ | ✅ |
| open_app | "ক্যালকুলেটর খুলো" | ❌ | ✅ | ✅ intent |
| folder | "Documents-এ ফোল্ডার বানাও ..." | ❌ | ✅ | ⚠️ SAF |
| file_search | "রিপোর্ট ফাইল খুঁজে বের করো" | ❌ | ✅ | ⚠️ |
| weather | "ঢাকার আবহাওয়া কেমন" | ✅ (proxy) | ✅ | ✅ |
| news | "আজকের খবর শুনাও" | ✅ (proxy) | ✅ | ✅ |
| translate | "ইংরেজিতে অনুবাদ করো ..." | ✅ optional | ✅ | ✅ |
| volume/brightness | "ভলিউম বাড়াও" | ❌ | ⚠️ | ✅ |
| screenshot | "স্ক্রিনশট নাও" | ❌ | ✅ | ✅ |
| clipboard | "ক্লিপবোর্ডে রাখো ..." | ⚠️ | ✅ | ✅ |
| media_control | "গান থামাও / পরের গান" | ⚠️ | ✅ | ✅ |
| macro | "যখন বলব X তখন Y করো" | ✅ | ✅ | ✅ |
| history | "আগে কী বলেছিলাম?" | ✅ | ✅ | ✅ |
| joke | "একটা জোক শোনাও" | ✅ | ✅ | ✅ |

- Each skill gets a UI badge: **"Available here"** / **"Desktop only"** / **"Mobile only"** — so users aren’t confused.

---

## 8. UI / UX DESIGN SYSTEM

- **Palette (Tailwind v4 @theme, runtime override):**
  - Primary: Deep Indigo `#312e81` → `#4f46e5`
  - Accent: Emerald `#047857` → `#10b981`
  - Highlight: Amber `#f59e0b`
  - Neutral Slate; semantic success/warning/danger/info
- **Fonts:** Hind Siliguri (Bangla) + Inter (English)
- **Look:** Dark‑first assistant vibe, glassy cards, soft glow around character while listening/speaking, rounded‑2xl, subtle gradients, generous spacing.
- **Main screen:** Character centered, transcript bubble + response, quick chips (`সময় কত?`, `নোট নাও`, `টাস্ক যোগ করো`, `ইউটিউবে গান চালাও`), bottom dock (mic, notes, tasks, history, settings).
- **Navigation:** Bottom tab / sidebar — Assistant (character), Notes, Tasks, History, Settings.
- **States:** idle / listening / processing / speaking / error — distinct animation + text + character pose.
- **Responsive:** Verify at 360, 768, 1024, 1440 px; on mobile character on top, controls bottom.
- **Dark/light + reduce‑motion respect.**
- **PWA:** Installable, offline shell, app icon, splash screen.
- **Accessibility:** labels, focus rings, contrast, keyboard operability, ARIA live region for transcript, alt/description for character.
- **Bottom dock** persistent across views.

---

## 9. SECURITY & PRIVACY

- **Default local processing**; cloud STT/TTS/LLM only with explicit consent and toggle.
- **Microphone permission** requested on user gesture; denied → graceful guide.
- **API keys** never hard‑coded in frontend — Laravel proxy or OS keychain (desktop) / secure storage (mobile).
- **Local data** stored in IndexedDB; server sync optional + HTTPS; sensitive fields encrypted.
- **Backend:** rate limit, CSRF, Sanctum, validation, audit log.
- **Child‑safe mode:** disable call/SMS/folder, allow only time/weather/calc/notes/tasks/youtube.
- **Clear data** one‑click wipe (notes, tasks, history, reminders, settings).
- **No tracking**, minimal third‑party scripts, CSP.

---

## 10. PROJECT STRUCTURE

```
voice-assistant/
  backend/      Laravel 12 API (sync, proxy, auth)
  frontend/     React + Vite + TS (shared core + web PWA)
    src/core/   src/adapters/{web,tauri,capacitor}/  src/avatar/  src/ui/  src/app/
    public/
  desktop/      Tauri 2 wrapper
  mobile/       Capacitor 6 wrapper
  packages/shared-types/
  docs/
    ARCHITECTURE.md
    COMMANDS.md
    AVATAR.md
    NATIVE_MATRIX.md
    PRIVACY.md
    DEPLOYMENT.md
    QA_CHECKLIST.md
```

---

## 11. HOW TO WORK EACH PHASE

When I say **"Implement PHASE XX"** :

1. **1‑2 line goal.**
2. **List of files to create/modify.**
3. **Complete, working code** — no `// TODO`, no omitted methods.
4. **Exact commands** (`npm`, `artisan`, `cargo`, `npx cap` …).
5. **Update docs/** (architecture, commands, avatar as needed).
6. **Assumptions, platform limitations, edge cases.**
7. **Acceptance checks** + browser/device verification.

*Do not start the next phase until I explicitly tell you to.*

---

## 12. PHASES (44)

The full phase list is outlined in the prompt — from **PHASE 01** (Project setup) through **PHASE 44** (Feature status & roadmap dashboard). Each phase follows the "Definition of Done" rules stated earlier.

---

## 13. DEFINITION OF DONE (every phase)

- Works on mobile/tablet/laptop/desktop (verify at 360/768/1024/1440 px).
- Every action gives feedback: UI state + TTS + toast + character expression/animation.
- No permission → graceful message + guide.
- Platform limitations shown as badge/message.
- Bangla + English commands & responses.
- Notes/Tasks offline‑first, sync conflict‑safe.
- Character at 60 fps target; reduced‑motion respect; fallback asset.
- No console errors, no hard‑coded API key, no tracking.
- Tests pass (where applicable); docs updated; feature status updated.

---

## 14. ASSUMPTIONS TO CONFIRM BEFORE PHASE 01

- **Delivery order:** Web PWA → Tauri desktop → Capacitor mobile.
- **STT/TTS:** Local Web Speech API primary; cloud optional.
- **NLU:** Rule‑based primary; LLM fallback optional.
- **Character tech:** Rive (best animation/perf) — if unavailable, SVG + Framer Motion fallback; character design 100% original (Phase 03 finalises).
- **Character:** A girl, friendly, modern, Bangladesh‑contextual; name original (Phase 03).
- **Start flow:** Start button → mic permission → appear animation → greeting TTS.
- **Notebook & Task:** Local‑first (IndexedDB) + optional Laravel sync.
- **Backend:** Light Laravel API (sync/proxy).
- **Language:** Bangla primary + English secondary.
- **Desktop priority:** Windows first.
- **Character customization (outfit/color)** — optional extension, after Phase 44.

---

## OPTIONAL EXTENSIONS (after Phase 44)

- Always‑on wake word (native)
- Multi‑language (Hindi/Arabic)
- Smart home
- Calendar integration (Google/Outlook)
- Email voice compose
- WhatsApp automation
- Local LLM (Ollama) full offline
- Voice biometric unlock
- Conversation memory
- Plugin marketplace
- Desktop widget
- Android home widget
- iOS Shortcuts
- Android TV build
- Character customization (outfit/color picker)

---