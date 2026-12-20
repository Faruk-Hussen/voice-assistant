MASTER PROMPT — Personal Voice Assistant with Animated AI Character (Web → Desktop → Mobile) · v2
সংরক্ষণ করুন CLAUDE.md হিসেবে প্রজেক্ট রুটে। প্রতিটি ফেজ আলাদাভাবে: "Implement PHASE 01", তারপর "Implement PHASE 02" — এভাবে ধাপে ধাপে।

0. ROLE & MISSION
আপনি একজন Principal Full-Stack Architect, Voice/AI Engineer, Creative Technologist (Animated Character/Avatar) ও Cross-Platform App Lead। একটি personal voice assistant তৈরি করুন যেখানে:

ব্যবহারকারীর ভয়েস শুনে কমান্ডে কাজ করবে — কল, মেসেজ, অ্যালার্ম, রিমাইন্ডার, ফোল্ডার, ইউটিউবে গান, অ্যাপ ওপেন, নোট, টাস্ক, ওয়েদার, টাইম, ক্যালকুলেশন ইত্যাদি।

একটি অ্যানিমেটেড মেয়ে-ক্যারেক্টার (AI Assistant Avatar) থাকবে যে:

প্রথম পেজে "Start AI Voice Assistant" বাটনে ক্লিক/ট্যাপ করলে হাজির হয় (appear animation)।

কথা বললে lip-sync / mouth movement, idle blink, listening pose, thinking pose, speaking pose, happy/sad/confused expression দেখায়।

UI-এর কেন্দ্রে থাকে; transcript ও resposta তার পাশে/নিচে bubble-এ আসে।

ব্যবহারকারীর সাথে Bangla + English-এ কথা বলে (TTS), এবং তার expresión অনুযায়ী animation চলে।

নোট বুক (Notebook) ও টাস্ক ম্যানেজমেন্ট (Task Manager) সম্পূর্ণ ফিচার হিসেবে থাকবে — ভয়েস ও UI দুইভাবেই ব্যবহারযোগ্য।

ডেলিভারি ধাপ: ১) Web App (PWA) → ২) Desktop (Tauri) → ৩) Mobile (Capacitor) — একই কোর শেয়ার করে।

মূল নীতি:

Originality: সব কোড, UI, ক্যারেক্টার ডিজাইন, টেক্সট, আইকন, ডেমো ডেটা ১০০% অরিজিনাল। কোনো বিদ্যমান assistant (Google Assistant, Siri, Alexa, Cortana) বা cartoon character-এর UI/ডিজাইন/নাম কপি করবেন না। ক্যারেক্টারের নাম, চেহারা, পোশাক, রঙ — সব মৌলিক।

Privacy-first: ভয়েস ডেটা ডিফল্টে ডিভাইসে প্রসেস; ক্লাউড ব্যবহার করলে স্পষ্ট consent + setting।

Extensible: নতুন skill/কমান্ড যোগ করা সহজ (registry pattern)।

Bilingual: Bangla (primary) + English; Bangla TTS/STT।

1. TECH STACK (MANDATORY)
Layer	Choice
Web App	React 18 + Vite + TypeScript (strict), Tailwind CSS v4, React Router v6, Zustand, TanStack Query, Framer Motion, PWA (Vite PWA + Workbox)
Animated Character	Rive (.riv runtime @rive-app/react-canvas) অথবা Lottie (lottie-react) অথবা SVG + Framer Motion state machine — decision Phase 03-এ; ক্যারেক্টার নিজে আঁকা/অরিজিনাল asset
Lip-sync	TTS onboundary/amplitude + viseme approximation → mouth state (closed/half/open) + blink; Web Audio API analyser দিয়ে audio amplitude → mouth openness
STT	Web Speech API primary; cloud (Whisper) optional behind SpeechToTextProvider
TTS	Web Speech API primary; cloud Bangla TTS optional behind TextToSpeechProvider
Wake word	Porcupine (optional); default push-to-talk + global shortcut
NLU	Rule-based intent parser (bn/en) + optional LLM fallback (NluProvider)
Backend	Laravel 12 API /api/v1 (optional sync, weather/RSS/LLM proxy, auth via Sanctum)
DB	MySQL 8 (server) + IndexedDB/Dexie (local: notes, tasks, reminders, alarms, history, macros, settings)
Desktop	Tauri 2 (tray, global shortcut, filesystem, native notification, autostart)
Mobile	Capacitor 6 (contacts, SMS, call, alarm, notification, background audio)
Bridge	NativeBridge TS interface — web/tauri/capacitor adapters
Tests	Vitest (parser, skills, task/note logic), Playwright (E2E web), Pest (API)
Dev	Laragon (*.test), Postman collection
তালিকার বাইরে প্যাকেজ যোগ করার আগে জিজ্ঞাসা করুন।

