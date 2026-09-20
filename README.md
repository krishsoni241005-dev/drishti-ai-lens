# Drishti AI Assistant

Build a complete, polished, production-style responsive web application called Drishti AI — Real-Time Multimodal Assistant for the Visually Impaired, based strictly on the project requirements and feature set described below. This is an accessibility-focused AI web application/PWA designed primarily for visually impaired users in India. Build the application as a modern mobile-first React + Vite + Tailwind CSS + PWA interface with clean component architecture, reusable services, responsive desktop/mobile layouts, accessibility-first UI, and a professional but simple visual identity. Do not create a generic AI dashboard; the application must feel specifically designed for visually impaired users and the Indian context. Use a calm, trustworthy, high-contrast visual style, large touch targets, large readable typography, strong focus states, ARIA labels, keyboard accessibility, screen-reader support, and optional high-contrast/large-text mode. The app should be installable as a PWA and optimized primarily for Android Chrome/mobile browsers.

APPLICATION STRUCTURE:
Create the following complete navigation flow:

Landing/Welcome page

Login / Create Account page

Main Dashboard

Individual feature screens

History page

Settings page

Profile page

Feedback/Help area

Admin Analytics page as a protected/admin-style screen
Use a persistent top navigation/header on desktop and a bottom navigation or compact navigation on mobile.

LANDING PAGE:
Create a polished Drishti AI landing page with:

Drishti AI logo/name

Tagline: “See the world through AI.”

Short explanation: a real-time multimodal assistant designed to help visually impaired and low-vision users understand surroundings, read text, identify currency, ask questions, and access emergency assistance.

“Get Started” button

“Login” button

Brief feature highlights

Accessibility-first visual presentation

A section explaining that Drishti AI combines camera input, AI understanding, speech, and accessibility tools.

Avoid unnecessary marketing clutter.

AUTHENTICATION:
Create a complete authentication experience.
The first authentication screen must clearly offer two choices:
A. “Create Account”
B. “Login”

Create Account must collect basic details:

Full Name

Email Address

Date of Birth

Password

Confirm Password

Optional phone number

Emergency contact number

Preferred language: English / Hindi / Gujarati

Accessibility preference: Standard / Large Text / High Contrast
Include validation, password visibility toggle, clear error messages, and accessible labels.

Login must support:

Email

Password

Show/hide password

Remember session

Forgot password

Login button

Link to Create Account

After successful login, redirect directly to the Dashboard.

Use secure authentication architecture. Prefer Supabase Authentication for real authentication if Supabase is connected. Keep sensitive keys/secrets out of frontend code. If external credentials are not yet configured, build the full UI and integration-ready service structure with clear environment-variable placeholders rather than breaking the application.

MAIN DASHBOARD:
After login, show a personalized dashboard with:

“Good morning/afternoon/evening, [User Name]”

Short accessibility-focused welcome message

User language

Quick action area

Feature cards for the five primary capabilities:

SCENE DESCRIPTION

OCR / TEXT READER

VOICE Q&A

INDIAN CURRENCY DETECTION

EMERGENCY SOS

Also include secondary feature cards or sections for:

Obstacle Warning

Colour Identifier

Medicine/Label Reader

Hindi/Gujarati Voice Output

TTS Speed & Voice Control

Session History

QR/Barcode Reader

Document/Aadhaar Reader

Feedback

Repeat Last Response

Share Result

The dashboard should visually distinguish Core Features from Additional Accessibility/Smart Features without making the UI complicated.

GLOBAL AI EXPERIENCE:
Build a shared reusable camera + image processing + AI + speech architecture so the five main features reuse the same underlying services rather than creating unrelated implementations.

Recommended architecture:
User → React/PWA UI → shared services/hooks → secure serverless /api/gemini proxy → Gemini multimodal model → structured JSON → UI + Text-to-Speech.

Do not expose a Gemini API key in frontend JavaScript. The Gemini API must be accessed through a lightweight secure serverless function such as /api/gemini, with the key stored in environment variables. Keep the architecture simple and frontend-friendly.

Use reusable services/hooks such as:

useCamera

useSpeechRecognition

useTTS

useGeolocation

Gemini service

image compression utility

prompt/template utility

error handling utility

history service

accessibility/settings context

CAMERA EXPERIENCE:
Create one high-quality reusable camera interface shared across visual features.
It must:

Request camera permission

Default to rear/environment camera

Show live preview

Capture frame

Allow retake

