# Drishti AI — Real-Time Multimodal Assistant

A mobile-first, accessibility-first web app for visually impaired users in India: camera + AI understanding + speech, with emergency SOS, history, settings and an admin analytics view.

## Stack notes (important)

This project runs on TanStack Start (React + Vite + Tailwind), not React Router. Everything requested is buildable, with two substitutions:

- Routing uses file-based routes in `src/routes/` instead of React Router.
- Visual AI runs on **Google Gemini 2.5 Flash** (`google/gemini-2.5-flash`), called only from a secure server-side function (the equivalent of `/api/gemini`). Credentials live in server-side environment variables and are never present in browser code.
- End-to-end flow, stated explicitly in code structure and comments: User → React/PWA → shared camera/voice services → secure server function → Google Gemini 2.5 Flash → structured JSON → TTS/screen reader → User.

Lovable Cloud will be enabled for authentication, feedback storage and aggregated analytics.

## Pages and navigation

- `/` Landing — logo, "See the world through AI.", short explanation, Get Started / Login, feature highlights, "camera + AI + speech + accessibility" section.
- `/auth` — choice screen, then Create Account (name, email, DOB, password + confirm, optional phone, emergency contact, language EN/HI/GU, accessibility preference) or Login (remember session, show/hide password, forgot password). Redirects to dashboard.
- `/dashboard` — greeting by time of day, language chip, quick actions, 5 core feature cards, secondary accessibility/smart feature cards.
- Feature routes: `/scene`, `/ocr`, `/voice`, `/currency`, `/sos`, `/obstacles`, `/colour`, `/medicine`, `/document`, `/qr`.
- `/history`, `/settings`, `/profile`, `/feedback`, `/admin` (role-protected).
- Persistent header + sidebar on desktop, bottom navigation on mobile. Every feature page has a clear back-to-dashboard control.

## Shared architecture

Hooks: `useCamera`, `useSpeechRecognition`, `useTTS`, `useGeolocation`, `useHaptics`, `useOnlineStatus`.
Services: `geminiService` (typed client for the secure Gemini 2.5 Flash server function), roboflow currency service, history service (localStorage, last 10 text-only entries), feedback service.
Utils: image resize to ~1024px max edge + JPEG compression + base64, centralized Gemini prompt templates, safe JSON parsing/validation, error mapping.
Context: settings (language, TTS voice/speed, accessibility mode, haptics, emergency contact), auth, last-response (for global Repeat).

Shared UI: CameraPreview, CaptureButton, LoadingState, ResultCard, ConfidenceBadge, ReplayButton, ShareButton, FeedbackButtons, AccessibilityControls, ErrorState, PermissionDialog, FeatureCard, BottomNavigation.

One camera experience for all visual features: permission request, rear camera default, live preview, capture, retake, upload fallback, resize/compress, progress state, graceful denial.

## AI behavior (Google Gemini 2.5 Flash)

Every multimodal call goes from the client service to the secure server function, which forwards the compressed image plus the feature's prompt template to Google Gemini 2.5 Flash and returns validated structured JSON that always carries a `confidence` value. Low/medium confidence is shown and spoken with an uncertainty phrase. Per-feature prompts: scene description (people, hazards, text, layout; 2–4 short sentences), OCR (extracted_text + spoken_text, reading order, EN/HI/GU, explicit "no readable text" case), voice Q&A (uses latest scene context, never guesses), obstacle warning (object, left/center/right, close/medium/far), colour identifier, medicine/label reader (warnings first + safety disclaimer), document reader (visible fields only, no identity verification claim).

Currency detection: full production UI on the shared camera, plus a reusable Roboflow service with env placeholders. Without credentials it shows an explicit "model integration required" state — never fabricated detections.

Emergency SOS: large high-contrast button, explanation of what happens, confirmation step, geolocation attempt, Google Maps link, pre-filled WhatsApp message to the saved emergency contact; still works text-only if location fails. No shake trigger.

## Accessibility (blind-user-first)

Core principle: "Drishti AI should be usable even when the user's eyes are closed." The app is audio-first and screen-reader-first; the visual UI is the secondary interface for low-vision users, sighted helpers and evaluators.