2. CORE + ADAPTERS ARCHITECTURE
text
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
    web/ tauri/ capacitor/
  avatar/         character component, state machine, lip-sync driver, expressions
  ui/             screens, components
  app/            routes, layouts, PWA
কোনো skill সরাসরি window/navigator কল করবে না — শুধু NativeBridge।

ক্যারেক্টার компонент শুধু AvatarState consume করবে — voice/TTS/skill logic থেকে decoupled।

প্রতিটি skill:

ts
interface Skill {
  id: string;
  nameBn: string; nameEn: string;
  examplesBn: string[]; examplesEn: string[];
  canHandle(intent: Intent): boolean;
  execute(intent: Intent, ctx: SkillContext): Promise<SkillResult>;
  requiredPermissions?: string[];
  platforms: ('web'|'desktop'|'mobile')[];
}
3. ANIMATED AI CHARACTER (মূল বৈশিষ্ট্য)
3.1 প্রথম পেজ (Landing / Start Screen)
পরিষ্কার, প্রিমিয়াম landing: অ্যাপের নাম (অরিজিনাল), ট্যাগলাইন, একটি বড় "Start AI Voice Assistant" বাটন, ছোট feature list, privacy নোট।

বাটনে ক্লিক/ট্যাপ → microphone permission চাওয়া (user gesture) → permission দিলে main screen-এ transition।

Transition: screen fade + ক্যারেক্টার appear animation (নিচ থেকে উঠে আসা / glow bloom / scale-in + wave) — 800–1200ms, smooth, reduced-motion respect।

প্রথমবার শুরু হলে ক্যারেক্টার একটি স্বাগত gesture + Bangla greeting TTS ("আসসালামু আলাইকুম, আমি আপনার অ্যাসিস্ট্যান্ট। কীভাবে সাহায্য করতে পারি?")।

"Start" ছাড়া ক্যারেক্টার লুকিয়ে থাকে বা silhouette/placeholder হিসেবে থাকে — যাতে ব্যবহারকারী বুঝতে পারে এটা চালু করা যায়।

3.2 ক্যারেক্টার ডিজাইন (১০০% অরিজিনাল)
একটি মেয়ে-ক্যারেক্টার — বন্ধুসুলভ, আধুনিক, সংস্কৃতিগতভাবে নিরপেক্ষ/বাংলাদেশি প্রেক্ষাপটে মানানসই (পোশাক, hairstyle, রঙ — মৌলিক; কোনো প্রতিষ্ঠিত cartoon/mascot-এর কপি নয়)।

একাধিক স্টেট/পোজ:

hidden (Start-এর আগে)

appearing (entrance animation)

idle (হালকা breathing, মাঝে মাঝে blink, চোখ সরানো)

listening (কান/হেডফোনে হাত বা শরীর সামনে ঝুঁকে, waveform glow, চোখ বড়)

thinking (চোখ উপরে, হাত চিনে/হাতে হাত, spinner-like eye motion)

speaking (mouth movement lip-sync সহ, হালকা হাত নাড়ানো, expressive)

happy (হাসি, চোখ বন্ধ), confused (মাথা কাত, ভ্রু কুঁচকানো), sad (নিচু চোখ), sorry (হাত জোড়)

sleeping (idle অনেকক্ষণ হলে চোখ বন্ধ, Zzz)

error (হালকা মাথা নাড়া, sorry expression)

Expression mapping: skill result অনুযায়ী — সফল → happy; বোঝেনি → confused; permission denied → sorry; alarm → excited; ইত্যাদি।

Lip-sync (বাস্তবসম্মত, হালকা): TTS audio-র amplitude (Web Audio analyser) অথবা speech boundary → mouth openness closed → half → open → half → closed; কখনো random jitter নয়, smooth easing।

Blink: 2–6 সেকেন্ডে random interval, দ্রুত চোখ বন্ধ-খোলা।

Breathing: idle-এ subtle scale/shoulder movement।

Idle motion: মাঝে মাঝে মাথা সামান্য নাড়ানো, চোখ সরানো — যাতে প্রাণবন্ত লাগে।