Allow image upload as fallback

Resize large images

Compress images before sending

Show clear loading state

Show processing progress

Handle camera permission denial gracefully

Never leave the user on a blank screen

Provide accessible buttons and labels

IMAGE PROCESSING:
Use a canvas-based flow to resize images to approximately 1024px maximum edge and compress to JPEG before Base64 encoding and sending to the Gemini service. Keep the implementation reusable across all visual AI features.

SCENE DESCRIPTION:
Feature objective: describe what is around the user.

UI:

Large “Describe Scene” action

Camera preview

Capture button

Retake button

Processing state such as “Looking around…”

AI result card

Replay button

Share button

Feedback buttons

Repeat last response

Confidence indicator/disclaimer

Prompt behavior:
The AI should prioritize:

People present

Immediate obstacles or hazards

Important visible text

General scene/layout

Responses should be concise, approximately 2–4 short spoken sentences. Do not invent information. Every result must include:
{
"spoken_text": "...",
"confidence": "high|medium|low"
}

If confidence is medium or low, visibly and audibly communicate uncertainty with a phrase such as “I’m not fully sure, but…”.

OCR / TEXT READER:
Feature objective: capture printed/displayed text and read it aloud.

Support:

English

Hindi

Gujarati

Flow:
Camera → Capture → AI text extraction → show extracted text → speak result.

Display:

Extracted text

Spoken version

Confidence

Replay

Share

Feedback

Retake

Return structured data such as:
{
"extracted_text": "...",
"spoken_text": "...",
"confidence": "high|medium|low"
}

Preserve reading order. If no readable text is found, clearly say:
“No readable text found in this image.”

VOICE Q&A:
Feature objective: allow users to ask spoken questions about their current surroundings.

Flow:
SpeechRecognition → transcript → Gemini → response → TTS.

UI:

Large microphone button

Listening animation

Live transcript

“Listening…” state

“Thinking…” state

Spoken response

Text response

Replay

Feedback

Text-input fallback

Use browser SpeechRecognition/Web Speech API where supported, preferably optimized for Chrome/Android. Support language settings:

en-IN

hi-IN

gu-IN

If microphone permission is denied, provide a clear message and automatically provide text input as the alternative.

The model should use the latest scene context when answering questions and should never guess when the information is unavailable.

INDIAN CURRENCY DETECTION:
Create a complete Currency Detection screen and UI using the same camera architecture.

User flow:
Camera → capture note → currency recognition → denomination + confidence → spoken output.

Design it as a real feature integration point for a fine-tuned YOLOv8/Roboflow model. If Roboflow credentials/model endpoint are unavailable, do not fabricate successful live detection. Instead:

Build the entire production-ready UI

Create a reusable Roboflow service

Add environment-variable configuration placeholders

Show a clear “model integration required” state only when credentials are missing

Keep the interface ready for immediate API connection

Example outputs:
“This is a five hundred rupee note.”
or
“I couldn’t identify this clearly. Please try better lighting.”

Never give an overconfident denomination when confidence is low.

EMERGENCY SOS:
Create a highly visible emergency SOS feature.

Flow:
SOS button → request location → get GPS coordinates → generate Google Maps location → open a pre-filled WhatsApp message to the saved emergency contact.

Example:
“Emergency — I need help. My location: [Google Maps link]”

Requirements:

Large high-contrast SOS button

Confirmation step before sending

Saved emergency contact

Geolocation permission handling

If location fails, still allow a text-only emergency WhatsApp message

Do not block the SOS feature because GPS failed

Store emergency contact locally where possible

Explain what will happen before opening WhatsApp

Do not implement shake-to-trigger SOS.

OBSTACLE WARNING:
Add an AI feature that identifies potential obstacles/hazards and estimates:

Object

Position: left / center / right

Distance: close / medium / far

Confidence

Return structured data and a concise spoken summary prioritized by nearby hazards.

COLOUR IDENTIFIER:
Allow the user to capture an object and ask Drishti AI to identify its dominant/important colour.
Show the answer and speak it aloud.

MEDICINE / LABEL READER:
Allow users to capture labels or medicine packaging.
Prioritize:

Medicine name

Dosage instructions

Expiry date

Warnings

Warnings should be spoken first where present.
Include a visible safety disclaimer that AI results should be verified for critical medical use.

DOCUMENT / AADHAAR READER:
Create a structured document-reading feature that extracts important fields such as:

Name

Date

Amount

Reference number

