import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { TankDuelBridge, type TankDuelBridgeHandle } from "../tank-duel/TankDuelBridge";
import tankLeftImg from "./tank_left.png";
import tankRightImg from "./tank_right (2).png";
import { useNavigate } from "react-router-dom";

type QuestionMode = "Sinonim" | "Antonim" | "Aralash";
type RealQuestionMode = "Sinonim" | "Antonim";

type ScreenState = "setup" | "arena" | "matchResult" | "champion";

type TeamTheme = "cyan" | "violet" | "amber" | "emerald";

type TeamSetup = {
  id: string;
  name: string;
  theme: TeamTheme;
  asset: string;
};

type Team = TeamSetup & {
  hp: number;
};

type Question = {
  id: number;
  word: string;
  mode: RealQuestionMode;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
};

type BracketStage = "Quarter/Bye" | "Semifinal" | "Final";

type Match = {
  id: string;
  stage: BracketStage;
  label: string;
  teamA: TeamSetup;
  teamB: TeamSetup;
  winnerTo?: string;
};

type BracketNode = {
  id: string;
  label: string;
  stage: BracketStage;
  teamA?: TeamSetup;
  teamB?: TeamSetup;
  winner?: TeamSetup;
};

type TeamAnswer = {
  selected: string | null;
  answeredAt: number | null;
  correct: boolean | null;
};

type RoundWinnerSide = "A" | "B" | "draw";

type RoundOutcome = {
  winnerSide: RoundWinnerSide;
  attackerName?: string;
  defenderName?: string;
  reason: string;
  damage: number;
};

const TEAM_THEME_MAP: Record<
  TeamTheme,
  {
    ring: string;
    glow: string;
    soft: string;
    solid: string;
    text: string;
    border: string;
    gradient: string;
  }
> = {
  cyan: {
    ring: "ring-cyan-300/35",
    glow: "shadow-[0_0_40px_rgba(56,189,248,0.28)]",
    soft: "bg-cyan-400/12",
    solid: "bg-cyan-400",
    text: "text-cyan-200",
    border: "border-cyan-300/30",
    gradient: "from-cyan-400/30 via-cyan-300/10 to-transparent",
  },
  violet: {
    ring: "ring-violet-300/35",
    glow: "shadow-[0_0_40px_rgba(167,139,250,0.28)]",
    soft: "bg-violet-400/12",
    solid: "bg-violet-400",
    text: "text-violet-200",
    border: "border-violet-300/30",
    gradient: "from-violet-400/30 via-violet-300/10 to-transparent",
  },
  amber: {
    ring: "ring-amber-300/35",
    glow: "shadow-[0_0_40px_rgba(251,191,36,0.28)]",
    soft: "bg-amber-400/12",
    solid: "bg-amber-400",
    text: "text-amber-200",
    border: "border-amber-300/30",
    gradient: "from-amber-400/30 via-amber-300/10 to-transparent",
  },
  emerald: {
    ring: "ring-emerald-300/35",
    glow: "shadow-[0_0_40px_rgba(52,211,153,0.28)]",
    soft: "bg-emerald-400/12",
    solid: "bg-emerald-400",
    text: "text-emerald-200",
    border: "border-emerald-300/30",
    gradient: "from-emerald-400/30 via-emerald-300/10 to-transparent",
  },
};

const ASSET_POOL = [
  "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80",
];

const BASE_QUESTIONS: Question[] = [
  {
    id: 1,
    word: "Katta",
    mode: "Antonim",
    prompt: "“Katta” uchun antonimni tanlang",
    options: ["Ulkan", "Mayda", "Keng", "Balans"],
    correctAnswer: "Mayda",
    explanation: "Katta ↔ Mayda",
  },
  {
    id: 2,
    word: "Jasur",
    mode: "Sinonim",
    prompt: "“Jasur” uchun sinonimni tanlang",
    options: ["Qo‘rqoq", "Botir", "Sekin", "Xafa"],
    correctAnswer: "Botir",
    explanation: "Jasur = Botir",
  },
  {
    id: 3,
    word: "Sokin",
    mode: "Antonim",
    prompt: "“Sokin” uchun antonimni tanlang",
    options: ["Jim", "Tinim", "Shovqinli", "Yengil"],
    correctAnswer: "Shovqinli",
    explanation: "Sokin ↔ Shovqinli",
  },
  {
    id: 4,
    word: "Chiroyli",
    mode: "Sinonim",
    prompt: "“Chiroyli” uchun sinonimni tanlang",
    options: ["Go‘zal", "Qora", "Yomon", "Qattiq"],
    correctAnswer: "Go‘zal",
    explanation: "Chiroyli = Go‘zal",
  },
  {
    id: 5,
    word: "Yorug‘",
    mode: "Antonim",
    prompt: "“Yorug‘” uchun antonimni tanlang",
    options: ["Yengil", "Qorong‘i", "Issiq", "Oppoq"],
    correctAnswer: "Qorong‘i",
    explanation: "Yorug‘ ↔ Qorong‘i",
  },
  {
    id: 6,
    word: "Mehribon",
    mode: "Sinonim",
    prompt: "“Mehribon” uchun sinonimni tanlang",
    options: ["Rahmdil", "Badjahl", "Shafqatsiz", "G‘azabli"],
    correctAnswer: "Rahmdil",
    explanation: "Mehribon = Rahmdil",
  },
  {
    id: 7,
    word: "Baland",
    mode: "Antonim",
    prompt: "“Baland” uchun antonimni tanlang",
    options: ["Tik", "Ulkan", "Past", "Yengil"],
    correctAnswer: "Past",
    explanation: "Baland ↔ Past",
  },
  {
    id: 8,
    word: "Halol",
    mode: "Sinonim",
    prompt: "“Halol” uchun sinonimni tanlang",
    options: ["Rostgo‘y", "Ayyor", "Yolg‘onchi", "Hafsalasiz"],
    correctAnswer: "Rostgo‘y",
    explanation: "Halol = Rostgo‘y",
  },
  {
    id: 9,
    word: "Tez",
    mode: "Antonim",
    prompt: "“Tez” uchun antonimni tanlang",
    options: ["Sekin", "Chaqqon", "Shiddat", "Yengil"],
    correctAnswer: "Sekin",
    explanation: "Tez ↔ Sekin",
  },
  {
    id: 10,
    word: "Baxtli",
    mode: "Sinonim",
    prompt: "“Baxtli” uchun sinonimni tanlang",
    options: ["Xursand", "G‘amgin", "Zerikarli", "Og‘ir"],
    correctAnswer: "Xursand",
    explanation: "Baxtli = Xursand",
  },
  {
    id: 11,
    word: "Issiq",
    mode: "Antonim",
    prompt: "“Issiq” uchun antonimni tanlang",
    options: ["Sovuq", "Yorug‘", "Keng", "Ulkan"],
    correctAnswer: "Sovuq",
    explanation: "Issiq ↔ Sovuq",
  },
  {
    id: 12,
    word: "Kuchli",
    mode: "Sinonim",
    prompt: "“Kuchli” uchun sinonimni tanlang",
    options: ["Zaif", "Baquvvat", "Mayda", "Sokin"],
    correctAnswer: "Baquvvat",
    explanation: "Kuchli = Baquvvat",
  },
];