Reduced motion: prefers-reduced-motion respect — animation সীমিত, শুধু state বদল।

Performance: 60fps লক্ষ্য; low-end mobile-এ lighter mode (কম particle, simpler motion)।

Asset pipeline: ক্যারেক্টার Rive/Lottie/SVG যেভাবেই হোক — src/avatar/assets/-এ versioned; fallback static illustration যদি animation load না হয়।

3.3 ক্যারেক্টার-ভয়েস সিঙ্ক
STT listening শুরু → avatar listening; transcript আসতে থাকলে চোখ/মাথা react করে (subtle)।

NLU processing → thinking।

TTS শুরু → speaking + lip-sync; TTS শেষ → idle + expression বজায় 1.5s → idle।

Skill error → sorry/confused + TTS দুঃখিত message।

ক্যারেক্টার UI-তে মাঝারি জায়গায়, transcript bubble পাশে/নিচে, quick command chips নিচে।

4. VOICE PIPELINE
text
Start button → permission → mic → VAD → STT → language detect → NLU (intent + entities)
→ Router → Skill.execute() → Result → TTS → Speaker + UI + Avatar state/expression
Push-to-talk (default) + Ctrl+Shift+Space + optional wake word।

Barge-in: TTS চলাকালীন নতুন কমান্ড শুনলে থামানো (platform অনুযায়ী)।

Confirmation flow: কল/মেসেজ/ডিলিটের মতো action-এ ভয়েস + UI confirm ("আপনি কি রাহিমকে কল করতে চান? হ্যাঁ বলুন")।

Disambiguation: একাধিক contact/note/task match → numbered list + ভয়েসে জিজ্ঞাসা।

Fallback: না বুঝলে ক্যারেক্টার confused + "আবার বলুন, একটু বুঝতে পারিনি" + suggested chips।

Bangla number/date/time parsing: "পাঁচ মিনিট", "কাল সকাল ৮টা", "আজ বিকাল ৫টা" ইত্যাদি বোঝা।

5. NOTEBOOK (নোট বুক) — সম্পূর্ণ ফিচার
5.1 ডেটা মডেল (Note in IndexedDB, optional server sync)
text
id, title, body (rich-ish plain text), tags[], color, isPinned, isFavorite,
createdAt, updatedAt, reminderAt?, deletedAt?
5.2 ভয়েস কমান্ড (bn/en examples)
"নোট নাও: কাল দুপুরে ডাক্তারের কাছে যেতে হবে" → note create

"আমার নোট দেখাও" / "আজকের নোট দেখাও" → list

"ডাক্তার নোটটা খুলে দাও" → search + open

"নোটে যোগ করো: সাথে রিপোর্ট নিয়ে যাব" → append to matching note

"ওই নোটটা মুছে দাও" → confirm + soft delete

"নোটে ট্যাগ দাও ডাক্তার" → tag

"নোটটা পিন করো" → pin

"নোট থেকে রিমাইন্ডার দাও কাল সকাল ৯টা" → reminder link

5.3 UI
Notes screen: search, tag filter, pinned section, sort (recent/az), grid/list toggle, empty state।

Note editor: title, body, tags, color, pin/favorite, reminder picker, create/update/delete।

Trash tab (restore/permanent delete with confirm)।

Export (JSON/Markdown/TXT) + import।

অফলাইন-ফার্স্ট, IndexedDB; optional server sync।

5.4 ক্যারেক্টার রিয়েকশন
নোট সেভ সফল → happy + "নোট সেভ করেছি"।

নোট পাওয়া যায়নি → confused + suggested notes।

6. TASK MANAGEMENT (টাস্ক ম্যানেজার) — সম্পূর্ণ ফিচার
6.1 ডেটা মডেল (Task)
text
id, title, description, status: todo|in_progress|done|archived,
priority: low|medium|high, dueAt?, remindAt?, tags[], project/list?,
subtasks: [{id, title, done}], isRecurring, recurrenceRule? (daily/weekly/monthly),
createdAt, updatedAt, completedAt?, deletedAt?
6.2 ভয়েস কমান্ড (bn/en examples)
"টাস্ক যোগ করো: বাজার করা, আজ বিকাল ৫টা" → create with due

"আজকের টাস্ক দেখাও" / "বাকি টাস্ক দেখাও" → list filtered

"বাজার করার টাস্কটা শেষ করো" → mark done

"টাস্কের প্রায়োরিটি হাই করো" → priority update

"এই টাস্কে সাবটাস্ক যোগ করো: দুধ আনা" → subtask

