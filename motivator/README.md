## Motivational Story Studio

Generate motivational video explainers that match your story in a single click. The app breaks a long-form story into cinematic scenes, paints each with Leonardo.ai, produces narration with TTSMaker, stitches everything in Pika Labs, and archives the final MP4 in Firebase Storage.

### Prerequisites

- Node.js 18+
- npm 9+
- Accounts + API keys for:
  - OpenAI (`OPENAI_API_KEY`, optional `OPENAI_MODEL`)
  - Leonardo.ai (`LEONARDO_API_KEY`, optional `LEONARDO_MODEL_ID`)
  - TTSMaker (`TTSMAKER_API_KEY`, optional voice IDs & format)
  - Pika Labs (`PIKA_API_KEY`)
  - Firebase service account with Storage bucket (`FIREBASE_SERVICE_ACCOUNT`, `FIREBASE_STORAGE_BUCKET`)

Copy `.env.example` to `.env.local` and fill in credentials:

```bash
cp .env.example .env.local
# update values inside .env.local
```

### Install & Run

```bash
npm install
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm start
```

### How It Works

1. **Summarize scenes** — `src/lib/openai.ts` uses `chat.completions` to map the story into 3–5 structured scenes.
2. **Generate artwork** — `src/lib/leonardo.ts` queues and polls Leonardo.ai until each scene delivers an image URL.
3. **Create narration** — `src/lib/ttsmaker.ts` requests an inspirational voice-over with TTSMaker, falling back to OpenAI TTS if needed.
4. **Assemble video** — `src/lib/pika.ts` sends a storyboard + narration to Pika Labs, downloads the rendered clip, and returns its buffer.
5. **Persist assets** — `src/lib/firebase.ts` uploads audio/videos to Firebase Storage and exposes secure download URLs.

### API Endpoint

`POST /api/generate` with JSON body:

```json
{
  "story": "Your motivational narrative (80+ chars)",
  "language": "en" // or "hi"
}
```

Response includes the hosted `videoUrl`, scene data, source images, and voice-over transcript.

### Deployment

Once `.env.production` is populated with production secrets:

```bash
npm run build
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-40eb605f
```