function shuffle<T>(items: T[]) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildQuestionDeck(mode: QuestionMode, source: Question[]): Question[] {
  const filtered =
    mode === "Aralash" ? source : source.filter((q) => q.mode === mode);
  return shuffle(filtered).map((q) => ({
    ...q,
    options: shuffle(q.options),
  }));
}

function createBracket(teams: TeamSetup[]): { matches: Match[]; nodes: BracketNode[] } {
  if (teams.length === 2) {
    return {
      matches: [
        {
          id: "final",
          stage: "Final",
          label: "Final",
          teamA: teams[0],
          teamB: teams[1],
        },
      ],
      nodes: [
        {
          id: "final",
          label: "Final",
          stage: "Final",
          teamA: teams[0],
          teamB: teams[1],
        },
      ],
    };
  }

  if (teams.length === 3) {
    const byeTeam = teams[0];
    const playA = teams[1];
    const playB = teams[2];
    return {
      matches: [
        {
          id: "semi",
          stage: "Quarter/Bye",
          label: "Saralash",
          teamA: playA,
          teamB: playB,
          winnerTo: "final",
        },
        {
          id: "final",
          stage: "Final",
          label: "Final",
          teamA: byeTeam,
          teamB: playA,
        },
      ],
      nodes: [
        {
          id: "bye",
          label: "Bye",
          stage: "Quarter/Bye",
          teamA: byeTeam,
          winner: byeTeam,
        },
        {
          id: "semi",
          label: "Saralash",
          stage: "Quarter/Bye",
          teamA: playA,
          teamB: playB,
        },
        {
          id: "final",
          label: "Final",
          stage: "Final",
          teamA: byeTeam,
          teamB: undefined,
        },
      ],
    };
  }

  return {
    matches: [
      {
        id: "semi-1",
        stage: "Semifinal",
        label: "Semifinal 1",
        teamA: teams[0],
        teamB: teams[1],
        winnerTo: "final",
      },
      {
        id: "semi-2",
        stage: "Semifinal",
        label: "Semifinal 2",
        teamA: teams[2],
        teamB: teams[3],
        winnerTo: "final",
      },
      {
        id: "final",
        stage: "Final",
        label: "Final",
        teamA: teams[0],
        teamB: teams[2],
      },
    ],
    nodes: [
      {
        id: "semi-1",
        label: "Semifinal 1",
        stage: "Semifinal",
        teamA: teams[0],
        teamB: teams[1],
      },
      {
        id: "semi-2",
        label: "Semifinal 2",
        stage: "Semifinal",
        teamA: teams[2],
        teamB: teams[3],
      },
      {
        id: "final",
        label: "Final",
        stage: "Final",
      },
    ],
  };
}

function resolveRound(
  a: TeamAnswer,
  b: TeamAnswer,
  teamAName: string,
  teamBName: string
): RoundOutcome {
  const aCorrect = Boolean(a.correct);
  const bCorrect = Boolean(b.correct);

  if (aCorrect && bCorrect) {
    if ((a.answeredAt ?? Infinity) < (b.answeredAt ?? Infinity)) {
      return {
        winnerSide: "A",
        attackerName: teamAName,
        defenderName: teamBName,
        reason: "Ikkalasi ham to‘g‘ri, ammo chap jamoa tezroq javob berdi.",
        damage: 1,
      };
    }
    if ((b.answeredAt ?? Infinity) < (a.answeredAt ?? Infinity)) {
      return {
        winnerSide: "B",
        attackerName: teamBName,
        defenderName: teamAName,
        reason: "Ikkalasi ham to‘g‘ri, ammo o‘ng jamoa tezroq javob berdi.",
        damage: 1,
      };
    }
    return {
      winnerSide: "draw",
      reason: "Javoblar bir xil tezlikda va to‘g‘ri bo‘ldi. Raund durang.",
      damage: 0,
    };
  }

  if (aCorrect && !bCorrect) {
    return {
      winnerSide: "A",
      attackerName: teamAName,
      defenderName: teamBName,
      reason: "Chap jamoa to‘g‘ri, o‘ng jamoa noto‘g‘ri javob berdi.",
      damage: 1,
    };
  }

  if (bCorrect && !aCorrect) {
    return {
      winnerSide: "B",
      attackerName: teamBName,
      defenderName: teamAName,
      reason: "O‘ng jamoa to‘g‘ri, chap jamoa noto‘g‘ri javob berdi.",
      damage: 1,
    };
  }

  return {
    winnerSide: "draw",
    reason: "Ikkala jamoa ham noto‘g‘ri javob berdi. Hujum yo‘q.",
    damage: 0,
  };
}

function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggle = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  };

  return { isFullscreen, toggle };
}

type FXType = "shot";

type FXEvent = {
  type: FXType;
  from: { x: number; y: number };
  to: { x: number; y: number };
  tint: string;
};