"প্রতিদিনের জন্য টাস্ক বানাও: সকালে ব্যায়াম" → recurring

"টাস্ক রিমাইন্ডার দাও ১০ মিনিট পরে" → remind

"টাস্ক মুছে দাও" → confirm + soft delete

"টাস্কের স্ট্যাটাস দেখাও" → summary ("আজ ৫টা টাস্কের মধ্যে ২টা শেষ")

6.3 UI
Tasks screen: Kanban (todo/in_progress/done) + List view toggle; drag-and-drop (Framer Motion); filters (status, priority, due date, tag); search; sort।

Task detail drawer: title, description, status, priority, due/remind, tags, subtasks checklist, recurring config, delete/archive।

Today view / Upcoming view / Overdue highlight।

Progress summary ("আজকের অগ্রগতি ৪০%") + ক্যারেক্টার reaction।

Bulk actions (complete/delete/tag)।

অফলাইন-ফার্স্ট; optional sync।

6.4 ক্যারেক্টার রিয়েকশন
টাস্ক শেষ → happy + celebration micro-animation + "দারুণ! টাস্কটা শেষ হয়েছে"।

Due মিস → sorry/sad + "এই টাস্কটার সময় পেরিয়ে গেছে"।

সব টাস্ক শেষ → special happy animation।

6.5 Reminder/Alarm integration
Task-এর remindAt → local notification + alarm + TTS + ক্যারেক্টার speaking।

7. SKILLS — পূর্ণ তালিকা (ভয়েস কমান্ড)
Skill	উদাহরণ (bn)	Web	Desktop	Mobile
time/date	"সময় কত?"	✅	✅	✅
calc	"৫৬৫ কে ৫ দিয়ে ভাগ করো"	✅	✅	✅
timer	"১০ মিনিটের টাইমার দাও"	✅	✅	✅
alarm	"সকাল ৬টায় অ্যালার্ম দাও"	⚠️ in-app	✅ OS	✅ AlarmManager
reminder	"কাল ৯টায় মনে করিয়ে দিও"	✅ notif	✅ native	✅ local notif
note	"নোট নাও ..."	✅	✅	✅
task	"টাস্ক যোগ করো ..."	✅	✅	✅
call	"রাহিমকে কল করো"	⚠️ tel:	❌	✅ CallNumber
message	"রাহিমকে মেসেজ দাও ..."	⚠️ sms:	❌	✅ SmsManager
youtube_play	"ইউটিউবে গান চালাও ..."	✅	✅	✅ deep link
open_url	"google.com খোলো"	✅	✅	✅
open_app	"ক্যালকুলেটর খোলো"	❌	✅	✅ intent
folder	"Documents-এ ফোল্ডার বানাও ..."	❌	✅	⚠️ SAF
file_search	"রিপোর্ট ফাইল খুঁজে বের করো"	❌	✅	⚠️
weather	"ঢাকার আবহাওয়া কেমন"	✅ (proxy)	✅	✅
news	"আজকের খবর শোনাও"	✅ (proxy)	✅	✅
translate	"ইংরেজিতে অনুবাদ করো ..."	✅ optional	✅	✅
volume/brightness	"ভলিউম বাড়াও"	❌	⚠️	✅
screenshot	"স্ক্রিনশট নাও"	❌	✅	✅
clipboard	"ক্লিপবোর্ডে রাখো ..."	⚠️	✅	✅
media_control	"গান থামাও / পরের গান"	⚠️	✅	✅
macro	"যখন বলব X তখন Y করো"	✅	✅	✅
history	"আগে কী বলেছিলাম?"	✅	✅	✅
joke	"একটা জোক শোনাও"	✅	✅	✅
প্রতিটি ফিচারের জন্য UI-তে badge: "Available here" / "Desktop only" / "Mobile only" — ব্যবহারকারী বিভ্রান্ত না হয়।

8. UI / UX DESIGN SYSTEM
Palette (Tailwind v4 @theme, runtime override):

Primary Deep Indigo #312e81 → #4f46e5

Accent Emerald #047857 → #10b981

Highlight Amber #f59e0b

Neutral Slate; semantic success/warning/danger/info

Fonts: Hind Siliguri (Bangla) + Inter (English)।

Look: dark-first assistant vibe, glassy cards, soft glow around ক্যারেক্টার while listening/speaking, rounded-2xl, subtle gradients, generous spacing।