Other clearly visible structured fields

Do not claim identity verification or legal authenticity. This feature only reads visible information from the uploaded document.

QR / BARCODE READER:
Add a scanner screen that can detect QR codes/barcodes and read the decoded content aloud.
Use a browser-compatible QR/barcode library if needed.

HINDI / GUJARATI VOICE OUTPUT:
Allow the user to choose:

English

Hindi

Gujarati

Use browser TTS voices where available.
Where a requested language voice is unavailable, clearly inform the user and fall back gracefully.

TTS SETTINGS:
Create controls for:

Voice

Language

Speech speed

Replay

Speech rate should have an accessible slider with numeric/current-value feedback.

SESSION HISTORY:
Create a History screen that stores the latest 10 AI results locally.
Each entry should include:

Feature

Date/time

Short result

Replay

Open/view details

Delete

Do not store sensitive camera images permanently by default. Store result text/metadata only.

FEEDBACK LOOP:
After every AI response provide:

👍 Helpful

👎 Not Helpful

Optionally allow a short feedback comment.
If Supabase is connected, store feedback for future analytics.
Never make feedback block the user from continuing.

ADMIN ANALYTICS:
Create a protected Admin Analytics screen.
Show:

Total sessions

Feature usage

Most-used feature

Helpful vs not-helpful feedback

Accuracy/feedback trends

Recent activity

Simple charts using Chart.js or another lightweight chart library

Do not expose admin analytics to normal users.
Create a clean administrator-style dashboard separate from the main accessibility experience.

ACCESSIBILITY:
Accessibility is a core product requirement, not a decorative feature.

Implement:

ARIA labels

Semantic HTML

Keyboard navigation

Visible focus indicators

Screen-reader-friendly controls

Large touch targets

High contrast

Large text mode

Clear icons + text labels

Reduced-motion friendly behavior

No colour-only information

Descriptive error messages

Accessible loading states

Accessible modal/dialog behavior

Accessible form validation

Screen-reader announcements for important AI results

Add a settings toggle for:

Standard Mode

Large Text Mode

High Contrast Mode

Also implement mobile haptic feedback using navigator.vibrate() where supported, while gracefully ignoring it where unsupported.

SHARE RESULT:
Add a Share button to relevant results using the Web Share API where available.
Allow users to share a scene description or OCR result through the device sharing interface.
Provide a graceful copy-to-clipboard fallback where Web Share is unavailable.

REPEAT LAST RESPONSE:
Add a global “Repeat Last Response” action so the user can hear the most recent spoken answer again without recapturing an image.

SETTINGS:
Create a complete Settings page with:

Preferred language

TTS voice

TTS speed

High contrast toggle

Large text toggle

Haptic feedback toggle

Emergency contact

Clear session history

Notification/accessibility preferences

Logout

PROFILE:
Show:

Name

Email

Date of birth

Preferred language

Accessibility preferences

Emergency contact

Edit Profile

Logout

ERROR HANDLING:
Every feature must have graceful failure states.

Handle:

Camera denied

Microphone denied

Location denied

Gemini/API failure

Network failure

Slow AI response

Empty AI response

Malformed JSON

TTS unavailable

SpeechRecognition unavailable

Browser incompatibility

API quota/limit

Roboflow unavailable

No readable text

Low-confidence AI result

Never show a blank screen or endless spinner.

For visual AI features always provide a file-upload fallback when appropriate.
For Voice Q&A always provide text-input fallback.
For TTS failure, keep the text visible.
For location failure, SOS should still be usable without coordinates.

OFFLINE FALLBACK:
When internet connectivity is lost, clearly display an offline message and switch to the available basic mode:

cached history

settings

profile

local UI

text/manual functionality where possible

Do not pretend that Gemini-powered vision works offline.

AI SAFETY / CONFIDENCE:
Every multimodal Gemini response should use a structured JSON schema and include a confidence value.
The application must never present uncertain AI output as guaranteed truth.
Use confidence-aware UI and spoken disclaimers.
Do not silently hallucinate missing information.
For medical documents and emergency-related information, clearly communicate limitations.

DESIGN SYSTEM:
Create a polished visual system:

Modern accessibility-focused healthcare/assistive-tech feel

Deep teal/blue-green primary branding

Clean white/light surfaces

Optional dark/high-contrast accessibility mode

Rounded cards

Large readable headings

Minimal but meaningful animations

Large feature icons

Strong CTA buttons

Consistent spacing