- Full screen-reader operability: semantic HTML, proper heading hierarchy, landmarks (banner/nav/main/contentinfo), ARIA roles, labels and descriptions, and a simple flat navigation structure with no deep or hover-dependent menus. Sequential TalkBack navigation reaches every control in a sensible order.
- Every control, including every icon-only button, carries a clear accessible name. No information is conveyed by icon, colour, animation, or screen position alone.
- Spoken + live-region confirmation for every important action: "Scene Description selected", "Camera ready", "Image captured", "Processing image", "Scene description ready", plus loading, success, error and permission states.
- A single announcement service coordinates all audio so nothing is heard twice. For each message it picks exactly one channel: either app TTS or the ARIA live region — never both for the same text. Short status messages go to the live region; long AI result text goes to app TTS while the live region carries only a brief non-duplicating cue such as "Scene description ready".
- Screen-reader-aware mode: a Settings option (Auto / Screen reader in use / Always speak) plus a heuristic default. When a screen reader is detected or selected, result text is left to the reader and app TTS stays quiet unless the user presses Speak or Repeat; when no reader is in use, app TTS speaks results automatically.
- AI results receive focus so the reader lands on the result, with the focused element carrying the full text — focus and the live region are also coordinated so the result is announced once, not twice. Errors and status changes take focus the same way.
- Speaking anything new cancels the previous utterance, so overlapping or stacked speech never occurs.
- Global, prominent "Repeat Last Response" available from the header/bottom nav and every feature page.
- Haptic confirmation via `navigator.vibrate()` for capture, success, error and SOS confirmation, silently ignored where unsupported.
- Voice-first wherever appropriate; Voice Q&A is operable almost entirely by speech (start listening, hear transcript read back, hear the answer, repeat), with text input as fallback.
- Camera flow announces ready / captured / processing / result at each step, spoken and in a live region.
- Any failure (camera, mic, location, speech recognition, TTS, network, AI) is explained in visible text and spoken aloud, always with an alternative action offered.
- Forms (Login, Create Account, Settings, SOS) are fully keyboard- and screen-reader-usable: associated labels, described-by hints, `aria-invalid`, spoken validation errors, focus moved to the first error.
- SOS is reachable from every screen and announces exactly what will happen before sending, with an explicit confirmation step.
- First-run accessibility onboarding, itself fully spoken: preferred language (English / Hindi / Gujarati), speech rate and voice, and accessibility mode.
- Retained visual accessibility: Standard / Large Text / High Contrast modes, visible focus indicators, 44px+ touch targets, reduced-motion support, accessible dialogs.
- No hover-only interactions, no drag-and-drop or precise-positioning requirements for anything critical.
- The flow is walked through end to end as a blind user would experience it: navigate sequentially, activate, hear labels, hear results, recover from errors, return to the dashboard.


## Errors and offline

Explicit states for camera/mic/location denial, API failure, network failure, timeouts, empty or malformed AI output, TTS or SpeechRecognition unavailable, quota limits, Roboflow unavailable, no readable text, low confidence. Upload fallback for visual features, text-input fallback for Voice Q&A. Offline banner with history/settings/profile still usable; no pretending vision works offline.

## Data

localStorage: language, TTS settings, accessibility mode, emergency contact, last 10 results (text/metadata only, no images).
Cloud: auth, feedback rows, aggregated analytics, and a separate roles table for admin access (never a role column on the profile).

## Admin analytics

Role-gated screen with total sessions, feature usage breakdown, most-used feature, helpful vs not-helpful, feedback trend, recent activity, and lightweight charts.

## Design

Deep teal / blue-green primary, light clean surfaces, high-contrast and dark accessibility modes, rounded cards, large headings, large icons, restrained motion — all as semantic design tokens in `src/styles.css`.

## PWA

Manifest, icons, installability, and a service worker that caches the app shell and static assets while leaving AI calls network-only.

## Build order

1. Enable Cloud (auth, feedback, analytics, roles) + design tokens + settings/accessibility context + global announcer (live region + TTS + haptics).
2. Landing, auth flow, first-run accessibility onboarding, app shell with header/sidebar/bottom nav and global Repeat Last Response.
3. Shared camera, AI proxy, TTS/speech hooks, ResultCard/feedback/share primitives with auto-speak and focus management.
4. Five core features, then the six secondary features.
5. History, settings, profile, feedback, admin analytics.
6. PWA, offline handling, and a full blind-user pass: labels, focus order, announcements, error recovery.
