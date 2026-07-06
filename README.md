# Parallel Earth

Generate a fictional parallel universe from a short premise. No database — worlds live in your browser session only.

## Setup

```bash
npm install
cp .env.example .env.local
# Add your OPENAI_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy

Push to GitHub and import on [Vercel](https://vercel.com). Set `OPENAI_API_KEY` in environment variables.

## Flow

1. Enter a premise on the cinematic landing screen
2. Click **Open Portal**
3. OpenAI generates a complete parallel world (JSON)
4. View the encyclopedia/newspaper dossier at `/world/preview`

> All content is fictional AI satire.
