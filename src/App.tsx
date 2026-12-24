import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Brain, Check, Clock3, RotateCcw, Sparkles, Target, Zap } from "lucide-react";
import {
  calculateSummary,
  calculateConfidenceBrierScore,
  makeMatrixPuzzle,
  makeDeductivePuzzle,
  makeNumericalPuzzle,
  makeSequencePuzzle,
  makeSpatialPuzzle,
  makeWorkingMemoryPuzzle,
  makeVerbalPuzzle,
  makeAbstractPuzzle,
  makeProcessingSpeedPuzzle,
  makeAttentionPuzzle,
  makeSocialEmotionalPuzzle,
  makeCreativePuzzle,
  makeMetacognitivePuzzle,
  makeScientificResearchPuzzle,
  makeDecisionPuzzle,
  makeSystemsPuzzle,
  nextAdaptiveDifficulty,
  type Difficulty,
  type Puzzle,
  type PuzzleFamily,
  type ResponseRecord,
  type Shape,
  type TestMode
} from "./engine";

const QUESTION_COUNT = 10;

function ShapeArt({ shape, muted = false }: { shape: Shape; muted?: boolean }) {
  const common = {
    fill: muted ? "#66738f" : "url(#shapeFill)",
    stroke: muted ? "#8592ad" : "#a9baff",
    strokeWidth: 2.5,
    strokeLinejoin: "round" as const
  };

  return (
    <svg viewBox="0 0 100 100" className="shape-art" role="img" aria-label={shape}>
      <defs>
        <linearGradient id="shapeFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#b8c7ff" />
          <stop offset="100%" stopColor="#7488ef" />
        </linearGradient>
      </defs>
      {shape === "circle" && <circle cx="50" cy="50" r="29" {...common} />}
      {shape === "triangle" && <polygon points="50,17 83,78 17,78" {...common} />}
      {shape === "square" && <rect x="22" y="22" width="56" height="56" rx="5" {...common} />}
      {shape === "diamond" && <polygon points="50,13 86,50 50,87 14,50" {...common} />}
      {shape === "hexagon" && <polygon points="31,17 69,17 88,50 69,83 31,83 12,50" {...common} />}
    </svg>
  );
}

function makePuzzle(family: PuzzleFamily, difficulty: Difficulty, index: number): Puzzle {
  const seed = Date.now() + index * 7919 + Math.floor(Math.random() * 100000);
  if (family === "matrix") return makeMatrixPuzzle(difficulty, seed);
  if (family === "spatial") return makeSpatialPuzzle(difficulty, seed);
  if (family === "working-memory") return makeWorkingMemoryPuzzle(difficulty, seed);
  if (family === "numerical") return makeNumericalPuzzle(difficulty, seed);
  if (family === "deductive") return makeDeductivePuzzle(difficulty, seed);
  if (family === "verbal") return makeVerbalPuzzle(difficulty, seed);
  if (family === "abstract") return makeAbstractPuzzle(difficulty, seed);
  if (family === "processing-speed") return makeProcessingSpeedPuzzle(difficulty, seed);
  if (family === "attention") return makeAttentionPuzzle(difficulty, seed);
  if (family === "social-emotional") return makeSocialEmotionalPuzzle(difficulty, seed);
  if (family === "creative") return makeCreativePuzzle(difficulty, seed);
  if (family === "metacognitive") return makeMetacognitivePuzzle(difficulty, seed);
  if (family === "scientific-research") return makeScientificResearchPuzzle(difficulty, seed);
  if (family === "decision") return makeDecisionPuzzle(difficulty, seed);
  if (family === "systems") return makeSystemsPuzzle(difficulty, seed);
  return makeSequencePuzzle(difficulty, seed);
}

