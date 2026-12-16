# JRILICENSE Intelligence

A responsive cognitive-reasoning assessment prototype for web, Android and iOS.

## Current prototype
- **Shape sequence reasoning:** identify the next shape in a visual sequence.
- **Matrix reasoning:** complete a 3×3 grid by discovering the row and column transformations.
- **Five difficulty levels** for both puzzle families.
- **Fixed progression** and **adaptive difficulty** assessment modes.
- Ten-question sessions with response-time tracking, accuracy summary and per-question review.
- Responsive React + TypeScript web interface.
- Shared TypeScript puzzle engine intended for reuse by the React Native Android/iOS client.

## Run locally
Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open the local Vite URL printed in the terminal.

## Tests and build
```bash
npm test
npm run typecheck
npm run build
```

The test suite checks deterministic puzzle generation, answer-choice integrity, matrix completion cells and adaptive difficulty boundaries.

## Important assessment note
This is an educational/research prototype, not a clinically validated IQ test. Scores describe performance on these tasks only. Do not use them for diagnosis, hiring, school placement or claims about a person's innate intelligence. Credible IQ claims require independent psychometric validation and representative norming.

## Roadmap
1. Add spatial rotation, memory, numerical and deductive reasoning families.
2. Add a React Native mobile client using the same engine.
3. Add secure server-side sessions, consent, persistence and age-aware safeguards.
4. Pilot and psychometrically validate item banks before norm-referenced reporting.