function CanvasFXLayer({
  width,
  height,
  fxEvent,
}: {
  width: number;
  height: number;
  fxEvent: FXEvent | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<
    Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      size: number;
      color: string;
    }>
  >([]);
  const beamsRef = useRef<
    Array<{
      from: { x: number; y: number };
      to: { x: number; y: number };
      life: number;
      maxLife: number;
      tint: string;
    }>
  >([]);
  const rafRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!fxEvent) return;
    if (fxEvent.type === "shot") {
      beamsRef.current.push({
        from: fxEvent.from,
        to: fxEvent.to,
        life: 0.18,
        maxLife: 0.18,
        tint: fxEvent.tint,
      });

      for (let i = 0; i < 22; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 70 + Math.random() * 160;
        particlesRef.current.push({
          x: fxEvent.to.x,
          y: fxEvent.to.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.5 + Math.random() * 0.45,
          maxLife: 0.5 + Math.random() * 0.45,
          size: 1 + Math.random() * 3.5,
          color: fxEvent.tint,
        });
      }

      for (let i = 0; i < 12; i += 1) {
        const angle = -Math.PI / 3 + Math.random() * (Math.PI / 1.5);
        const speed = 80 + Math.random() * 120;
        particlesRef.current.push({
          x: fxEvent.from.x,
          y: fxEvent.from.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.18 + Math.random() * 0.18,
          maxLife: 0.18 + Math.random() * 0.18,
          size: 1 + Math.random() * 2.5,
          color: "#ffffff",
        });
      }
    }
  }, [fxEvent]);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    let last = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;

      ctx.clearRect(0, 0, width, height);

      beamsRef.current = beamsRef.current.filter((beam) => {
        beam.life -= dt;
        const p = Math.max(0, beam.life / beam.maxLife);
        ctx.save();
        ctx.globalAlpha = p;
        ctx.lineCap = "round";
        ctx.lineWidth = 2 + p * 5;
        ctx.strokeStyle = beam.tint;
        ctx.shadowBlur = 24;
        ctx.shadowColor = beam.tint;
        ctx.beginPath();
        ctx.moveTo(beam.from.x, beam.from.y);
        ctx.lineTo(beam.to.x, beam.to.y);
        ctx.stroke();
        ctx.restore();
        return beam.life > 0;
      });

      particlesRef.current = particlesRef.current.filter((particle) => {
        particle.life -= dt;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vx *= 0.98;
        particle.vy *= 0.98;
        particle.vy += 35 * dt;

        const p = Math.max(0, particle.life / particle.maxLife);

        ctx.save();
        ctx.globalAlpha = p;
        ctx.fillStyle = particle.color;
        ctx.shadowBlur = 18;
        ctx.shadowColor = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * p, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        return particle.life > 0;
      });

      rafRef.current = requestAnimationFrame(render);
    };

    rafRef.current = requestAnimationFrame(render);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

function HpBar({ hp, theme }: { hp: number; theme: TeamTheme }) {
  const tone = TEAM_THEME_MAP[theme];
  return (
    <div className="flex items-center gap-2">
      {[0, 1, 2].map((idx) => {
        const active = idx < hp;
        return (
          <div
            key={idx}
            className={`h-3.5 w-12 rounded-full border transition-all duration-300 ${
              active
                ? `${tone.solid} ${tone.border} shadow-[0_0_18px_rgba(255,255,255,0.18)]`
                : "border-white/10 bg-white/5"
            }`}
          />
        );
      })}
    </div>
  );
}

