# Drishti AI — Real-Time Multimodal Assistant

A mobile-first, accessibility-first web app for visually impaired users in India: camera + AI understanding + speech, with emergency SOS, history, settings and an admin analytics view.

## Stack notes (important)

This project runs on TanStack Start (React + Vite + Tailwind), not React Router. Everything requested is buildable, with two substitutions:

- Routing uses file-based routes in `src/routes/` instead of React Router.
- The secure AI proxy is a server function / server route (equivalent of `/api/gemini`) backed by Lovable Cloud AI (Gemini multimodal). The key stays server-side; nothing is exposed to the browser.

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
Services: gemini client (calls the server proxy), roboflow currency service, history service (localStorage, last 10 text-only entries), feedback service.
Utils: image resize to ~1024px max edge + JPEG compression + base64, centralized prompt templates, safe JSON parsing/validation, error mapping.
Context: settings (language, TTS voice/speed, accessibility mode, haptics, emergency contact), auth, last-response (for global Repeat).

Shared UI: CameraPreview, CaptureButton, LoadingState, ResultCard, ConfidenceBadge, ReplayButton, ShareButton, FeedbackButtons, AccessibilityControls, ErrorState, PermissionDialog, FeatureCard, BottomNavigation.

One camera experience for all visual features: permission request, rear camera default, live preview, capture, retake, upload fallback, resize/compress, progress state, graceful denial.

## AI behavior

All multimodal calls go through the server proxy with structured JSON responses that always carry a `confidence` value. Low/medium confidence is shown and spoken with an uncertainty phrase. Per-feature prompts: scene description (people, hazards, text, layout; 2–4 short sentences), OCR (extracted_text + spoken_text, reading order, EN/HI/GU, explicit "no readable text" case), voice Q&A (uses latest scene context, never guesses), obstacle warning (object, left/center/right, close/medium/far), colour identifier, medicine/label reader (warnings first + safety disclaimer), document reader (visible fields only, no identity verification claim).

Currency detection: full production UI on the shared camera, plus a reusable Roboflow service with env placeholders. Without credentials it shows an explicit "model integration required" state — never fabricated detections.

Emergency SOS: large high-contrast button, explanation of what happens, confirmation step, geolocation attempt, Google Maps link, pre-filled WhatsApp message to the saved emergency contact; still works text-only if location fails. No shake trigger.

## Accessibility

Semantic HTML, ARIA labels, keyboard navigation, visible focus rings, live-region announcements for AI results, 44px+ targets, icon+text labels, no colour-only meaning, reduced-motion support, accessible dialogs/forms/errors. Settings toggles for Standard / Large Text / High Contrast, plus haptics via `navigator.vibrate()`.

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

1. Enable Cloud (auth, feedback, analytics, roles) + design tokens + settings/accessibility context.
2. Landing, auth flow, app shell with header/sidebar/bottom nav.
3. Shared camera, AI proxy, TTS/speech hooks, ResultCard/feedback/share primitives.
4. Five core features, then the six secondary features.
5. History, settings, profile, feedback, admin analytics.
6. PWA, offline handling, accessibility and error-state pass.