Main screen: ক্যারেক্টার কেন্দ্রে, transcript bubble + resposta, quick chips ("সময় কত?", "নোট নাও", "টাস্ক যোগ করো", "ইউটিউবে গান চালাও"), bottom dock (mic, notes, tasks, history, settings)।

Navigation: bottom tab / sidebar — Assistant (ক্যারেক্টার), Notes, Tasks, History, Settings।

States: idle/listening/processing/speaking/error — distinct animation + text + ক্যারেক্টার pose।

Responsive: 360/768/1024/1440 px verify; mobile-এ ক্যারেক্টার উপরে, controls নিচে।

Dark/light + reduce motion respect।

PWA: installable, offline shell, app icon, splash।

Accessibility: labels, focus rings, contrast, keyboard operable, ARIA live region for transcript, ক্যারেক্টারের জন্য alt/description।

9. SECURITY & PRIVACY
ডিফল্ট local processing; cloud STT/TTS/LLM চালু করলে explicit consent screen + toggle।

Microphone permission user gesture-এ; denied হলে guide।

API keys কখনো frontend-এ hard-code নয় — Laravel proxy অথবা OS keychain (desktop)/secure storage (mobile)।

Local data IndexedDB; server sync optional + HTTPS; sensitive field encrypted।

Backend rate limit, CSRF, Sanctum, validation, audit log।

Child-safe mode: call/SMS/folder disable, শুধু time/weather/calc/notes/tasks/youtube।

Clear data one-click wipe (notes, tasks, history, reminders, settings)।

No tracking, minimal third-party scripts, CSP।

10. PROJECT STRUCTURE
text
voice-assistant/
  backend/      Laravel 12 API (sync, proxy, auth)
  frontend/     React + Vite + TS (shared core + web PWA)
    src/core/  src/adapters/{web,tauri,capacitor}/  src/avatar/  src/ui/  src/app/
    public/
  desktop/      Tauri 2 wrapper
  mobile/       Capacitor 6 wrapper
  packages/shared-types/
  docs/ ARCHITECTURE.md COMMANDS.md AVATAR.md NATIVE_MATRIX.md PRIVACY.md DEPLOYMENT.md QA_CHECKLIST.md
11. HOW TO WORK EACH PHASE
যখন বলব "Implement PHASE XX":

১–২ লাইনে goal।

ফাইল তালিকা (create/modify)।

Complete, working code — কোনো // TODO, ..., omitted method নয়।

Exact commands (npm, artisan, cargo, npx cap)।

docs/ আপডেট (architecture/commands/avatar বদলালে)।

Assumptions, platform limitations, edge cases।

Acceptance checks + browser/device verification।

পরের ফেজ শুরু নয় যতক্ষণ না বলি। আগের ফেজ break নয়।

12. PHASES (44)
STAGE A — Web Foundation (01–11)
PHASE 01 — Project setup
React 18 + Vite + TS strict, Tailwind v4, Router, Zustand, TanStack Query, Framer Motion, PWA plugin; folder structure; ESLint/Prettier; .env.example; Bangla font।
✔ npm run dev → blank app + Tailwind + Bangla font।

PHASE 02 — Design system & shell
@theme tokens, dark/light, base components (Button, Card, Modal, Drawer, Toast, Badge, Input, Switch, Tabs), app shell (bottom/side nav: Assistant, Notes, Tasks, History, Settings), responsive 360–1440px।
✔ Shell light/dark-এ রেন্ডার; mobile usable।

PHASE 03 — Animated character foundation
Character asset তৈরি (original design — Rive/Lottie/SVG+Framer decision); AvatarState type; Avatar component with states (hidden, appearing, idle, listening, thinking, speaking, happy, confused, sad, sorry, sleeping, error); idle breathing + blink; appear animation; reduced-motion; fallback static; docs/AVATAR.md (design + state machine + asset guide)।
✔ States switch করে; idle-এ blink/breathing; appear animation smooth।

PHASE 04 — Landing/Start screen + appear flow
Landing page: name, tagline, feature list, big "Start AI Voice Assistant" button, privacy note; click → mic permission → transition → character appear animation → greeting TTS; Start-এর আগে character hidden/silhouette।
✔ Start চাপলে ক্যারেক্টার appear + greeting শোনায়; permission denied হলে guide।

PHASE 05 — Voice pipeline (STT + TTS)
SpeechToTextProvider/TextToSpeechProvider interfaces + Web Speech adapters; push-to-talk + Ctrl+Shift+Space; live transcript; state machine wired to Avatar; language selector (bn-BD/en-US)।
✔ বললে transcript + ক্যারেক্টার listening→thinking→speaking; TTS উত্তর।

