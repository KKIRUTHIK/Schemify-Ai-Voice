# Schemify — Multilingual AI Voice Government Scheme Discovery

Schemify helps citizens discover potentially relevant Indian central and state government welfare schemes through a guided, two-way voice and text conversation.

## Features

- **5-Language Interface & Voice Support**: Tamil (`ta-IN`), English (`en-IN`), Malayalam (`ml-IN`), Hindi (`hi-IN`), and Telugu (`te-IN`).
- **Two-Way Voice & Text Interaction**: Speaks AI questions aloud, captures spoken answers via Web Speech API or optional server-side cloud STT, and provides full text input as a fallback at any time.
- **Voice Playback Controls**: Start/Stop microphone, Replay AI voice (`Repeat`), Stop speaking, Mute/Unmute, and real-time status indicators (`idle`, `speaking`, `replaying`, `finished`, `stopped`, `listening`, `processing`, `error`).
- **7-Step Profile Questionnaire & Scheme Matching**: Collects intent, name, age, state/district, occupation, household income, and cultivable land details (for farmers) and matches against verified scheme criteria with localized explanations, required documents, and official links.
- **Server-Side Speech Middleware (`server/speechPlugin.ts`)**: Registered in `vite.config.ts` for both `vite` dev and `vite preview` servers:
  - `GET /api/speech/capabilities`
  - `POST /api/tts`
  - `POST /api/stt`

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite 7, Tailwind CSS, Lucide icons
- **Speech**: Browser Web Speech API (`SpeechSynthesis` & `SpeechRecognition`), plus optional server-side Azure AI Speech or Google Cloud Speech middleware
- **Testing**: Vitest, ESLint, TypeScript (`tsc`)

---

## Run with Docker (Recommended for Submission)

No cloud API keys are required to build or start the container.

```bash
docker compose up --build
```

Once running, open:

- **Application**: http://localhost:3000
- **Speech capabilities health endpoint**: http://localhost:3000/api/speech/capabilities

To stop the container:

```bash
docker compose down
```

### Optional: Enable Cloud Speech Credentials with Docker

If your browser/OS lacks built-in TTS voices for Tamil (`ta-IN`), Malayalam (`ml-IN`), or Telugu (`te-IN`), you can configure optional server-side speech credentials at runtime:

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Add either **Azure AI Speech** or **Google Cloud Speech** credentials in `.env`:
   ```env
   # Option 1: Azure AI Speech
   AZURE_SPEECH_KEY=your_azure_speech_key
   AZURE_SPEECH_REGION=centralindia

   # Option 2: Google Cloud Speech
   GOOGLE_SPEECH_API_KEY=your_google_cloud_api_key
   ```
3. Start the container:
   ```bash
   docker compose up --build
   ```

> **Security Note**: Credentials in `.env` are passed only as runtime environment variables to the Vite preview server middleware (`server/speechPlugin.ts`). They are never baked into the Docker image or bundled into frontend assets. Never commit `.env` to version control.

---

## Run Locally (Without Docker)

### Prerequisites

- Node.js 20+ and npm

### Commands

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

### Production Build & Preview Locally

```bash
npm run build
npx vite preview --host 0.0.0.0 --port 3000
```

Open http://localhost:3000.

### Verification Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```
