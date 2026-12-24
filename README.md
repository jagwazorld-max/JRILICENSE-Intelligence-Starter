# JRILICENSE Intelligence

A responsive cognitive-reasoning assessment prototype for web, Android and iOS.

## Current prototype
- **Shape sequence reasoning:** identify the next shape in a visual sequence.
- **Matrix reasoning:** complete a 3×3 grid by discovering the row and column transformations.
- **Spatial rotation:** mentally rotate a reference triangle and select the matching orientation.
- **Working memory:** briefly memorise a sequence of symbols, then identify its exact order from four choices.
- **Numerical reasoning:** continue arithmetic and geometric sequences, then solve alternating-operation patterns with four numeric choices.
- **Deductive reasoning:** evaluate syllogisms, conditional statements and necessary conclusions using only the supplied premises.
- **Verbal intelligence:** practise vocabulary, antonyms, analogies, word relationships and evidence-based reading comprehension across five difficulty levels.
- **Processing speed:** practise rapid target scanning, same/different comparisons, symbol counting, odd-one-out detection and rapid matching across five levels. Response times are recorded for review; this prototype is not a standardised speed test.
- **Attention intelligence:** practise selective search, sustained vigilance, divided attention, visual tracking and distraction control across five difficulty levels.
- **Systems intelligence:** practise end-to-end systems thinking, causal analysis and confounding, reinforcing and balancing feedback loops, bottleneck identification from stage capacities, and dependency-aware planning. Scenarios make relationships, constraints and assumptions explicit; explanations show why an isolated fix can fail to improve the whole system.
- **Decision intelligence:** practise risk assessment, strategic planning, resource allocation under constraints, trade-off analysis and probability-based choices. Scenarios make goals, budgets and assumptions explicit; expected-value questions distinguish average outcomes from guaranteed results. This is educational decision practice, not personalised financial advice.
- **Scientific and research intelligence:** practise scientific reasoning, testable hypothesis formation, controlled experimental design, cautious statistical interpretation and critical evidence evaluation across five difficulty levels. Scenarios emphasise the limits of observations, sampling and causal claims; this is educational practice, not professional research certification.
- **Metacognitive intelligence:** practise self-monitoring, strategy selection, error detection and learning adaptation through structured scenarios. Participants rate confidence before submitting each answer; a session-level Brier score describes the alignment between confidence bands and observed correctness. This short-session measure is descriptive, not a validated psychometric result.
- **Creative intelligence:** practise divergent-thinking choices, flexible strategy changes, originality under practical conditions, constraint-based design and conceptual association across five challenge levels. These multiple-choice exercises evaluate selected creative problem-solving strategies; they do not fully measure open-ended creativity or originality of a person's own work.
- **Social and emotional reasoning:** explore emotion recognition, perspective-taking, social reasoning, conflict resolution and interpretation of social cues through scenario-based questions. These tasks assess responses to written situations, not personality, mental health or a validated emotional-intelligence score.
- **Abstract intelligence:** discover non-verbal symbol rules through shape cycles, quantity changes, alternation, step patterns and combined transformations across five difficulty levels.
- Five difficulty levels for sequence, matrix, numerical and deductive generators, with fixed and adaptive session modes. Numerical difficulty progresses from arithmetic to geometric and alternating-operation patterns. Spatial rotation currently uses a four-orientation item format. Working-memory sequence length grows from four to eight symbols across difficulty levels.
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

The test suite checks deterministic puzzle generation, answer-choice integrity, matrix completion cells, spatial orientation choices, working-memory sequence integrity, numerical answer-choice integrity and progression rules, verbal item integrity and skill coverage, abstract pattern answer integrity and deterministic generation, processing-speed choice integrity and task coverage, attention choice integrity and task coverage, social-emotional scenario integrity and skill coverage, creative challenge integrity and skill coverage, metacognitive scenario coverage and confidence-calibration scoring, scientific-research answer integrity and skill coverage, decision-scenario choice integrity, skill coverage and calculation checks, systems-scenario choice integrity, causal and feedback-loop logic, bottleneck calculations and dependency coverage, and adaptive difficulty boundaries.

## Important assessment note
This is an educational/research prototype, not a clinically validated IQ test. Scores describe performance on these tasks only. Do not use them for diagnosis, hiring, school placement or claims about a person's innate intelligence. Credible IQ claims require independent psychometric validation and representative norming.

## Roadmap
1. Expand every reasoning family into larger, independently reviewed item banks and validate age, language and cultural fairness.
2. Add a React Native mobile client using the same engine.
3. Add secure server-side sessions, consent, persistence and age-aware safeguards.
4. Pilot and psychometrically validate item banks before norm-referenced reporting.
