# JRILICENSE Intelligence

A responsive cognitive-reasoning assessment prototype for web, Android and iOS.

## Current milestone
- Working shape-sequence puzzle engine with five difficulty levels.
- Fixed-length and adaptive assessment modes.
- Visual shape rendering, answer selection, timer, progress and results summary.
- Shared TypeScript engine designed to be reused by web and React Native clients.

## Run locally
Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open the local Vite URL printed in the terminal.

## Important assessment note
This is an educational/research prototype, not a clinically validated IQ test. Scores describe performance on these tasks only. Do not use them for diagnosis, hiring, school placement or claims about a person's innate intelligence. Credible IQ claims require independent psychometric validation and representative norming.

## Roadmap
1. Expand the shared puzzle engine (matrix, spatial, memory and deduction).
2. Add React Native mobile client using the same engine.
3. Add secure server-side sessions, consent, persistence and age-aware safeguards.
4. Pilot and psychometrically validate item banks before norm-referenced reporting.