export default function App() {
  const [mode, setMode] = useState<TestMode>("adaptive");
  const [family, setFamily] = useState<PuzzleFamily>("sequence");
  const [screen, setScreen] = useState<"home" | "test" | "results">("home");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [difficulty, setDifficulty] = useState<Difficulty>(1);
  const [puzzle, setPuzzle] = useState<Puzzle>(() => makePuzzle("sequence", 1, 0));
  const [selected, setSelected] = useState<Shape | number | string | null>(null);
  const [confidenceLevel, setConfidenceLevel] = useState<1 | 2 | 3 | 4 | null>(null);
  const [records, setRecords] = useState<ResponseRecord[]>([]);
  const [startedAt, setStartedAt] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [showMemoryStimulus, setShowMemoryStimulus] = useState(false);

  useEffect(() => {
    if (screen !== "test") return;
    const timer = window.setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, [screen, startedAt, questionIndex]);

  useEffect(() => {
    if (screen !== "test" || family !== "working-memory" || !showMemoryStimulus) return;
    const revealTimer = window.setTimeout(() => setShowMemoryStimulus(false), 3500);
    return () => window.clearTimeout(revealTimer);
  }, [screen, family, questionIndex, showMemoryStimulus]);

  const summary = useMemo(() => calculateSummary(records), [records]);
  const confidenceBrierScore = useMemo(() => calculateConfidenceBrierScore(records), [records]);
  const progress = screen === "results" ? 100 : (questionIndex / QUESTION_COUNT) * 100;

  function startTest(selectedMode: TestMode, selectedFamily: PuzzleFamily) {
    setMode(selectedMode);
    setFamily(selectedFamily);
    setScreen("test");
    setQuestionIndex(0);
    setDifficulty(1);
    setRecords([]);
    setSelected(null);
    setConfidenceLevel(null);
    setPuzzle(makePuzzle(selectedFamily, 1, 0));
    setShowMemoryStimulus(selectedFamily === "working-memory");
    setStartedAt(Date.now());
    setSeconds(0);
  }

  function submitAnswer() {
    if (selected === null || (family === "metacognitive" && confidenceLevel === null)) return;
    const elapsedMs = Math.max(0, Date.now() - startedAt);
    const correct = puzzle.family === "working-memory"
      ? selected === puzzle.answer.join("|")
      : selected === puzzle.answer;
    const nextRecords = [...records, {
      correct,
      elapsedMs,
      difficulty: puzzle.difficulty,
      family: puzzle.family,
      ...(family === "metacognitive" && confidenceLevel !== null ? { confidenceLevel } : {})
    }];
    setRecords(nextRecords);

    if (questionIndex + 1 >= QUESTION_COUNT) {
      setScreen("results");
      return;
    }

    const nextDifficulty = mode === "adaptive"
      ? nextAdaptiveDifficulty(difficulty, nextRecords.map((record) => record.correct))
      : (Math.min(5, Math.floor((questionIndex + 1) / 2) + 1) as Difficulty);

    setDifficulty(nextDifficulty);
    setQuestionIndex((value) => value + 1);
    setPuzzle(makePuzzle(family, nextDifficulty, questionIndex + 1));
    setShowMemoryStimulus(family === "working-memory");
    setSelected(null);
    setConfidenceLevel(null);
    setStartedAt(Date.now());
    setSeconds(0);
  }

  function restart() {
    setScreen("home");
    setSelected(null);
    setRecords([]);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); restart(); }}>
          <span className="brand-mark"><Brain size={21} /></span>
          <span>JRILICENSE <b>INTELLIGENCE</b></span>
        </a>
        <div className="topbar-right"><span className="status-dot" /> COGNITIVE LAB <span className="version">BETA 0.2</span></div>
      </header>

      {screen === "home" && (
        <section className="hero-layout">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={14} /> THINK BEYOND THE OBVIOUS</div>
            <h1>Discover how<br /><span>your mind</span> finds patterns.</h1>
            <p className="hero-description">Explore visual sequences, recognise hidden relationships and solve unfamiliar challenges. Start with a short reasoning assessment.</p>
            <div className="feature-row">
              <div><Target size={17} /><span>10 questions</span></div>
              <div><Clock3 size={17} /><span>About 4 minutes</span></div>
              <div><Zap size={17} /><span>Adaptive option</span></div>
            </div>
            <div className="mode-panel">
              <div className="mode-heading">CHOOSE A REASONING CHALLENGE</div>
              <button className="mode-card" onClick={() => startTest("adaptive", "sequence")}>
                <span className="mode-icon purple"><Zap size={19} /></span>
                <span className="mode-text"><b>Adaptive · Shape sequences</b><small>Difficulty responds to your recent answers.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "sequence")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Shape sequences</b><small>Everyone follows the same difficulty ladder.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("adaptive", "matrix")}>
                <span className="mode-icon purple"><Zap size={19} /></span>
                <span className="mode-text"><b>Adaptive · Matrix reasoning</b><small>Discover the rule in a 3×3 shape grid.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "matrix")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Matrix reasoning</b><small>Progress through a consistent level ladder.</small></span>
                <ArrowRight size={19} />
              </button>              <button className="mode-card" onClick={() => startTest("adaptive", "spatial")}>
                <span className="mode-icon purple"><Zap size={19} /></span>
                <span className="mode-text"><b>Adaptive · Spatial rotation</b><small>Mentally rotate shapes and match their orientation.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "spatial")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Spatial rotation</b><small>Practice visualisation at a steady difficulty.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("adaptive", "numerical")}>
                <span className="mode-icon purple"><Zap size={19} /></span>
                <span className="mode-text"><b>Adaptive · Numerical reasoning</b><small>Decode number patterns and changing rules.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "numerical")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Numerical reasoning</b><small>Progress through number challenges steadily.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("adaptive", "deductive")}>
                <span className="mode-icon purple"><Zap size={19} /></span>
                <span className="mode-text"><b>Adaptive · Deductive reasoning</b><small>Test conclusions, conditions and logical rules.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "deductive")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Deductive reasoning</b><small>Work through structured logic challenges.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("adaptive", "working-memory")}>
                <span className="mode-icon purple"><Zap size={19} /></span>
                <span className="mode-text"><b>Adaptive · Working memory</b><small>Memorise symbols, then recall their exact order.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "working-memory")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Working memory</b><small>Train recall with a steady difficulty progression.</small></span>
                <ArrowRight size={19} />
              </button>

              <button className="mode-card" onClick={() => startTest("adaptive", "verbal")}>
                <span className="mode-icon purple"><Zap size={19} /></span>
                <span className="mode-text"><b>Adaptive · Verbal intelligence</b><small>Explore vocabulary, analogies and comprehension.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "verbal")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Verbal intelligence</b><small>Build language reasoning through a steady level ladder.</small></span>
                <ArrowRight size={19} />
              </button>
            </div>

              <button className="mode-card" onClick={() => startTest("adaptive", "abstract")}>
                <span className="mode-icon purple"><Zap size={19} /></span>
                <span className="mode-text"><b>Adaptive · Abstract intelligence</b><small>Discover unfamiliar visual rules and symbol patterns.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "abstract")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Abstract intelligence</b><small>Progress through non-verbal pattern challenges.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("adaptive", "processing-speed")}>
                <span className="mode-icon purple"><Zap size={19} /></span>
                <span className="mode-text"><b>Adaptive · Processing speed</b><small>Scan, compare and identify visual targets quickly.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "processing-speed")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Processing speed</b><small>Practise rapid visual decisions at a steady pace.</small></span>
                <ArrowRight size={19} />
              </button>

              <button className="mode-card" onClick={() => startTest("adaptive", "attention")}>
                <span className="mode-icon purple"><Zap size={19} /></span>
                <span className="mode-text"><b>Adaptive · Attention intelligence</b><small>Train focus, target detection and visual tracking.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "attention")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Attention intelligence</b><small>Explore selective, sustained and divided attention.</small></span>
                <ArrowRight size={19} />
              </button>

              <button className="mode-card" onClick={() => startTest("adaptive", "social-emotional")}>
                <span className="mode-icon purple"><Brain size={19} /></span>
                <span className="mode-text"><b>Adaptive · Social & emotional reasoning</b><small>Explore emotion cues, perspective and constructive responses.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "social-emotional")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Social & emotional reasoning</b><small>Work through five practical social scenarios.</small></span>
                <ArrowRight size={19} />
              </button>

              <button className="mode-card" onClick={() => startTest("adaptive", "creative")}>
                <span className="mode-icon purple"><Sparkles size={19} /></span>
                <span className="mode-text"><b>Adaptive · Creative intelligence</b><small>Explore originality, flexible thinking and inventive solutions.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "creative")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Creative intelligence</b><small>Work through five creative problem-solving challenges.</small></span>
                <ArrowRight size={19} />
              </button>

              <button className="mode-card" onClick={() => startTest("adaptive", "metacognitive")}>
                <span className="mode-icon purple"><Brain size={19} /></span>
                <span className="mode-text"><b>Adaptive · Metacognitive intelligence</b><small>Practise self-checking, strategy choice and learning adaptation.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "metacognitive")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Metacognitive intelligence</b><small>Review your thinking and compare confidence with accuracy.</small></span>
                <ArrowRight size={19} />
              </button>

              <button className="mode-card" onClick={() => startTest("adaptive", "scientific-research")}>
                <span className="mode-icon purple"><Brain size={19} /></span>
                <span className="mode-text"><b>Adaptive · Scientific & research intelligence</b><small>Explore hypotheses, experiments, data and evidence.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "scientific-research")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Scientific & research intelligence</b><small>Work through five evidence-based research challenges.</small></span>
                <ArrowRight size={19} />
              </button>

              <button className="mode-card" onClick={() => startTest("adaptive", "decision")}>
                <span className="mode-icon purple"><Brain size={19} /></span>
                <span className="mode-text"><b>Adaptive · Decision intelligence</b><small>Explore risk, planning, resources, trade-offs and probability.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "decision")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Decision intelligence</b><small>Practise five structured decision-making challenges.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("adaptive", "systems")}>
                <span className="mode-icon purple"><Brain size={19} /></span>
                <span className="mode-text"><b>Adaptive · Systems intelligence</b><small>Explore connected systems, causes, feedback and bottlenecks.</small></span>
                <ArrowRight size={19} />
              </button>
              <button className="mode-card" onClick={() => startTest("fixed", "systems")}>
                <span className="mode-icon blue"><Target size={19} /></span>
                <span className="mode-text"><b>Fixed · Systems intelligence</b><small>Practise five systems-thinking challenges.</small></span>
                <ArrowRight size={19} />
              </button>
            <p className="privacy-note">No account required for this prototype. Your session stays in this browser.</p>
          </div>
          <div className="hero-visual">
            <div className="visual-glow" />
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="floating-tag tag-top"><span className="tag-dot" /> PATTERN DETECTED</div>
            <div className="visual-card">
              <div className="visual-card-top"><span>SEQUENCE STUDY</span><span>01 / 05</span></div>
              <div className="visual-sequence">
                {(["circle", "triangle", "square", "diamond"] as Shape[]).map((shape, index) => (
                  <div className="mini-shape" key={shape}><ShapeArt shape={shape} />{index < 3 && <span className="sequence-arrow">→</span>}</div>
                ))}
                <div className="mini-shape missing"><span>?</span></div>
              </div>
              <div className="visual-rule"><span className="rule-line" /> FIND THE NEXT FORM</div>
            </div>
            <div className="floating-tag tag-bottom"><span className="sparkle-dot">✦</span> REASONING IN MOTION</div>
            <div className="visual-caption">Every pattern has a story.<br /><b>Can you discover its rule?</b></div>
          </div>
        </section>
      )}

      {screen === "test" && (
        <section className="test-layout">
          <div className="test-header">
            <div><div className="eyebrow">{family === "matrix" ? "MATRIX REASONING / ROUND 01" : family === "spatial" ? "SPATIAL REASONING / ROUND 01" : family === "working-memory" ? "WORKING MEMORY / ROUND 01" : family === "numerical" ? "NUMERICAL REASONING / ROUND 01" : family === "deductive" ? "DEDUCTIVE REASONING / ROUND 01" : family === "verbal" ? "VERBAL INTELLIGENCE / ROUND 01" : family === "abstract" ? "ABSTRACT INTELLIGENCE / ROUND 01" : family === "processing-speed" ? "PROCESSING SPEED / ROUND 01" : family === "attention" ? "ATTENTION INTELLIGENCE / ROUND 01" : family === "social-emotional" ? "SOCIAL & EMOTIONAL REASONING / ROUND 01" : family === "creative" ? "CREATIVE INTELLIGENCE / ROUND 01" : family === "metacognitive" ? "METACOGNITIVE INTELLIGENCE / ROUND 01" : family === "scientific-research" ? "SCIENTIFIC & RESEARCH INTELLIGENCE / ROUND 01" : family === "systems" ? "SYSTEMS INTELLIGENCE / ROUND 01" : family === "decision" ? "DECISION INTELLIGENCE / ROUND 01" : "PATTERN RECOGNITION / ROUND 01"}</div><h2>{family === "matrix" ? "Complete the matrix." : family === "spatial" ? "Rotate it in your mind." : family === "working-memory" ? "Remember the sequence." : family === "numerical" ? "Find the missing number." : family === "deductive" ? "What follows logically?" : family === "verbal" ? "Read between the lines." : family === "abstract" ? "Discover the hidden rule." : family === "processing-speed" ? "See it. Decide. Respond." : family === "attention" ? "Focus on what matters." : family === "social-emotional" ? "Understand the situation." : family === "creative" ? "Find another way forward." : family === "metacognitive" ? "Think about your thinking." : family === "scientific-research" ? "Follow the evidence." : family === "systems" ? "See how the whole system works." : family === "decision" ? "Choose your next move." : "Find what comes next."}</h2></div>
            <div className="test-meta"><span><Clock3 size={15} /> {String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}</span><span>LEVEL {difficulty}</span></div>
          </div>
          <div className="progress-wrap"><div className="progress-label"><span>QUESTION {questionIndex + 1} OF {QUESTION_COUNT}</span><span>{Math.round(progress)}% COMPLETE</span></div><div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div></div>
          <div className="question-card">
            <div className="question-instruction">{family === "matrix" ? "Study how shapes change across each row and column. Which shape completes the grid?" : family === "spatial" ? "Imagine rotating the reference shape by the stated angle. Select the matching silhouette." : family === "working-memory" ? (showMemoryStimulus ? "Memorise these symbols in order. They will disappear shortly." : "Now reproduce the exact symbol sequence from memory.") : family === "numerical" ? "Study the number pattern and work out the rule. Which number comes next?" : family === "deductive" ? "Use only the information given. Choose the conclusion that must follow." : family === "verbal" ? "Read the prompt carefully, then choose the most accurate answer." : family === "abstract" ? "Study how the symbols change, identify the rule and select the next tile." : family === "processing-speed" ? "Work quickly but accurately. Scan the visual field and make the best decision." : family === "attention" ? "Stay focused on the relevant signals. Ignore distractions and follow the visual task carefully." : family === "social-emotional" ? "Consider the information in each scenario. Choose the response best supported by the situation." : family === "creative" ? "Read the brief and constraints carefully. Choose the most inventive solution that still works." : family === "metacognitive" ? "Inspect the problem, choose a useful thinking strategy, and reflect on your confidence." : family === "scientific-research" ? "Read the research scenario carefully. Choose the conclusion or method best supported by the evidence." : family === "systems" ? "Trace the relationships, feedback and constraints across the scenario. Choose the explanation that best fits the whole system." : family === "decision" ? "Read the goal, constraints and uncertainty carefully. Choose the option that best fits the stated priorities." : "Study the sequence carefully, then select the shape that should appear next."}</div>
            {puzzle.family === "systems" ? (
              <div className="systems-panel">
                <div className="systems-task-label">{puzzle.taskType.replace("-", " ").toUpperCase()}</div>
                <div className="systems-scenario">{puzzle.scenario}</div>
                <div className="systems-question">{puzzle.question}</div>
              </div>
            ) : puzzle.family === "decision" ? (
              <div className="decision-panel">
                <div className="decision-task-label">{puzzle.taskType.replace("-", " ").toUpperCase()}</div>
                <div className="decision-scenario">{puzzle.scenario}</div>
                <div className="decision-question">{puzzle.question}</div>
              </div>
            ) : puzzle.family === "scientific-research" ? (
              <div className="science-panel">
                <div className="science-task-label">{puzzle.taskType.replace("-", " ").toUpperCase()}</div>
                <div className="science-scenario">{puzzle.scenario}</div>
                <div className="science-question">{puzzle.question}</div>
              </div>
            ) : puzzle.family === "metacognitive" ? (
              <div className="metacognitive-panel">
                <div className="metacognitive-task-label">{puzzle.taskType.replace("-", " ").toUpperCase()}</div>
                <div className="metacognitive-brief">{puzzle.brief}</div>
                <div className="metacognitive-question">{puzzle.prompt}</div>
              </div>
            ) : puzzle.family === "creative" ? (
              <div className="creative-panel">
                <div className="creative-task-label">{puzzle.taskType.replace("-", " ").toUpperCase()}</div>
                <div className="creative-brief">{puzzle.brief}</div>
                <div className="creative-question">{puzzle.prompt}</div>
              </div>
            ) : puzzle.family === "social-emotional" ? (
              <div className="social-panel">
                <div className="social-task-label">{puzzle.taskType.replace("-", " ").toUpperCase()}</div>
                <div className="social-scenario">{puzzle.scenario}</div>
                <div className="social-question">{puzzle.question}</div>
              </div>
            ) : puzzle.family === "attention" ? (
              <div className="attention-panel">
                <div className="attention-task-label">{puzzle.taskType.replace("-", " ").toUpperCase()}</div>
                <div className="attention-prompt">{puzzle.prompt}</div>
                <div className={puzzle.taskType === "divided-attention" ? "attention-stimulus divided" : "attention-stimulus"} aria-label="Attention task symbols">
                  {puzzle.stimulus.map((symbol, index) => <span key={index} className={symbol === "│" ? "attention-divider" : ""}>{symbol}</span>)}
                </div>
                {puzzle.taskType === "visual-tracking" && <div className="attention-grid-hint">GRID CELLS: 1–25 · START AT THE GIVEN CELL</div>}
              </div>
            ) : puzzle.family === "processing-speed" ? (
              <div className="speed-panel">
                <div className="speed-task-label">{puzzle.taskType.replace("-", " ").toUpperCase()}</div>
                <div className="speed-prompt">{puzzle.prompt}</div>
                <div className="speed-stimulus" aria-label="Visual comparison field">{puzzle.stimulus.map((symbol, index) => <span key={index} className={symbol === "│" || symbol === "→" ? "speed-separator" : ""}>{symbol}</span>)}</div>
              </div>
            ) : puzzle.family === "verbal" ? (
              <div className="verbal-panel"><div className="verbal-skill">{puzzle.skill.replace("-", " ").toUpperCase()}</div><div className="verbal-prompt">{puzzle.prompt}</div><div className="deduction-question">{puzzle.question}</div></div>
            ) : puzzle.family === "abstract" ? (
              <div className="abstract-panel"><div className="abstract-sequence">{puzzle.sequence.map((tile, index) => <div className="abstract-tile" key={index}><span>{tile}</span><small>{String(index + 1).padStart(2, "0")}</small></div>)}<div className="abstract-tile abstract-missing"><span>?</span><small>NEXT</small></div></div><div className="abstract-hint">VISUAL PATTERN · {puzzle.patternType.replace("-", " ").toUpperCase()}</div></div>
            ) : puzzle.family === "deductive" ? (
              <div className="deduction-panel"><div className="deduction-premises">{puzzle.prompt}</div><div className="deduction-question">{puzzle.question}</div></div>
            ) : puzzle.family === "sequence" ? (
              <div className="sequence-board">
                {puzzle.sequence.map((shape, index) => <div className="sequence-cell" key={index}><ShapeArt shape={shape} /><span className="cell-index">0{index + 1}</span></div>)}
                <div className="sequence-cell missing-cell"><span className="question-mark">?</span><span className="cell-index">NEXT</span></div>
              </div>
            ) : puzzle.family === "matrix" ? (
              <div className="matrix-board" aria-label="Three by three reasoning matrix">
                {puzzle.cells.map((shape, index) => (
                  <div className={`matrix-cell ${shape === null ? "matrix-missing" : ""}`} key={index}>
                    {shape ? <ShapeArt shape={shape} /> : <span className="question-mark">?</span>}
                  </div>
                ))}
              </div>
            ) : puzzle.family === "numerical" ? (
              <div className="number-sequence" aria-label="Number pattern">
                {puzzle.sequence.map((number, index) => <div className="number-cell" key={index}><span>{number}</span><small>{String(index + 1).padStart(2, "0")}</small></div>)}
                <div className="number-cell number-missing"><span>?</span><small>NEXT</small></div>
              </div>
            ) : puzzle.family === "spatial" ? (
              <div className="spatial-stage">
                <div className="spatial-reference"><span className="spatial-label">REFERENCE</span><ShapeArt shape="triangle" /><span className="spatial-caption">Rotate {puzzle.rotation}° clockwise</span></div>
                <div className="spatial-arrow">→</div>
                <div className="spatial-target"><span className="spatial-label">TARGET ORIENTATION</span><span className="question-mark">?</span></div>
              </div>
            ) : null}
            {puzzle.family === "working-memory" && (
              <div className="memory-sequence" aria-live="polite">
                {showMemoryStimulus ? puzzle.sequence.map((shape, index) => <div className="memory-symbol" key={index}><ShapeArt shape={shape} /><span>{index + 1}</span></div>) : <div className="memory-hidden"><Brain size={28} /><span>Sequence hidden — recall it now</span></div>}
              </div>
            )}
            {puzzle.family !== "working-memory" && <div className="answer-label">{puzzle.family === "numerical" ? "CHOOSE THE NEXT NUMBER" : "SELECT YOUR ANSWER"}</div>}
            {puzzle.family === "working-memory" && !showMemoryStimulus && <div className="answer-label">REBUILD THE SEQUENCE</div>}
            {puzzle.family !== "working-memory" || !showMemoryStimulus ? <div className={family === "working-memory" ? "choices-grid memory-choices-grid" : "choices-grid"}>
              {puzzle.family === "working-memory" ? (
                puzzle.choices.map((option, optionIndex) => {
                  const key = option.join("|");
                  return <button key={key} className={`choice-button memory-choice ${selected === key ? "selected" : ""}`} onClick={() => setSelected(key)} aria-pressed={selected === key}>
                    <div className="memory-choice-sequence">{option.map((shape, index) => <ShapeArt key={index} shape={shape} />)}</div>
                    <span>Sequence {optionIndex + 1}</span>
                    {selected === key && <Check className="choice-check" size={16} />}
                  </button>;
                })
              ) : puzzle.family === "systems" ? (
                puzzle.choices.map((option, optionIndex) => <button key={option} className={"choice-button deduction-choice " + (selected === option ? "selected" : "")} onClick={() => setSelected(option)} aria-pressed={selected === option}><span className="deduction-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{selected === option && <Check className="choice-check" size={16} />}</button>)
              ) : puzzle.family === "decision" ? (
                puzzle.choices.map((option, optionIndex) => <button key={option} className={"choice-button deduction-choice " + (selected === option ? "selected" : "")} onClick={() => setSelected(option)} aria-pressed={selected === option}><span className="deduction-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{selected === option && <Check className="choice-check" size={16} />}</button>)
              ) : puzzle.family === "scientific-research" ? (
                puzzle.choices.map((option, optionIndex) => <button key={option} className={"choice-button deduction-choice " + (selected === option ? "selected" : "")} onClick={() => setSelected(option)} aria-pressed={selected === option}><span className="deduction-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{selected === option && <Check className="choice-check" size={16} />}</button>)
              ) : puzzle.family === "metacognitive" ? (
                puzzle.choices.map((option, optionIndex) => <button key={option} className={"choice-button deduction-choice " + (selected === option ? "selected" : "")} onClick={() => setSelected(option)} aria-pressed={selected === option}><span className="deduction-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{selected === option && <Check className="choice-check" size={16} />}</button>)
              ) : puzzle.family === "creative" ? (
                puzzle.choices.map((option, optionIndex) => <button key={option} className={"choice-button deduction-choice " + (selected === option ? "selected" : "")} onClick={() => setSelected(option)} aria-pressed={selected === option}><span className="deduction-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{selected === option && <Check className="choice-check" size={16} />}</button>)
              ) : puzzle.family === "social-emotional" ? (
                puzzle.choices.map((option, optionIndex) => <button key={option} className={`choice-button deduction-choice ${selected === option ? "selected" : ""}`} onClick={() => setSelected(option)} aria-pressed={selected === option}><span className="deduction-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{selected === option && <Check className="choice-check" size={16} />}</button>)
              ) : puzzle.family === "attention" ? (
                puzzle.choices.map((option, optionIndex) => <button key={option} className={`choice-button deduction-choice ${selected === option ? "selected" : ""}`} onClick={() => setSelected(option)} aria-pressed={selected === option}><span className="deduction-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{selected === option && <Check className="choice-check" size={16} />}</button>)
              ) : puzzle.family === "processing-speed" ? (
                puzzle.choices.map((option, optionIndex) => <button key={option} className={`choice-button deduction-choice ${selected === option ? "selected" : ""}`} onClick={() => setSelected(option)} aria-pressed={selected === option}><span className="deduction-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{selected === option && <Check className="choice-check" size={16} />}</button>)
              ) : puzzle.family === "deductive" ? (
                puzzle.choices.map((option, optionIndex) => <button key={option} className={`choice-button deduction-choice ${selected === option ? "selected" : ""}`} onClick={() => setSelected(option)} aria-pressed={selected === option}><span className="deduction-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{selected === option && <Check className="choice-check" size={16} />}</button>)
              ) : puzzle.family === "abstract" ? (
                puzzle.choices.map((option, optionIndex) => <button key={option} className={`choice-button abstract-choice ${selected === option ? "selected" : ""}`} onClick={() => setSelected(option)} aria-pressed={selected === option}><span className="abstract-choice-symbol">{option}</span><span>Option {String.fromCharCode(65 + optionIndex)}</span>{selected === option && <Check className="choice-check" size={16} />}</button>)
              ) : puzzle.family === "verbal" ? (
                puzzle.choices.map((option, optionIndex) => <button key={option} className={`choice-button deduction-choice ${selected === option ? "selected" : ""}`} onClick={() => setSelected(option)} aria-pressed={selected === option}><span className="deduction-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{selected === option && <Check className="choice-check" size={16} />}</button>)
              ) : puzzle.family === "numerical" ? (
                puzzle.choices.map((number) => <button key={number} className={`choice-button number-choice ${selected === number ? "selected" : ""}`} onClick={() => setSelected(number)} aria-pressed={selected === number}><strong>{number}</strong>{selected === number && <Check className="choice-check" size={16} />}</button>)
              ) : puzzle.family === "spatial" ? (
                puzzle.choices.map((angle) => (
                  <button key={angle} className={`choice-button ${selected === angle ? "selected" : ""}`} onClick={() => setSelected(angle)} aria-pressed={selected === angle}>
                    <div style={{ transform: "rotate(" + angle + "deg)" }}><ShapeArt shape="triangle" /></div>
                    <span>{angle}° rotation</span>
                    {selected === angle && <Check className="choice-check" size={16} />}
                  </button>
                ))
              ) : puzzle.choices.map((shape) => (
                <button key={shape} className={`choice-button ${selected === shape ? "selected" : ""}`} onClick={() => setSelected(shape)} aria-pressed={selected === shape}>
                  <ShapeArt shape={shape} />
                  <span>{shape}</span>
                  {selected === shape && <Check className="choice-check" size={16} />}
                </button>
              ))}
            </div> : null}
            {family === "metacognitive" && (
              <div className="confidence-control">
                <div className="confidence-heading">HOW CONFIDENT ARE YOU IN THIS ANSWER?</div>
                <p>Rate your confidence before submitting. It is recorded separately from whether the answer is correct.</p>
                <div className="confidence-options">
                  {([1, 2, 3, 4] as const).map((level) => (
                    <button type="button" key={level} className={"confidence-option " + (confidenceLevel === level ? "selected" : "")} onClick={() => setConfidenceLevel(level)} aria-pressed={confidenceLevel === level}>
                      <b>{level * 25}%</b><span>{["Low", "Somewhat", "High", "Very high"][level - 1]}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="test-footer"><button className="text-button" onClick={restart}>Exit assessment</button><button className="primary-button" disabled={selected === null || (family === "working-memory" && showMemoryStimulus) || (family === "metacognitive" && confidenceLevel === null)} onClick={submitAnswer}> {questionIndex + 1 === QUESTION_COUNT ? "View results" : "Confirm answer"} <ArrowRight size={17} /></button></div>
          <p className="test-disclaimer">Take your time. Accuracy matters more than speed.</p>
        </section>
      )}

      {screen === "results" && (
        <section className="results-layout">
          <div className="eyebrow"><Sparkles size={14} /> ASSESSMENT COMPLETE</div>
          <h2>Your reasoning session,<br /><span>decoded.</span></h2>
          <div className="results-card">
            <div className="score-block"><span className="score-label">ANSWER ACCURACY</span><strong>{summary.accuracy}<small>%</small></strong><span className="score-sub">{summary.correct} correct out of {summary.total}</span></div>
            <div className="result-stats"><div><span>AVERAGE RESPONSE</span><b>{summary.averageTimeSeconds}s</b></div><div><span>QUESTIONS</span><b>{summary.total}</b></div><div><span>TEST MODE</span><b>{mode === "adaptive" ? "Adaptive" : "Fixed"}</b></div></div>
          </div>
          {family === "metacognitive" && confidenceBrierScore !== null && (
            <div className="confidence-summary">
              <span>CONFIDENCE CALIBRATION · BRIER SCORE</span>
              <strong>{confidenceBrierScore.toFixed(3)}</strong>
              <p>Lower values indicate closer alignment between your confidence ratings and observed correctness in this session. This is a descriptive result from a short practice session, not a validated assessment score.</p>
            </div>
          )}
          <div className="answer-review"><h3>SESSION BREAKDOWN</h3>{records.map((record, index) => <div className="review-row" key={index}><span>Question {String(index + 1).padStart(2, "0")}</span><span>Level {record.difficulty}{record.confidenceLevel ? ` · Confidence ${record.confidenceLevel * 25}%` : ""} · {record.family === "matrix" ? "Matrix" : record.family === "spatial" ? "Spatial" : record.family === "working-memory" ? "Working memory" : record.family === "numerical" ? "Numerical" : record.family === "deductive" ? "Deductive" : record.family === "verbal" ? "Verbal" : record.family === "abstract" ? "Abstract" : record.family === "processing-speed" ? "Processing speed" : record.family === "attention" ? "Attention" : record.family === "social-emotional" ? "Social & emotional" : record.family === "creative" ? "Creative" : record.family === "metacognitive" ? "Metacognitive" : record.family === "scientific-research" ? "Scientific & research" : record.family === "systems" ? "Systems" : record.family === "decision" ? "Decision" : "Sequence"}</span><b className={record.correct ? "correct-text" : "missed-text"}>{record.correct ? "Correct" : "Review"}</b></div>)}</div>
          <div className="result-actions"><button className="primary-button" onClick={() => startTest(mode, family)}><RotateCcw size={17} /> Try another session</button><button className="secondary-button" onClick={restart}>Back to overview</button></div>
          <p className="result-disclaimer">This result reflects performance on these prototype reasoning tasks only. It is not an IQ score, diagnosis or measure of a person's overall intelligence.</p>
        </section>
      )}

      <footer className="footer"><span>© {new Date().getFullYear()} JRILICENSE INTELLIGENCE</span><span>BUILT TO EXPLORE HUMAN REASONING</span></footer>
    </main>
  );
}