Consistent iconography

Professional academic-project quality, not a generic template

Use responsive layouts:

Mobile first

Tablet

Desktop

On mobile, prioritize thumb-friendly controls and bottom navigation.
On desktop, use a sidebar/navigation layout where appropriate.

DASHBOARD FEATURE CARD DESIGN:
Each primary feature card should have:

Icon

Feature name

One-line explanation

Large action button

Accessibility-friendly contrast

Optional status/availability badge

Primary cards:
Scene Description — “Understand what’s around you”
OCR / Text Reader — “Read English, Hindi and Gujarati text aloud”
Voice Q&A — “Ask questions about your surroundings”
Indian Currency Detection — “Identify Indian currency denominations”
Emergency SOS — “Send an emergency message with your location”

TECHNICAL IMPLEMENTATION:
Use:

React

Vite

Tailwind CSS

React Router

PWA support

Browser Camera API

SpeechSynthesis

SpeechRecognition where supported

Geolocation API

localStorage for device-only preferences/history

Gemini multimodal API through secure serverless proxy

Supabase authentication/data only where needed

Roboflow service layer for currency detection

Chart.js for admin analytics

Create reusable folders/components approximately like:
src/components
src/features
src/services
src/hooks
src/utils
src/context
src/pages
api

Feature folders should include:
sceneDescription
ocrReader
voiceQA
currency
obstacleWarning
colourIdentifier
medicineReader
documentReader
qrReader
sos

Create reusable shared UI components for:

CameraPreview

CaptureButton

LoadingState

ResultCard

ConfidenceBadge

ReplayButton

ShareButton

FeedbackButtons

AccessibilityControls

ErrorState

PermissionDialog

FeatureCard

BottomNavigation

Create a centralized settings/context system for:

language

TTS speed

voice

current mode

accessibility mode

haptic preference

AI PROMPT ARCHITECTURE:
Create centralized prompt templates for Scene Description, OCR, Voice Q&A, Obstacle Warning, Colour Identification, Medicine/Label Reading and Document Reading.
All prompts must request structured JSON and confidence where applicable.
Do not scatter large prompt strings throughout UI components.

SECURITY:

Never hardcode secret API keys.

Gemini key must live server-side/environment variables.

Do not commit secrets.

Do not permanently store user camera images by default.

Keep emergency contact information device-local whenever possible.

Protect admin routes.

Validate all external API responses.

Handle malformed AI output safely.

Sanitize user-generated feedback/content before displaying or persisting.

DATA / PRIVACY:
Prefer localStorage for:

language preference

TTS settings

accessibility settings

emergency contact

last 10 session results

Use Supabase only for:

authentication

optional feedback data

optional aggregated analytics

Do not store captured images permanently unless explicitly required by the user.

IMPORTANT PRODUCT BEHAVIOR:
The application must feel like one cohesive assistant rather than multiple disconnected mini-apps.
All camera features should reuse the same camera experience.
All AI calls should reuse the same Gemini service.
All spoken responses should reuse the same TTS service.
All feedback should use the same feedback component.
All results should use the same ResultCard pattern.
All features should support the same accessibility settings.

SEED / DEMO DATA:
Where live external integration credentials are not yet available, provide realistic demo states and sample responses so the UI can be fully previewed, but clearly distinguish demo/mock responses from real AI results. Do not falsely claim that an external service is connected when it is not.

LOVABLE EXECUTION REQUIREMENTS:
Build the complete application in this single generation.
Do not stop after creating only the landing page or dashboard.
Generate all major pages, routing, reusable components, responsive styling, feature screens, loading/error states, accessibility controls, settings, profile, history, authentication flow, admin route, and integration-ready services.
Prioritize a fully navigable and visually complete application with production-style UX.
Do not remove features to simplify the scope.
Do not replace the requested feature names.
Do not create unnecessary sections unrelated to Drishti AI.
Use sensible placeholder environment variables for external APIs.
Make all buttons and navigation elements functional.
Every dashboard feature card must open its corresponding feature page.
Every feature page must have a clear way to return to the dashboard.
Ensure the application is visually consistent from login through dashboard through every feature screen.

FINAL RESULT:
The completed app should look and behave like a serious accessibility-focused AI product called Drishti AI, suitable for a Semester 7 Software Group Project, portfolio demonstration, academic evaluation, live demo, and future extension into a full production application.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/fa0678de-62e2-4a7c-aea6-b5d4105356b4).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