function BracketView({
  nodes,
  activeMatchId,
}: {
  nodes: BracketNode[];
  activeMatchId: string | null;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
      {nodes.map((node) => (
        <div
          key={node.id}
          className={`rounded-3xl border bg-white/[0.04] p-4 backdrop-blur-md transition-all ${
            activeMatchId === node.id
              ? "border-cyan-300/35 shadow-[0_0_30px_rgba(56,189,248,0.16)]"
              : "border-white/10"
          }`}
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-white/45">
              {node.stage}
            </div>
            <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/60">
              {node.label}
            </div>
          </div>

          <div className="space-y-2">
            <BracketTeamSlot team={node.teamA} />
            {node.teamB ? <BracketTeamSlot team={node.teamB} /> : <BracketEmptySlot />}
          </div>

          {node.winner ? (
            <div className="mt-4 rounded-2xl border border-emerald-300/20 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-200">
              G‘olib: {node.winner.name}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function BracketTeamSlot({ team }: { team?: TeamSetup }) {
  if (!team) return <BracketEmptySlot />;
  const tone = TEAM_THEME_MAP[team.theme];
  return (
    <div
      className={`flex items-center justify-between rounded-2xl border px-3 py-3 ${tone.soft} ${tone.border}`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`h-3 w-3 rounded-full ${tone.solid} shadow-[0_0_18px_rgba(255,255,255,0.15)]`}
        />
        <div className="text-sm font-semibold text-white">{team.name}</div>
      </div>
      <div className={`text-xs font-medium ${tone.text}`}>{team.theme}</div>
    </div>
  );
}

function BracketEmptySlot() {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-3 py-3 text-sm text-white/35">
      Kutilyapti...
    </div>
  );
}

function TeamAnswerPanel({
  side,
  team,
  answer,
  currentQuestion,
  disabled,
  onAnswer,
}: {
  side: "A" | "B";
  team: Team;
  answer: TeamAnswer;
  currentQuestion: Question;
  disabled: boolean;
  onAnswer: (side: "A" | "B", option: string) => void;
}) {
  const tone = TEAM_THEME_MAP[team.theme];

  return (
    <div
      className={`rounded-[28px] border bg-black/25 p-4 backdrop-blur-xl ${tone.border} ${tone.glow}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className={`text-xs font-semibold uppercase tracking-[0.22em] ${tone.text}`}>
            {side === "A" ? "Chap javob paneli" : "O‘ng javob paneli"}
          </div>
          <div className="mt-1 text-lg font-semibold text-white">{team.name}</div>
        </div>
        <HpBar hp={team.hp} theme={team.theme} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {currentQuestion.options.map((option, idx) => {
          const selected = answer.selected === option;
          const revealCorrect = answer.selected !== null && option === currentQuestion.correctAnswer;
          const revealWrong =
            answer.selected !== null &&
            selected &&
            option !== currentQuestion.correctAnswer &&
            answer.correct === false;

          return (
            <button
              key={`${team.id}-${option}`}
              disabled={disabled || answer.selected !== null}
              onClick={() => onAnswer(side, option)}
              className={`group relative min-h-[88px] overflow-hidden rounded-2xl border px-4 py-4 text-left transition-all duration-200 ${
                revealCorrect
                  ? "border-emerald-300/30 bg-emerald-400/12 text-emerald-50"
                  : revealWrong
                  ? "border-rose-300/30 bg-rose-400/12 text-rose-50"
                  : selected
                  ? `${tone.border} ${tone.soft}`
                  : "border-white/10 bg-white/[0.04] text-white hover:border-white/20 hover:bg-white/[0.07]"
              } ${disabled && answer.selected === null ? "opacity-75" : ""}`}
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_42%)] opacity-70" />
              <div className="relative">
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
                  Variant {String.fromCharCode(65 + idx)}
                </div>
                <div className="text-sm font-semibold leading-6 md:text-base">{option}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

type AddQuestionModalProps = {
  open: boolean;
  onClose: () => void;
  onSave: (q: Omit<Question, "id">) => void;
};

function AddQuestionModal({ open, onClose, onSave }: AddQuestionModalProps) {
  const [word, setWord] = useState("");
  const [mode, setMode] = useState<RealQuestionMode>("Sinonim");
  const [prompt, setPrompt] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correct, setCorrect] = useState<"A" | "B" | "C" | "D">("A");
  const [explanation, setExplanation] = useState("");

  if (!open) return null;

  const onSubmit = () => {
    const options = [optA, optB, optC, optD].map((x) => x.trim()).filter(Boolean);
    if (!word.trim() || !prompt.trim() || options.length < 2) return;
    const idx = { A: 0, B: 1, C: 2, D: 3 }[correct];
    const correctAnswer = options[idx] ?? options[0];
    onSave({
      word: word.trim(),
      mode,
      prompt: prompt.trim(),
      options,
      correctAnswer,
      explanation: explanation.trim() || undefined,
    });
    setWord("");
    setPrompt("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
    setExplanation("");
    setCorrect("A");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-slate-950/95 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.6)]">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300/80">
              Yangi savol
            </div>
            <h2 className="mt-1 text-2xl font-black tracking-tight">Lug‘at savoli qo‘shish</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white/70 hover:bg-white/10"
          >
            Yopish
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid gap-3 md:grid-cols-[1.1fr_0.9fr]">
            <label className="text-sm text-white/80">
              So‘z
              <input
                className="mt-1 w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-300/40"
                value={word}
                onChange={(e) => setWord(e.target.value)}
                placeholder="Masalan: Katta"
              />
            </label>
            <label className="text-sm text-white/80">
              Rejim
              <select
                className="mt-1 w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-300/40"
                value={mode}
                onChange={(e) => setMode(e.target.value as RealQuestionMode)}
              >
                <option className="bg-slate-900" value="Sinonim">
                  Sinonim
                </option>
                <option className="bg-slate-900" value="Antonim">
                  Antonim
                </option>
              </select>
            </label>
          </div>

          <label className="block text-sm text-white/80">
            Savol matni
            <textarea
              className="mt-1 w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-300/40"
              rows={2}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="“Katta” uchun mos sinonimni tanlang"
            />
          </label>

          <div className="grid gap-3 md:grid-cols-2">
            {[
              { label: "A", value: optA, setter: setOptA },
              { label: "B", value: optB, setter: setOptB },
              { label: "C", value: optC, setter: setOptC },
              { label: "D", value: optD, setter: setOptD },
            ].map((opt) => (
              <label key={opt.label} className="text-sm text-white/80">
                Variant {opt.label}
                <div className="mt-1 flex items-center gap-2">
                  <input
                    className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-300/40"
                    value={opt.value}
                    onChange={(e) => opt.setter(e.target.value)}
                  />
                  <input
                    type="radio"
                    name="correct"
                    className="h-4 w-4 accent-emerald-400"
                    checked={correct === opt.label}
                    onChange={() => setCorrect(opt.label as typeof correct)}
                    aria-label="To‘g‘ri javob"
                  />
                </div>
              </label>
            ))}
          </div>

          <label className="block text-sm text-white/80">
            Izoh (ixtiyoriy)
            <textarea
              className="mt-1 w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-300/40"
              rows={2}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Katta ↔ Mayda"
            />
          </label>

          <div className="mt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-white/75"
            >
              Bekor qilish
            </button>
            <button
              type="button"
              onClick={onSubmit}
              className="rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400 px-6 py-2.5 text-sm font-black uppercase tracking-[0.16em] text-slate-950 shadow-[0_16px_40px_rgba(34,197,94,0.4)]"
            >
              Saqlash
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SetupScreen({
  teamCount,
  setTeamCount,
  mode,
  setMode,
  teams,
  setTeams,
  onStart,
  onOpenAddQuestion,
}: {
  teamCount: number;
  setTeamCount: (n: number) => void;
  mode: QuestionMode;
  setMode: (m: QuestionMode) => void;
  teams: TeamSetup[];
  setTeams: React.Dispatch<React.SetStateAction<TeamSetup[]>>;
  onStart: () => void;
  onOpenAddQuestion: () => void;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07111a] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.2),transparent_25%),radial-gradient(circle_at_80%_20%,rgba(168,85,247,0.18),transparent_25%),linear-gradient(180deg,#061019_0%,#08121d_35%,#0a1320_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.028)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.028)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(circle_at_center,black,transparent_85%)]" />

      <div className="relative mx-auto flex min-h-screen max-w-4xl items-center px-6 py-10">
        <div className="w-full rounded-[36px] border border-white/10 bg-white/[0.04] p-8 shadow-[0_30px_120px_rgba(0,0,0,0.35)] backdrop-blur-2xl xl:p-10">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200">
                Lug‘at Tank Duel
              </div>
              <h1 className="mt-6 text-5xl font-black leading-none tracking-tight md:text-6xl">
                So‘z dueliga tayyorlaning
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-white/70">
                2–4 jamoa uchun lug‘at turniri. Savollarga tez va to‘g‘ri javob
                berib, tank orqali raqibga zarba bering.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-[28px] border border-white/10 bg-black/20 p-5">
                <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/45">
                  Jamoa soni
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[2, 3, 4].map((count) => (
                    <button
                      key={count}
                      onClick={() => setTeamCount(count)}
                      className={`rounded-2xl border px-4 py-4 text-lg font-bold transition ${
                        teamCount === count
                          ? "border-cyan-300/35 bg-cyan-400/12 text-cyan-100 shadow-[0_0_30px_rgba(56,189,248,0.18)]"
                          : "border-white/10 bg-white/[0.04] text-white/80 hover:bg-white/[0.07]"
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-black/20 p-5">
                <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/45">
                  Savol rejimi
                </div>
                <div className="grid gap-3">
                  {(["Sinonim", "Antonim", "Aralash"] as QuestionMode[]).map((item) => (
                    <button
                      key={item}
                      onClick={() => setMode(item)}
                      className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${
                        mode === item
                          ? "border-violet-300/35 bg-violet-400/12 text-violet-100 shadow-[0_0_28px_rgba(168,85,247,0.18)]"
                          : "border-white/10 bg-white/[0.04] text-white/75 hover:bg-white/[0.07]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-[32px] border border-white/10 bg-black/20 p-5">
              <div className="mb-4 flex items-center justify-between">
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-white/45">
                  Jamoalar
                </div>
                <button
                  type="button"
                  onClick={onOpenAddQuestion}
                  className="rounded-full border border-emerald-300/30 bg-emerald-400/15 px-3 py-1 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-400/25"
                >
                  Savol qo‘shish
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {teams.slice(0, teamCount).map((team, index) => {
                  const tone = TEAM_THEME_MAP[team.theme];
                  return (
                    <div
                      key={team.id}
                      className={`rounded-[26px] border bg-white/[0.03] p-4 ${tone.border}`}
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <div className="text-sm font-semibold text-white">
                          Jamoa {index + 1}
                        </div>
                        <div
                          className={`h-3 w-3 rounded-full ${tone.solid} shadow-[0_0_20px_rgba(255,255,255,0.18)]`}
                        />
                      </div>

                      <input
                        value={team.name}
                        onChange={(e) =>
                          setTeams((prev) =>
                            prev.map((item) =>
                              item.id === team.id ? { ...item, name: e.target.value } : item
                            )
                          )
                        }
                        className="mb-3 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-cyan-300/30"
                        placeholder="Jamoa nomi"
                      />

                      <select
                        value={team.theme}
                        onChange={(e) =>
                          setTeams((prev) =>
                            prev.map((item) =>
                              item.id === team.id
                                ? { ...item, theme: e.target.value as TeamTheme }
                                : item
                            )
                          )
                        }
                        className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none focus:border-cyan-300/30"
                      >
                        <option className="bg-slate-900">cyan</option>
                        <option className="bg-slate-900">violet</option>
                        <option className="bg-slate-900">amber</option>
                        <option className="bg-slate-900">emerald</option>
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button
                onClick={onStart}
                className="group relative overflow-hidden rounded-2xl border border-cyan-300/30 bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 px-7 py-4 text-sm font-black uppercase tracking-[0.18em] text-slate-950 shadow-[0_20px_60px_rgba(56,189,248,0.28)] transition hover:scale-[1.01]"
              >
                <span className="relative z-10">Turnirni boshlash</span>
              </button>
            </div>
        </div>
      </div>
    </div>
  );
}

export default function LugatTournamentArena() {
  const navigate = useNavigate();
  const { isFullscreen, toggle } = useFullscreen();

  const [screen, setScreen] = useState<ScreenState>("setup");
  const [teamCount, setTeamCount] = useState(4);
  const [mode, setMode] = useState<QuestionMode>("Aralash");
  const [questionBank, setQuestionBank] = useState<Question[]>(BASE_QUESTIONS);
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [teams, setTeams] = useState<TeamSetup[]>([
    { id: "t1", name: "Jamoa 1", theme: "cyan", asset: ASSET_POOL[0] },
    { id: "t2", name: "Jamoa 2", theme: "violet", asset: ASSET_POOL[1] },
    { id: "t3", name: "Jamoa 3", theme: "amber", asset: ASSET_POOL[2] },
    { id: "t4", name: "Jamoa 4", theme: "emerald", asset: ASSET_POOL[3] },
  ]);

  const [bracketNodes, setBracketNodes] = useState<BracketNode[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [champion, setChampion] = useState<TeamSetup | null>(null);

  const [fighters, setFighters] = useState<{ A: Team; B: Team } | null>(null);
  const [questionDeck, setQuestionDeck] = useState<Question[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);

  const [roundCount, setRoundCount] = useState(1);
  const [answers, setAnswers] = useState<{ A: TeamAnswer; B: TeamAnswer }>({
    A: { selected: null, answeredAt: null, correct: null },
    B: { selected: null, answeredAt: null, correct: null },
  });

  const [roundBusy, setRoundBusy] = useState(false);
  const [arenaMessage, setArenaMessage] = useState("Turnirga tayyor");
  const [roundOutcome, setRoundOutcome] = useState<RoundOutcome | null>(null);
  const [matchWinner, setMatchWinner] = useState<TeamSetup | null>(null);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const hudRef = useRef<HTMLDivElement | null>(null);
  const questionPanelRef = useRef<HTMLDivElement | null>(null);
  const introOverlayRef = useRef<HTMLDivElement | null>(null);
  const tankArenaRef = useRef<TankDuelBridgeHandle | null>(null);

  const activeMatch = matches[currentMatchIndex] ?? null;

  const activeStageLabel = useMemo(() => {
    if (!activeMatch) return "";
    return `${activeMatch.label} • ${activeMatch.stage}`;
  }, [activeMatch]);

  const bootMatch = useCallback(
    (match: Match) => {
      const actualTeamA =
        match.id === "final" && matches.length > 1
          ? bracketNodes.find((n) => n.id === "final")?.teamA ?? match.teamA
          : match.teamA;

      const actualTeamB =
        match.id === "final" && matches.length > 1
          ? bracketNodes.find((n) => n.id === "final")?.teamB ?? match.teamB
          : match.teamB;

      setFighters({
        A: { ...actualTeamA, hp: 3 },
        B: { ...actualTeamB, hp: 3 },
      });
      setQuestionDeck(buildQuestionDeck(mode, questionBank));
      setQuestionIndex(0);
      setRoundCount(1);
      setAnswers({
        A: { selected: null, answeredAt: null, correct: null },
        B: { selected: null, answeredAt: null, correct: null },
      });
      setRoundBusy(false);
      setRoundOutcome(null);
      setMatchWinner(null);
      const initialDeck = buildQuestionDeck(mode, questionBank);
      setCurrentQuestion(initialDeck[0] ?? BASE_QUESTIONS[0]);
      setArenaMessage(`${match.label} boshlanmoqda`);
      setScreen("arena");
    },
    [mode, bracketNodes, matches.length, questionBank]
  );

  const hydrateFinalTeams = useCallback(
    (winner: TeamSetup, matchId: string) => {
      setBracketNodes((prev) =>
        prev.map((node) => {
          if (matchId === "semi" && node.id === "final") {
            return { ...node, teamB: winner };
          }
          if (matchId === "semi-1" && node.id === "final") {
            return { ...node, teamA: winner };
          }
          if (matchId === "semi-2" && node.id === "final") {
            return { ...node, teamB: winner };
          }
          if (node.id === matchId) {
            return { ...node, winner };
          }
          return node;
        })
      );

      setMatches((prev) =>
        prev.map((m) => {
          if (m.id !== "final") {
            return m.id === matchId ? { ...m } : m;
          }
          if (matchId === "semi") {
            return { ...m, teamB: winner };
          }
          if (matchId === "semi-1") {
            return { ...m, teamA: winner };
          }
          if (matchId === "semi-2") {
            return { ...m, teamB: winner };
          }
          return m;
        })
      );
    },
    []
  );

  const startTournament = () => {
    const preparedTeams = teams
      .slice(0, teamCount)
      .map((t, idx) => ({
        ...t,
        name: t.name.trim() || `Jamoa ${idx + 1}`,
      }));

    const built = createBracket(preparedTeams);
    setBracketNodes(built.nodes);
    setMatches(built.matches);
    setCurrentMatchIndex(0);
    setChampion(null);
    setMatchWinner(null);

    if (built.matches[0]) {
      bootMatch(built.matches[0]);
    }
  };

  useEffect(() => {
    if (screen !== "arena") return;
    if (!fighters || !currentQuestion) return;

    gsap.killTweensOf([hudRef.current, questionPanelRef.current]);

    const tl = gsap.timeline();
    tl.fromTo(
      hudRef.current,
      { y: -40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.5,
        ease: "power2.out",
      }
    ).fromTo(
      questionPanelRef.current,
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, ease: "power2.out" },
      "-=0.25"
    );
  }, [screen, fighters, currentQuestion, activeMatch?.id]);

  useEffect(() => {
    if (screen !== "arena" || !introOverlayRef.current) return;
    const overlay = introOverlayRef.current;
    gsap.fromTo(
      overlay,
      { opacity: 1 },
      {
        opacity: 0,
        duration: 0.9,
        delay: 0.55,
        ease: "power2.out",
        onComplete: () => {
          gsap.set(overlay, { display: "none" });
        },
      }
    );
    gsap.fromTo(
      overlay.querySelector("[data-intro-text]"),
      { y: 18, opacity: 0, scale: 0.94 },
      { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: "power3.out" }
    );
  }, [screen, activeMatch?.id]);

  const nextQuestion = useCallback(() => {
    setQuestionIndex((prev) => {
      const nextIndex = prev + 1;
      const nextQ = questionDeck[nextIndex % questionDeck.length];
      setCurrentQuestion(nextQ);
      return nextIndex;
    });
    setAnswers({
      A: { selected: null, answeredAt: null, correct: null },
      B: { selected: null, answeredAt: null, correct: null },
    });
    setRoundOutcome(null);
    setArenaMessage(`Raund ${roundCount + 1}`);
    setRoundCount((c) => c + 1);

    if (questionPanelRef.current) {
      gsap.fromTo(
        questionPanelRef.current,
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, ease: "power2.out" }
      );
    }
  }, [questionDeck, roundCount]);

  const finishMatch = useCallback(
    async (winner: TeamSetup, loserSide: "A" | "B") => {
      setMatchWinner(winner);
      setArenaMessage(`${winner.name} match g‘olibi`);
      setRoundBusy(true);

      if (activeMatch) {
        setBracketNodes((prev) =>
          prev.map((node) =>
            node.id === activeMatch.id ? { ...node, winner } : node
          )
        );

        if (activeMatch.id !== "final") {
          hydrateFinalTeams(winner, activeMatch.id);
        }
      }

      setTimeout(() => {
        setScreen("matchResult");
      }, 650);
    },
    [activeMatch, hydrateFinalTeams]
  );

  const playShotAnimation = useCallback(
    async (
      winnerSide: "A" | "B",
      winnerTeam: TeamSetup,
      loserTeam: TeamSetup,
      isFinalBlow: boolean
    ) => {
      const attacker: "left" | "right" = winnerSide === "A" ? "left" : "right";
      if (tankArenaRef.current) {
        await tankArenaRef.current.fire(attacker, isFinalBlow);
      }
      setArenaMessage(`${winnerTeam.name} hujum qildi • ${loserTeam.name} -1 HP`);
    },
    []
  );

  const evaluateRound = useCallback(async () => {
    if (!fighters || roundBusy) return;
    if (answers.A.selected === null || answers.B.selected === null) return;

    setRoundBusy(true);
    const result = resolveRound(
      answers.A,
      answers.B,
      fighters.A.name,
      fighters.B.name
    );
    setRoundOutcome(result);

    if (result.winnerSide === "draw") {
      setArenaMessage(result.reason);
      setTimeout(() => {
        nextQuestion();
        setRoundBusy(false);
      }, 1100);
      return;
    }

    const attacker = result.winnerSide === "A" ? fighters.A : fighters.B;
    const defender = result.winnerSide === "A" ? fighters.B : fighters.A;
    const nextDefenderHp = defender.hp - 1;

    await playShotAnimation(
      result.winnerSide,
      attacker,
      defender,
      nextDefenderHp <= 0
    );

    setFighters((prev) => {
      if (!prev) return prev;
      return result.winnerSide === "A"
        ? { A: prev.A, B: { ...prev.B, hp: prev.B.hp - 1 } }
        : { A: { ...prev.A, hp: prev.A.hp - 1 }, B: prev.B };
    });

    if (nextDefenderHp <= 0) {
      await finishMatch(attacker, result.winnerSide === "A" ? "B" : "A");
      return;
    }

    setTimeout(() => {
      nextQuestion();
      setRoundBusy(false);
    }, 1150);
  }, [answers, fighters, finishMatch, nextQuestion, playShotAnimation, roundBusy]);

  useEffect(() => {
    if (answers.A.selected && answers.B.selected) {
      evaluateRound();
    }
  }, [answers, evaluateRound]);

  const handleAnswer = (side: "A" | "B", option: string) => {
    if (!currentQuestion || roundBusy) return;

    setAnswers((prev) => {
      if (prev[side].selected !== null) return prev;
      const correct = option === currentQuestion.correctAnswer;
      return {
        ...prev,
        [side]: {
          selected: option,
          answeredAt: performance.now(),
          correct,
        },
      };
    });
  };

  const proceedAfterMatch = () => {
    if (!matchWinner) return;

    if (activeMatch?.id === "final") {
      setChampion(matchWinner);
      setScreen("champion");
      return;
    }

    const nextIdx = currentMatchIndex + 1;
    setCurrentMatchIndex(nextIdx);
    const nextMatch = matches[nextIdx];

    if (nextMatch) {
      const finalNode = bracketNodes.find((n) => n.id === "final");
      const hydrated =
        nextMatch.id === "final"
          ? {
              ...nextMatch,
              teamA: finalNode?.teamA ?? nextMatch.teamA,
              teamB: finalNode?.teamB ?? nextMatch.teamB,
            }
          : nextMatch;

      bootMatch(hydrated);
    }
  };

  const replayTournament = () => {
    setScreen("setup");
    setChampion(null);
    setMatches([]);
    setBracketNodes([]);
    setCurrentMatchIndex(0);
    setFighters(null);
    setCurrentQuestion(null);
    setQuestionDeck([]);
    setMatchWinner(null);
    setRoundOutcome(null);
    setArenaMessage("Turnirga tayyor");
  };

  if (screen === "setup") {
    return (
      <>
        <SetupScreen
          teamCount={teamCount}
          setTeamCount={setTeamCount}
          mode={mode}
          setMode={setMode}
          teams={teams}
          setTeams={setTeams}
          onStart={startTournament}
          onOpenAddQuestion={() => setQuestionModalOpen(true)}
        />
        <AddQuestionModal
          open={questionModalOpen}
          onClose={() => setQuestionModalOpen(false)}
          onSave={(q) =>
            setQuestionBank((prev) => [
              ...prev,
              {
                ...q,
                id: (prev[prev.length - 1]?.id ?? 0) + 1,
              },
            ])
          }
        />
      </>
    );
  }

  if (screen === "matchResult" && matchWinner && activeMatch) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-[#07111a] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.18),transparent_26%),radial-gradient(circle_at_80%_20%,rgba(168,85,247,0.16),transparent_26%),linear-gradient(180deg,#061019_0%,#091420_40%,#0a1320_100%)]" />
        <div className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6 py-10">
          <div className="w-full rounded-[40px] border border-white/10 bg-white/[0.05] p-8 shadow-[0_30px_120px_rgba(0,0,0,0.4)] backdrop-blur-2xl">
            <div className="mb-5 text-center">
              <div className="inline-flex rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-white/55">
                {activeMatch.label} yakuni
              </div>
              <h2 className="mt-5 text-5xl font-black tracking-tight">Tabriklaymiz!</h2>
              <p className="mt-3 text-white/65">{matchWinner.name} bu duelni yutdi.</p>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-[32px] border border-white/10 bg-black/25 p-6">
                <BracketView nodes={bracketNodes} activeMatchId={activeMatch.id} />
              </div>

              <div className="rounded-[32px] border border-white/10 bg-black/25 p-6">
                <div className="space-y-4 text-center">
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-white/45">
                    G‘olib jamoa
                  </div>
                  <div className="text-3xl font-black tracking-tight">{matchWinner.name}</div>
                  <p className="text-sm text-white/65">
                    Keyingi bosqichga chiqdi. Duelni davom ettirish yoki yangi turnirni
                    boshlashingiz mumkin.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-4">
                    <button
                      onClick={proceedAfterMatch}
                      className="rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400 px-6 py-3 text-sm font-black uppercase tracking-[0.18em] text-slate-950 shadow-[0_20px_60px_rgba(56,189,248,0.28)]"
                    >
                      {activeMatch.id === "final" ? "Chempionni ko‘rish" : "Keyingi match"}
                    </button>
                    <button
                      onClick={replayTournament}
                      className="rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white/75"
                    >
                      Yangi turnir
                    </button>
                    <button
                      onClick={() => navigate(-1)}
                      className="rounded-2xl border border-white/10 bg-black/40 px-6 py-3 text-sm font-semibold text-white/75"
                    >
                      Orqaga qaytish
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screen === "champion" && champion) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-[#07111a] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.2),transparent_24%),radial-gradient(circle_at_80%_20%,rgba(56,189,248,0.16),transparent_24%),linear-gradient(180deg,#061019_0%,#0a1320_100%)]" />
        <div className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6 py-10">
          <div className="w-full rounded-[44px] border border-amber-300/20 bg-white/[0.05] p-8 shadow-[0_30px_140px_rgba(0,0,0,0.42)] backdrop-blur-2xl">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-amber-200">
                Tournament Champion
              </div>
              <h2 className="mt-6 text-6xl font-black tracking-tight">Tabriklaymiz!</h2>
              <p className="mt-4 text-white/65">
                Turnir yakunlandi. G‘olib jamoa o‘z tezligi va aniqligi bilan chempionlikni qo‘lga kiritdi.
              </p>
            </div>

            <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-[36px] border border-white/10 bg-black/25 p-6">
                <div className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-white/45">
                  Turnir sarhisobi
                </div>
                <div className="space-y-3">
                  {bracketNodes.map((node) => (
                    <div
                      key={node.id}
                      className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-4"
                    >
                      <div className="mb-1 text-sm font-semibold text-white">{node.label}</div>
                      <div className="text-sm text-white/60">
                        {node.winner ? `G‘olib: ${node.winner.name}` : "Jarayon yakunlandi"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4 rounded-[30px] border border-white/10 bg-black/25 p-6 text-center">
                <div className="text-xl font-black tracking-tight">Chempion: {champion.name}</div>
                <p className="text-sm text-white/65">
                  Yangi savollar qo‘shib, boshqa jamoalar bilan yana bir turnir o‘tkazishingiz
                  mumkin.
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-4">
                  <button
                    onClick={replayTournament}
                    className="rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-300 to-cyan-300 px-6 py-3 text-sm font-black uppercase tracking-[0.18em] text-slate-950 shadow-[0_20px_60px_rgba(250,204,21,0.24)]"
                  >
                    Yana turnir
                  </button>
                  <button
                    onClick={() => navigate(-1)}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white/80"
                  >
                    Orqaga qaytish
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!fighters || !currentQuestion || !activeMatch) return null;

  const leftTone = TEAM_THEME_MAP[fighters.A.theme];
  const rightTone = TEAM_THEME_MAP[fighters.B.theme];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070d16] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.15),transparent_22%),radial-gradient(circle_at_80%_15%,rgba(168,85,247,0.15),transparent_24%),linear-gradient(180deg,#060d15_0%,#08121d_40%,#0a1320_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(circle_at_center,black,transparent_85%)]" />

      <div className="relative h-screen w-full p-4 md:p-6">
        <div
          ref={arenaRef}
          className="relative h-full overflow-hidden rounded-[34px] border border-white/10 bg-white/[0.04] shadow-[0_30px_120px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_90%,rgba(34,197,94,0.05),transparent_30%),radial-gradient(circle_at_50%_75%,rgba(255,255,255,0.04),transparent_24%)]" />
          <div className="absolute inset-x-0 bottom-0 h-[28%] bg-gradient-to-t from-black/60 to-transparent" />

          <div
            ref={introOverlayRef}
            className="absolute inset-0 z-30 grid place-items-center bg-[#061019]"
          >
            <div
              data-intro-text
              className="rounded-[30px] border border-white/10 bg-white/[0.05] px-10 py-8 text-center backdrop-blur-2xl"
            >
              <div className="text-xs font-semibold uppercase tracking-[0.24em] text-white/45">
                {activeMatch.stage}
              </div>
              <div className="mt-3 text-4xl font-black tracking-tight">{activeMatch.label}</div>
              <div className="mt-3 text-white/65">
                {fighters.A.name} <span className="text-white/35">vs</span> {fighters.B.name}
              </div>
            </div>
          </div>

          <div ref={hudRef} className="absolute left-0 right-0 top-0 z-20 p-4 md:p-5 lg:p-6">
            <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr_1.15fr]">
              <div
                className={`rounded-[26px] border bg-black/25 p-4 backdrop-blur-xl ${leftTone.border} ${leftTone.glow}`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <div className={`text-xs font-semibold uppercase tracking-[0.2em] ${leftTone.text}`}>
                    Team A
                  </div>
                  <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-white/55">
                    3 HP
                  </div>
                </div>
                <div className="text-2xl font-black tracking-tight">{fighters.A.name}</div>
                <div className="mt-3">
                  <HpBar hp={fighters.A.hp} theme={fighters.A.theme} />
                </div>
              </div>

              <div className="rounded-[26px] border border-white/10 bg-black/30 p-4 text-center backdrop-blur-xl">
                <div className="mb-2 flex items-center justify-center gap-2">
                  <div className="rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">
                    {activeStageLabel}
                  </div>
                  <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55">
                    Raund {roundCount}
                  </div>
                </div>

                <div className="text-sm font-medium text-white/60">{arenaMessage}</div>

                <div className="mt-4 flex items-center justify-center gap-3">
                  <button
                    onClick={toggle}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/70"
                  >
                    {isFullscreen ? "Minimize" : "Fullscreen"}
                  </button>
                  <button className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/70">
                    Sound
                  </button>
                </div>
              </div>

              <div
                className={`rounded-[26px] border bg-black/25 p-4 backdrop-blur-xl ${rightTone.border} ${rightTone.glow}`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <div className={`text-xs font-semibold uppercase tracking-[0.2em] ${rightTone.text}`}>
                    Team B
                  </div>
                  <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-white/55">
                    3 HP
                  </div>
                </div>
                <div className="text-2xl font-black tracking-tight">{fighters.B.name}</div>
                <div className="mt-3 flex justify-end">
                  <HpBar hp={fighters.B.hp} theme={fighters.B.theme} />
                </div>
              </div>
            </div>
          </div>

          <div className="absolute inset-x-4 bottom-[32%] top-[18%] z-10">
            <TankDuelBridge
              ref={tankArenaRef}
              leftTeam={{
                name: fighters.A.name,
                hp: fighters.A.hp,
                tankImageUrl: tankLeftImg,
              }}
              rightTeam={{
                name: fighters.B.name,
                hp: fighters.B.hp,
                tankImageUrl: tankRightImg,
              }}
              message={arenaMessage}
            />
          </div>

          <div className="absolute inset-x-0 bottom-0 z-20 p-4 md:p-5 lg:p-6">
            <div className="grid gap-4 xl:grid-cols-[360px_1fr_360px]">
              <TeamAnswerPanel
                side="A"
                team={fighters.A}
                answer={answers.A}
                currentQuestion={currentQuestion}
                disabled={roundBusy}
                onAnswer={handleAnswer}
              />

              <div
                ref={questionPanelRef}
                className="rounded-[30px] border border-white/10 bg-black/35 p-5 backdrop-blur-2xl"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.22em] text-white/45">
                      Vocabulary Duel Question
                    </div>
                    <div className="mt-2 text-3xl font-black tracking-tight md:text-4xl">
                      {currentQuestion.word}
                    </div>
                  </div>
                  <div
                    className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                      currentQuestion.mode === "Sinonim"
                        ? "border-emerald-300/20 bg-emerald-400/10 text-emerald-200"
                        : "border-violet-300/20 bg-violet-400/10 text-violet-200"
                    }`}
                  >
                    {currentQuestion.mode}
                  </div>
                </div>

                <div className="rounded-[24px] border border-white/10 bg-white/[0.04] px-5 py-5">
                  <div className="text-lg font-semibold leading-8 text-white md:text-xl">
                    {currentQuestion.prompt}
                  </div>
                  {currentQuestion.explanation ? (
                    <div className="mt-3 text-sm text-white/45">
                      Izoh keyin ochiladi: {currentQuestion.explanation}
                    </div>
                  ) : null}
                </div>

                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-4">
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">
                      Natija mezoni
                    </div>
                    <div className="mt-2 text-sm font-medium text-white/75">
                      1. To‘g‘ri javob 2. Tezlik
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-4">
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">
                      Raund holati
                    </div>
                    <div className="mt-2 text-sm font-medium text-white/75">
                      {roundBusy ? "Animatsiya bajarilmoqda" : "Javoblar kutilmoqda"}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-4">
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-white/45">
                      So‘nggi xabar
                    </div>
                    <div className="mt-2 text-sm font-medium text-white/75">
                      {roundOutcome?.reason ?? "Jamoalar javob bermoqda"}
                    </div>
                  </div>
                </div>
              </div>

              <TeamAnswerPanel
                side="B"
                team={fighters.B}
                answer={answers.B}
                currentQuestion={currentQuestion}
                disabled={roundBusy}
                onAnswer={handleAnswer}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}