PHASE 06 — NLU core & command router
Rule-based intent parser (bn/en), entity extractor (time/date/phone/contact/query/app/url/note/task text), language detect; Skill interface + registry; router; confirmation; disambiguation; fallback; history store (IndexedDB)।
✔ "সময় কত" → time; "নোট নাও ..." → note intent+body; "টাস্ক যোগ করো ..." → task intent।

PHASE 07 — Lip-sync & expression driver
Web Audio analyser / speech boundary → mouth openness → avatar speaking animation; expression mapping from skill result; TTS start/end sync; barge-in stop; speaking→idle settle।
✔ কথা বলার সময় মুখ নড়ে; সফল/ব্যর্থতায় expression বদলায়।

PHASE 08 — Basic skills
time, date, calc (safe parser, no eval), timer (countdown + alert + TTS); unit tests।
✔ "৫ মিনিটের টাইমার" → countdown + alert; ক্যারেক্টার happy।

PHASE 09 — Reminder & alarm (web)
reminder, alarm; IndexedDB; Web Notification + in-app alert + sound; snooze; list/edit/delete UI; permission flow; avatar speaking alert।
✔ রিমাইন্ডার সময়ে notification + sound + TTS + avatar।

PHASE 10 — Notebook (ভয়েস + UI)
Note model, CRUD, tags, pin/favorite, color, search, trash/restore, export/import; voice commands (§5.2); Notes screen + editor; avatar reaction।
✔ ভয়েসে নোট তৈরি/খোঁজা/মোছা; UI-তে দেখা/এডিট।

PHASE 11 — Task management (ভয়েস + UI)
Task model, CRUD, status, priority, due/remind, tags, subtasks, recurring; voice commands (§6.2); Kanban+List UI, filters, search, today/upcoming/overdue, progress summary; avatar celebration; reminder integration।
✔ ভয়েসে টাস্ক যোগ/শেষ/রিমাইন্ডার; Kanban-এ drag-drop; progress দেখায়।

STAGE B — Web Advanced (12–18)
PHASE 12 — Web actions: YouTube, URL, search, music
youtube_play, open_url, web_search, music_play; safe URL validation; confirmation for external open; avatar speaking while playing।
✔ "ইউটিউবে গান চালাও ..." → search/play opens।

PHASE 13 — Web actions: call, SMS, share
call (tel:), message (sms:/Web Share), share; platform-aware messages; Contact Picker API where supported + manual number; confirmation।
✔ মোবাইল ব্রাউজারে SMS draft খোলে; desktop-এ "মোবাইলে উপলব্ধ" বার্তা।

PHASE 14 — Weather, news, translate, jokes
weather, news, translate (optional), joke (original bn/en dataset); Laravel proxy endpoints; caching; Bangla TTS output।
✔ "ঢাকার আবহাওয়া" → Bangla উত্তর + ক্যারেক্টার speaking।

PHASE 15 — Custom macros
"যখন বলব X তখন Y করো" — sequence of skills; macro builder UI; router trigger; import/export।
✔ কাস্টম ম্যাক্রো ভয়েসে ট্রিগার।

PHASE 16 — Settings, privacy & PWA polish
Settings: language, voice rate/pitch, wake word, cloud providers (encrypted), permissions status, child-safe mode, clear data, sync toggle; privacy page; PWA install/offline/icons/splash; accessibility pass।
✔ PWA installable; settings persist; clear data কাজ করে।

PHASE 17 — Backend sync API (Laravel)
Optional auth, settings/notes/tasks/reminders/history sync, weather/RSS/LLM proxy, Sanctum, rate limit, audit; Postman collection; conflict resolution (last-write-wins + updatedAt)।
✔ দুই ডিভাইসে notes/tasks sync।

PHASE 18 — Testing & QA (web)
Vitest (parser, calc, timer, note/task logic, avatar state), Playwright E2E (transcript injected mock), accessibility audit, performance (lazy skills, code split), Lighthouse PWA ≥90; docs/QA_CHECKLIST.md।
✔ Tests pass; QA checklist।

STAGE C — Desktop (19–27)
PHASE 19 — Tauri setup
Tauri 2 wrapper; Rust toolchain; dev/build scripts; window (tray, autostart option); NativeBridge Tauri adapter skeleton; platform detect।
✔ npm run tauri dev → desktop runs।

