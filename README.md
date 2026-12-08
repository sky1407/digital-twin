# Digital Twin – Filip Drblík

An AI chat that answers recruiters' questions about me, grounded only in my CV.

## Features

- Streams answers from **Gemini** with automatic failover to **Groq** (model fallback list, retries on 404/429/5xx, 25 s timeout).
- Answers only from a curated profile (`src/lib/twin/profile.ts`); unknown facts are declined with a pointer to email.
- Prompt rules against off-topic tasks and prompt injection; no phone number is ever shared.
- Request validation with Zod (role whitelist, message length and history caps).
- Per-visitor rate limit (20 messages / 10 min) and a global daily cap (500 messages).
- Plain-text rendering with safe link and bold formatting — no HTML from the model is ever injected.
- Unit tests with Vitest for SSE parsers, provider failover, rate limiting, validation and formatting.

## Stack

Next.js 16 (App Router, route handler streaming), React 19, TypeScript (strict), Tailwind CSS 4, Zod 4, Vitest.
No AI SDKs — the Gemini and OpenAI-compatible (Groq) APIs are called with `fetch` and parsed from SSE.

## Getting started

```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY and GROQ_API_KEY
npm run dev
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm test` | Unit tests |
| `npm run lint` | ESLint |
| `npm run typecheck` | Route types + `tsc --noEmit` |

## Limitations

The rate limiter is in memory, so on serverless hosting each instance keeps its own counters. A shared store (for example Postgres or Redis) is the next step.
