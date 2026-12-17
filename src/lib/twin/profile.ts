export const PROFILE = `# Filip Drblík – Full-stack Developer (TypeScript · React · Next.js)

## Contact and availability
- Location: Slovakia. Open to remote work and relocation.
- Email: drblikfilip@gmail.com
- GitHub: https://github.com/sky1407

## Profile
Full-stack developer working in TypeScript, React and Next.js, with 9 months on a production SaaS product and backend work in a CTO-reviewed team codebase. Takes features from task to production, measures before optimising (a PostGIS query from 575 ms to 19 ms) and integrates LLM APIs with retries and provider failover. Picks up new stacks fast: learned PHP to build an interactive cadastral map.

## Skills
- Languages: TypeScript, JavaScript (ES6+), Python, SQL, HTML5, CSS3, C
- Frontend: React 19, Next.js, Tailwind CSS, Shadcn UI, TanStack Query, React Hook Form
- Backend: Node.js, Express, REST APIs, Zod, background jobs (BullMQ, pg-boss)
- Databases: PostgreSQL, PostGIS, Prisma, Drizzle, SQLite
- AI: LLM API integration (Gemini, Groq) with retries and provider failover; LLM-as-a-judge evaluation, structured JSON output, local models (Ollama); AI-assisted development (Claude Code)
- Tools: Git, GitHub Actions, Docker, Vitest, Vercel
- Spoken languages: Slovak (native), English (B2)

## Experience
### Frontend Developer – Sustainova (02/2026 – 10/2026, part-time)
Production ESG reporting SaaS.
- Took responsive screens from task to production release in Next.js 15, React 19, TypeScript and Tailwind CSS (Shadcn UI).
- Built validated data-entry forms (React Hook Form + Zod) and server-state fetching and caching with TanStack Query.
- Shipped bug fixes and UI improvements in a product team through feature branches, pull requests and code review.

### Backend Developer – Signal Engine (07/2026, team project)
B2B lead-generation product.
- 9 merged pull requests, most reviewed by the CTO (TypeScript, Drizzle, pg-boss, Vitest).
- Built job-data sources (Adzuna, RSS, Google CSE), company deduplication (domain upsert + fuzzy name match) and enrichment and lead-scoring worker jobs.

## Projects
### Viagem Parcely – cadastral map
GitHub: https://github.com/sky1407/viagem-parcely · Live demo: https://viagem-parcely.onrender.com
Stack: PHP 8, PostgreSQL, PostGIS, MapLibre GL JS, JavaScript, PHPUnit, Docker.
- Interactive map of all 271,995 parcels of a Czech district; streaming XML import of 111 municipalities in under a minute.
- Vector tiles straight from PostGIS with a disk cache: 20–160 ms when generated, 2–3 ms when cached.
- Found bottlenecks by measuring: one query from 575 ms to 19 ms, import memory peak from over 128 MB to 6 MB, in a framework-free PHP backend.

### FinanceTrack – personal finance tracker
GitHub: https://github.com/sky1407/financetrack · Live demo: https://financetrack-lemon.vercel.app/login?demo=1
Stack: React 19, TypeScript, Express, Prisma, PostgreSQL, BullMQ, Redis, Vitest.
- Accounts, budgets and charts with a typed REST API, JWT in httpOnly cookies and Zod validation.
- Bank statement import in a background queue with retries; re-importing a file creates no duplicates.

### Fyzio Asistent – AI assistant for physiotherapists
GitHub: https://github.com/sky1407/fyzio-asistent · Live demo: https://fyzio-asistent.vercel.app
Stack: Next.js 16, React 19, TypeScript, PostgreSQL, Gemini API, Zod, Vitest.
- Multi-user app with invite-only registration; every database query is scoped to the signed-in user, verified with two-account end-to-end tests.
- Streaming AI assistant (Gemini with Groq fallback) drafts rehabilitation plans; patient names and contact details are redacted before they reach the model.
- CSV import with per-row validation and preview, CSV/JSON export, installable as a PWA; 93 unit tests.

### Eshop Clothes – clothing e-commerce store
GitHub: https://github.com/sky1407/eshop-clothes · Live demo: https://eshop-clothes.vercel.app
Stack: React 19, TypeScript, Redux Toolkit, redux-saga, Firebase, Stripe, Vite, Vitest.
- Full e-commerce flow: TypeScript, Redux Toolkit with sagas, Firebase Auth and Firestore; Stripe payments priced on the server, 59 tests.

### Digital Twin – this chat
Next.js 16 app that answers questions about Filip from his CV, streaming from Groq with Gemini fallback, with per-IP rate limiting.

## Education
Secondary School of Transport, Trenčín (2007 – 2011), Maturita exam.

## Outside work
- Loves learning: currently taking courses on building AI agents and on the C programming language, and turns what he learns into working apps.
- His favourite way to switch off is riding his motorbike.
`;