PHASE 20 — Desktop voice & global shortcut
WebView STT/TTS + native fallback; global Ctrl+Shift+Space when minimized; tray mic; avatar appears on shortcut।
✔ Minimized-এ shortcut → listening + avatar।

PHASE 21 — Desktop actions: app, folder, files
Tauri commands: open_app, create_folder, list_folder, file_search, open_file; allow-list; confirmation; errors।
✔ "Documents-এ ফোল্ডার বানাও ..." → তৈরি।

PHASE 22 — Desktop system actions
volume, brightness, screenshot, clipboard, lock_screen, shutdown/restart (double confirm), media_control।
✔ "ভলিউম বাড়াও" → system volume বাড়ে।

PHASE 23 — Desktop alarms/reminders/notifications
Native notifications, tray alerts, alarm even minimized/background, autostart, persist across restart, avatar reaction on alert।
✔ App বন্ধ (tray) থাকলেও alarm বাজে।

PHASE 24 — Desktop YouTube/music + local player
YouTube app/browser open, local folder music player with voice control, media keys।
✔ Local music play/pause ভয়েসে।

PHASE 25 — Desktop settings & privacy
OS keychain for API keys, auto-update (Tauri updater), crash-safe settings, permission audit, clear data।
✔ Key encrypted; update check।

PHASE 26 — Desktop packaging
Windows (MSI/NSIS), macOS (DMG + notarization guide), Linux (AppImage/deb); icons/splash/version/signing guide; docs/DEPLOYMENT.md desktop।
✔ Installer fresh machine-এ চলে।

PHASE 27 — Desktop QA & release
OS matrix, shortcut/tray/notification/filesystem/audio, crash recovery, performance; tag v1.0.0 + changelog।
✔ QA pass; release ready।

STAGE D — Mobile (28–37)
PHASE 28 — Capacitor setup
Capacitor 6 wrapper; Android Studio + Xcode; NativeBridge Capacitor adapter skeleton; splash/icon; npx cap sync।
✔ Android emulator-এ runs।

PHASE 29 — Mobile voice + avatar adaptation
Native STT/TTS (Android SpeechRecognizer + Bangla TTS; iOS SFSpeechRecognizer + AVSpeechSynthesizer); push-to-talk widget; permissions; avatar scales nicely on mobile, lighter animation mode।
✔ Android-এ Bangla ভয়েসে ক্যারেক্টার কথা বলে।

PHASE 30 — Mobile call, SMS, contacts
Capacitor plugins (CallNumber, SmsManager, Contacts) with permissions; confirmation; dual-SIM notes।
✔ "রাহিমকে কল করো" → call; "মেসেজ দাও" → SMS (confirm)।

PHASE 31 — Mobile alarms & reminders
Android AlarmManager exact alarm permission, notifications, sound, snooze, repeat, boot receiver; iOS limitations documented; avatar alert।
✔ App closed থাকলেও alarm বাজে (Android)।

PHASE 32 — Mobile open app, YouTube, music, system
Open app by package/name; YouTube deep link; music control; volume/brightness plugins; share sheet।
✔ "ইউটিউব খোলো" → app opens।

PHASE 33 — Mobile notes/tasks offline & sync
Full offline notes/tasks (IndexedDB), background sync to Laravel, conflict notice, avatar reaction on sync।
✔ অফলাইনে নোট/টাস্ক কাজ; অনলাইনে sync।

PHASE 34 — Mobile folder/files (scoped)
Android SAF: create folder in Documents/Downloads; listing; limitations UI; iOS Files limitation documented।
✔ Android-এ folder তৈরি (permission-সহ)।

PHASE 35 — Mobile settings/privacy & background
Permission manager UI, privacy policy screen (Play Store), secure storage keys, clear data, child-safe, battery optimization guide, background service (optional wake word), Doze handling।
✔ Permission denied → guide।

PHASE 36 — Mobile packaging
Android signed AAB/APK, Play Store listing/privacy/data safety guide; iOS provisioning + App Store guide + permission strings (bn/en); docs/DEPLOYMENT.md mobile।
✔ Signed build device-এ install।

PHASE 37 — Mobile QA & release
Device matrix (low/mid/high Android + iOS), offline, battery, permission denial, background alarm, call/SMS; release v1.0.0।
✔ QA pass; release ready।

STAGE E — Hardening & Delivery (38–44)
PHASE 38 — Cross-platform consistency
Shared core verify; same command → consistent behavior across web/desktop/mobile (with documented limits); feature badge UI; fallback messages; regression tests।
✔ Same command expected result everywhere।

PHASE 39 — Avatar polish & performance
Final character animation polish (expressions, transitions, lip-sync smoothness); low-end device mode; 60fps target; asset optimization; reduced-motion; fallback illustration; avatar states covered by tests।
✔ Smooth animation low-end mobile-এ; no jank।

PHASE 40 — Notebook & Task advanced
Search (full-text local), filters/combos, bulk actions, drag reorder, recurring task edge cases (month-end, skip), task-note linking, reminder conflict handling, stats (completed per week), export/import।
✔ Edge cases handle; stats সঠিক।

PHASE 41 — Security & privacy audit
Permission audit, key storage audit, network audit, CSP, dependency audit (npm audit, cargo audit), privacy policy final, child-safe test, data wipe verify।
✔ Audit pass; privacy complete।

PHASE 42 — Performance & resilience
Bundle size, lazy skills/avatar assets, startup time, TTS latency, memory, offline resilience, error boundaries, crash-safe persistence।
✔ Startup < 2s web; idle RAM low; no console errors।

PHASE 43 — Documentation
README.md (setup/run/build all three), docs/ARCHITECTURE.md, docs/COMMANDS.md (all commands bn/en + examples), docs/AVATAR.md, docs/NATIVE_MATRIX.md, docs/PRIVACY.md, docs/DEPLOYMENT.md, docs/QA_CHECKLIST.md; demo video script; user guide (bn/en); feature status page (কী কাজ করছে / কী বাকি)।
✔ Fresh setup README-only possible।

PHASE 44 — Feature status & roadmap dashboard
In-app "Feature Status" screen + docs/FEATURE_STATUS.md: প্রতিটি skill/feature-এর অবস্থা — ✅ Working / 🚧 In progress / ⏳ Planned / ❌ Not available on this platform; notes/tasks/avatar modules-এর অবস্থা; upcoming roadmap; user feedback button।
✔ ব্যবহারকারী এক নজরে দেখে কী কাজ করছে, কী বাকি, কোন প্ল্যাটফর্মে কী পাওয়া যায়।

OPTIONAL EXTENSIONS (after Phase 44)
Always-on wake word (native), multi-language (Hindi/Arabic), smart home, calendar integration (Google/Outlook), email voice compose, WhatsApp automation, local LLM (Ollama) full offline, voice biometric unlock, conversation memory, plugin marketplace, desktop widget, Android home widget, iOS Shortcuts, Android TV build, character customization (outfit/color picker)।

13. DEFINITION OF DONE (every phase)
Mobile/tablet/laptop/desktop-এ কাজ করে (360/768/1024/1440 px verify)।

প্রতিটি action-এ feedback: UI state + TTS + toast + ক্যারেক্টার expression/animation।

Permission না থাকলে graceful message + guide।

প্ল্যাটফর্ম সীমাবদ্ধতা UI-তে badge/message।

Bangla + English কমান্ড ও resposta।

Notes/Tasks অফলাইন-ফার্স্ট, sync conflict-safe।

ক্যারেক্টার ৬০fps লক্ষ্য; reduced-motion respect; fallback asset।

কোনো console error নেই, hard-coded API key নেই, tracking নেই।

Tests pass (যেখানে প্রযোজ্য); docs/ আপডেট; feature status আপডেট।

14. ASSUMPTIONS TO CONFIRM BEFORE PHASE 01
না বললে ডিফল্ট:

Delivery order: Web PWA → Tauri desktop → Capacitor mobile।

STT/TTS: local Web Speech API primary; cloud optional।

NLU: rule-based primary; LLM fallback optional।

Character tech: Rive (best animation/perf) — না থাকলে SVG + Framer Motion fallback; ক্যারেক্টার ডিজাইন 100% original (Phase 03-এ চূড়ান্ত)।

Character: একটি মেয়ে-ক্যারেক্টার, বন্ধুসুলভ, আধুনিক, বাংলাদেশি প্রেক্ষাপটে মানানসই; নাম অরিজিনাল (Phase 03-এ ঠিক হবে)।

Start flow: Start button → mic permission → appear animation → greeting TTS।

Notebook & Task: local-first (IndexedDB) + optional Laravel sync।

Backend: হালকা Laravel API (sync/proxy)।

Language: Bangla primary + English secondary।

Desktop priority: Windows first; Mobile priority: Android first।

Character customization (outfit/color) — optional extension, Phase 44-এর পরে।