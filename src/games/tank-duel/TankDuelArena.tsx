import  { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { TankSprite } from "./TankSprite";
import { useCanvasFx } from "./useCanvasFx";
import { useFullscreen } from "./useFullscreen";
import type { Side, TeamModel, Vec2 } from "./types";

type AnswerMeta = { correct: boolean; timeMs: number };

function pickOutcome(left: AnswerMeta, right: AnswerMeta): { winner: Side; loser: Side } {
  if (left.correct && right.correct) {
    const winner: Side = left.timeMs <= right.timeMs ? "left" : "right";
    return { winner, loser: winner === "left" ? "right" : "left" };
  }
  if (left.correct !== right.correct) {
    const winner: Side = left.correct ? "left" : "right";
    return { winner, loser: winner === "left" ? "right" : "left" };
  }
  const winner: Side = left.timeMs <= right.timeMs ? "left" : "right";
  return { winner, loser: winner === "left" ? "right" : "left" };
}

function getAnchorFromElement(el: HTMLElement, anchor: { x: number; y: number }, containerEl: HTMLElement): Vec2 {
  const rect = el.getBoundingClientRect();
  const c = containerEl.getBoundingClientRect();
  return {
    x: rect.left - c.left + rect.width * anchor.x,
    y: rect.top - c.top + rect.height * anchor.y,
  };
}

function HpPips({ hp, max = 3, tone }: { hp: number; max?: number; tone: "blue" | "violet" }) {
  const fill = tone === "blue" ? "bg-sky-300" : "bg-violet-300";
  const empty = "bg-white/10";
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: max }).map((_, i) => {
        const on = i < hp;
        return (
          <div
            key={i}
            className={`h-2.5 w-10 rounded-full ${on ? fill : empty} shadow-[0_0_0_1px_rgba(255,255,255,0.16)_inset]`}
          />
        );
      })}
    </div>
  );
}

export default function TankDuelArena() {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const leftTankWrapRef = useRef<HTMLDivElement | null>(null);
  const rightTankWrapRef = useRef<HTMLDivElement | null>(null);

  const leftHudRef = useRef<HTMLDivElement | null>(null);
  const rightHudRef = useRef<HTMLDivElement | null>(null);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  const fx = useCanvasFx(canvasRef);
  const { isFullscreen, toggle: toggleFullscreen } = useFullscreen(arenaRef);

  const [teams, setTeams] = useState<Record<Side, TeamModel>>({
    left: {
      id: "left",
      name: "Team Atlas",
      hp: 3,
      tankImageUrl: "/assets/tank.png",
      muzzle: { x: 0.87, y: 0.36 },
    },
    right: {
      id: "right",
      name: "Team Nova",
      hp: 3,
      tankImageUrl: "/assets/tank.png",
      muzzle: { x: 0.87, y: 0.36 },
    },
  });

  const [round, setRound] = useState(1);
  const [question, setQuestion] = useState({
    prompt: "Translate: “resilient”",
    options: ["mo'rt", "chidamli", "shoshqaloq", "yumshoq"],
  });

  const [leftAnswer, setLeftAnswer] = useState<AnswerMeta>({ correct: true, timeMs: 1680 });
  const [rightAnswer, setRightAnswer] = useState<AnswerMeta>({ correct: true, timeMs: 2140 });
  const [isAnimating, setIsAnimating] = useState(false);
  const [feed, setFeed] = useState("Awaiting resolution");

  const defeated = useMemo(
    () => ({ left: teams.left.hp <= 0, right: teams.right.hp <= 0 }),
    [teams.left.hp, teams.right.hp]
  );

  useLayoutEffect(() => {
    if (!bannerRef.current) return;
    gsap.set(bannerRef.current, { y: -10, opacity: 0, scale: 0.98 });
    gsap.to(bannerRef.current, { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: "power3.out" });
  }, []);

  useEffect(() => {
    const el = bannerRef.current;
    if (!el) return;
    gsap.killTweensOf(el);
    gsap.fromTo(el, { opacity: 0, y: -12, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" });
  }, [round]);

  const animateHudHit = (side: Side) => {
    const el = side === "left" ? leftHudRef.current : rightHudRef.current;
    if (!el) return;
    gsap.killTweensOf(el);
    gsap.fromTo(
      el,
      { scale: 1, filter: "brightness(1)" },
      { scale: 1.04, filter: "brightness(1.18)", duration: 0.12, ease: "power2.out", yoyo: true, repeat: 1 }
    );
  };

  const animateFeed = async (text: string, tone: "good" | "bad") => {
    setFeed(text);
    const el = bannerRef.current;
    if (!el) return;
    el.style.setProperty(
      "background",
      tone === "good"
        ? "linear-gradient(180deg, rgba(62,255,187,0.22), rgba(0,0,0,0.06))"
        : "linear-gradient(180deg, rgba(255,94,94,0.22), rgba(0,0,0,0.06))"
    );
    await gsap.timeline().to(el, { scale: 1.01, duration: 0.14, ease: "power2.out" }).to(el, { scale: 1, duration: 0.22, ease: "expo.out" }).then();
  };

  const muzzleOrigin = (side: Side) => {
    const arenaEl = arenaRef.current;
    if (!arenaEl) return null;
    const wrap = side === "left" ? leftTankWrapRef.current : rightTankWrapRef.current;
    if (!wrap) return null;
    return getAnchorFromElement(wrap, teams[side].muzzle, arenaEl);
  };

  const impactPoint = (side: Side) => {
    const arenaEl = arenaRef.current;
    if (!arenaEl) return null;
    const wrap = side === "left" ? leftTankWrapRef.current : rightTankWrapRef.current;
    if (!wrap) return null;
    const rect = wrap.getBoundingClientRect();
    const c = arenaEl.getBoundingClientRect();
    return {
      x: rect.left - c.left + (side === "left" ? rect.width * 0.72 : rect.width * 0.28),
      y: rect.top - c.top + rect.height * 0.52,
    };
  };

  const playTankShot = async (attacker: Side, defender: Side, isFinalBlow: boolean) => {
    const attackerEl = attacker === "left" ? leftTankWrapRef.current : rightTankWrapRef.current;
    const defenderEl = defender === "left" ? leftTankWrapRef.current : rightTankWrapRef.current;
    if (!attackerEl || !defenderEl) return;

    const dir = attacker === "left" ? -1 : 1;
    const muzzle = muzzleOrigin(attacker);
    const impact = impactPoint(defender);
    if (!muzzle || !impact) return;

    attackerEl.style.transformOrigin = `${teams[attacker].muzzle.x * 100}% ${teams[attacker].muzzle.y * 100}%`;
    defenderEl.style.transformOrigin = "50% 60%";

    const tl = gsap.timeline();
    tl.to(attackerEl, { x: dir * 6, rotation: dir * 0.8, duration: 0.14, ease: "power2.out" })
      .to(attackerEl, { x: dir * -14, rotation: dir * -1.9, duration: 0.12, ease: "power3.out" }, "<+=0.06")
      .to(attackerEl, { x: 0, rotation: 0, duration: 0.32, ease: "expo.out" }, "<+=0.08");

    tl.add(() => fx.muzzleFlash(muzzle, dir), 0.16);
    tl.add(async () => fx.spawnProjectile(muzzle, impact), 0.17);
    tl.add(() => fx.impact(impact, dir, isFinalBlow), 0.56);

    tl.to(
      defenderEl,
      { x: dir * 10, rotation: dir * 1.2, duration: 0.08, ease: "power2.out", yoyo: true, repeat: isFinalBlow ? 5 : 3 },
      0.56
    );

    if (isFinalBlow) {
      tl.to(defenderEl, { rotation: dir * 8, y: 22, opacity: 0.12, filter: "brightness(0.65) saturate(0.6)", duration: 0.7, ease: "power3.inOut" }, 0.7);
    } else {
      tl.to(defenderEl, { filter: "brightness(1.18)", duration: 0.12, ease: "power2.out", yoyo: true, repeat: 1 }, 0.56);
    }

    await tl.then();
  };

  const nextQuestion = () => {
    const pool = [
      { prompt: "Translate: “diligent”", options: ["dangasa", "mehnatkash", "xiralashgan", "xavfli"] },
      { prompt: "Translate: “swift”", options: ["tez", "og'ir", "uzun", "qimmat"] },
      { prompt: "Translate: “fragile”", options: ["mustahkam", "loyqa", "mo'rt", "keng"] },
    ];
    setQuestion(pool[(round + pool.length) % pool.length]!);
  };

  const playRound = async () => {
    if (isAnimating || defeated.left || defeated.right) return;
    setIsAnimating(true);
    fx.clear();

    const { winner: attacker, loser: defender } = pickOutcome(leftAnswer, rightAnswer);
    await animateFeed(`${teams[attacker].name} fires`, "good");

    const isFinal = teams[defender].hp - 1 <= 0;
    await playTankShot(attacker, defender, isFinal);

    setTeams((prev) => ({ ...prev, [defender]: { ...prev[defender], hp: Math.max(0, prev[defender].hp - 1) } }));
    animateHudHit(defender);

    if (isFinal) {
      await animateFeed(`${teams[defender].name} destroyed`, "bad");
      setIsAnimating(false);
      return;
    }

    await animateFeed(`Round ${round} complete`, "good");
    setRound((r) => r + 1);
    nextQuestion();
    setLeftAnswer({ correct: Math.random() > 0.18, timeMs: 1500 + Math.round(Math.random() * 900) });
    setRightAnswer({ correct: Math.random() > 0.18, timeMs: 1500 + Math.round(Math.random() * 900) });
    setIsAnimating(false);
  };

  const reset = () => {
    setIsAnimating(false);
    fx.clear();
    setTeams((prev) => ({
      left: { ...prev.left, hp: 3 },
      right: { ...prev.right, hp: 3 },
    }));
    setRound(1);
    setFeed("Awaiting resolution");
    setQuestion({ prompt: "Translate: “resilient”", options: ["mo'rt", "chidamli", "shoshqaloq", "yumshoq"] });
    setLeftAnswer({ correct: true, timeMs: 1680 });
    setRightAnswer({ correct: true, timeMs: 2140 });
    if (leftTankWrapRef.current) gsap.set(leftTankWrapRef.current, { clearProps: "all" });
    if (rightTankWrapRef.current) gsap.set(rightTankWrapRef.current, { clearProps: "all" });
  };

  return (
    <div ref={arenaRef} className="relative min-h-screen w-full bg-[#070b14] text-white">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(1100px 520px at 50% 10%, rgba(120,240,255,0.15), transparent 60%), radial-gradient(900px 420px at 20% 40%, rgba(122,88,255,0.10), transparent 55%), radial-gradient(900px 420px at 80% 40%, rgba(62,255,187,0.07), transparent 55%), linear-gradient(180deg, rgba(10,14,28,1) 0%, rgba(4,6,12,1) 100%)",
        }}
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1680px] flex-col gap-4 px-4 py-5 md:px-6 md:py-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-white/10 shadow-[0_0_0_1px_rgba(255,255,255,0.14)_inset] backdrop-blur">
              <div className="grid h-full w-full place-items-center text-xs font-black tracking-[0.18em] text-white/80">DUEL</div>
            </div>
            <div>
              <div className="text-[13px] font-black uppercase tracking-[0.24em] text-white/80">Tank Vocabulary Clash</div>
              <div className="text-sm font-semibold text-white/85">Round {round}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleFullscreen}
              className="rounded-xl bg-white/8 px-3 py-2 text-xs font-black uppercase tracking-[0.22em] text-white/85 shadow-[0_0_0_1px_rgba(255,255,255,0.14)_inset] hover:bg-white/10 active:scale-[0.98]"
            >
              {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            </button>
            <button
              type="button"
              onClick={reset}
              className="rounded-xl bg-white/8 px-3 py-2 text-xs font-black uppercase tracking-[0.22em] text-white/85 shadow-[0_0_0_1px_rgba(255,255,255,0.14)_inset] hover:bg-white/10 active:scale-[0.98]"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr,2.2fr,1fr]">
          <div ref={leftHudRef} className="rounded-2xl border border-white/10 bg-white/6 px-4 py-3 shadow-[0_16px_40px_rgba(0,0,0,0.25)] backdrop-blur">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[12px] font-black uppercase tracking-[0.22em] text-sky-200/90">{teams.left.name}</div>
                <div className="mt-1 text-xs text-white/70">HP</div>
              </div>
              <HpPips hp={teams.left.hp} tone="blue" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-black/20 px-3 py-2 shadow-[0_0_0_1px_rgba(255,255,255,0.10)_inset]">
                <div className="text-[10px] font-black uppercase tracking-[0.22em] text-white/60">Correct</div>
                <div className="mt-1 text-sm font-extrabold text-white/92">{leftAnswer.correct ? "Yes" : "No"}</div>
              </div>
              <div className="rounded-xl bg-black/20 px-3 py-2 shadow-[0_0_0_1px_rgba(255,255,255,0.10)_inset]">
                <div className="text-[10px] font-black uppercase tracking-[0.22em] text-white/60">Time</div>
                <div className="mt-1 text-sm font-extrabold text-white/92">{(leftAnswer.timeMs / 1000).toFixed(2)}s</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/6 p-4 shadow-[0_16px_40px_rgba(0,0,0,0.25)] backdrop-blur">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[12px] font-black uppercase tracking-[0.22em] text-white/70">Question</div>
                <div className="mt-2 text-lg font-extrabold text-white/95">{question.prompt}</div>
              </div>
              <button
                type="button"
                disabled={isAnimating || defeated.left || defeated.right}
                onClick={playRound}
                className={`h-11 rounded-2xl px-5 text-xs font-black uppercase tracking-[0.24em] shadow-[0_18px_34px_rgba(0,0,0,0.32)] transition ${
                  isAnimating || defeated.left || defeated.right
                    ? "cursor-not-allowed bg-white/10 text-white/55"
                    : "bg-[linear-gradient(180deg,rgba(120,240,255,0.85),rgba(72,150,255,0.80))] text-[#051023] hover:brightness-[1.04] active:scale-[0.99]"
                }`}
              >
                {defeated.left || defeated.right ? "Match Over" : isAnimating ? "Resolving..." : "Resolve Round"}
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
              {question.options.map((opt, idx) => (
                <div key={opt} className="rounded-2xl bg-black/20 px-3 py-3 text-sm font-semibold shadow-[0_0_0_1px_rgba(255,255,255,0.10)_inset]">
                  <div className="text-[10px] font-black uppercase tracking-[0.24em] text-white/60">{String.fromCharCode(65 + idx)}</div>
                  <div className="mt-1 text-white/90">{opt}</div>
                </div>
              ))}
            </div>
          </div>

          <div ref={rightHudRef} className="rounded-2xl border border-white/10 bg-white/6 px-4 py-3 shadow-[0_16px_40px_rgba(0,0,0,0.25)] backdrop-blur">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[12px] font-black uppercase tracking-[0.22em] text-violet-200/90">{teams.right.name}</div>
                <div className="mt-1 text-xs text-white/70">HP</div>
              </div>
              <HpPips hp={teams.right.hp} tone="violet" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-black/20 px-3 py-2 shadow-[0_0_0_1px_rgba(255,255,255,0.10)_inset]">
                <div className="text-[10px] font-black uppercase tracking-[0.22em] text-white/60">Correct</div>
                <div className="mt-1 text-sm font-extrabold text-white/92">{rightAnswer.correct ? "Yes" : "No"}</div>
              </div>
              <div className="rounded-xl bg-black/20 px-3 py-2 shadow-[0_0_0_1px_rgba(255,255,255,0.10)_inset]">
                <div className="text-[10px] font-black uppercase tracking-[0.22em] text-white/60">Time</div>
                <div className="mt-1 text-sm font-extrabold text-white/92">{(rightAnswer.timeMs / 1000).toFixed(2)}s</div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(0,0,0,0.10))] shadow-[0_28px_60px_rgba(0,0,0,0.42)]">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 opacity-70 [mask-image:radial-gradient(70%_80%_at_50%_30%,black,transparent_70%)]">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(120,240,255,0.18),transparent_55%)]" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_65%,rgba(62,255,187,0.10),transparent_58%)]" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_65%,rgba(122,88,255,0.10),transparent_58%)]" />
            </div>
            <div className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(0deg,rgba(0,0,0,0.55),transparent)]" />
          </div>

          <div className="relative z-10 flex h-[520px] w-full items-end justify-between px-5 pb-6 md:h-[600px] md:px-8 md:pb-8">
            <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

            <div className="relative flex w-[46%] items-end md:w-[40%]">
              <div ref={leftTankWrapRef} className="relative h-[220px] w-full md:h-[260px]" style={{ willChange: "transform, opacity, filter" }}>
                <TankSprite side="left" imgUrl={teams.left.tankImageUrl} defeated={defeated.left} className="h-full w-full" />
              </div>
            </div>

            <div className="relative flex w-[46%] items-end justify-end md:w-[40%]">
              <div ref={rightTankWrapRef} className="relative h-[220px] w-full md:h-[260px]" style={{ willChange: "transform, opacity, filter" }}>
                <TankSprite side="right" imgUrl={teams.right.tankImageUrl} defeated={defeated.right} className="h-full w-full" />
              </div>
            </div>

            <div className="pointer-events-none absolute inset-x-0 top-4 flex justify-center px-4">
              <div ref={bannerRef} className="rounded-[999px] border border-white/14 bg-[linear-gradient(180deg,rgba(255,255,255,0.10),rgba(0,0,0,0.08))] px-5 py-2 text-center shadow-[0_22px_44px_rgba(0,0,0,0.28)] backdrop-blur">
                <div className="text-[10px] font-black uppercase tracking-[0.34em] text-white/65">Combat Feed</div>
                <div className="mt-0.5 text-sm font-extrabold text-white/92">{feed}</div>
              </div>
            </div>
          </div>

          <div className="relative z-10 border-t border-white/10 bg-black/20 px-4 py-4 md:px-6">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr,1fr,auto] md:items-center">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isAnimating || defeated.left || defeated.right}
                  onClick={() => setLeftAnswer((s) => ({ ...s, correct: !s.correct }))}
                  className={`rounded-xl px-3 py-2 text-xs font-black uppercase tracking-[0.22em] shadow-[0_0_0_1px_rgba(255,255,255,0.12)_inset] ${
                    isAnimating || defeated.left || defeated.right ? "cursor-not-allowed bg-white/8 text-white/45" : leftAnswer.correct ? "bg-sky-500/18 text-sky-100" : "bg-white/6 text-white/78 hover:bg-white/8"
                  }`}
                >
                  Left {leftAnswer.correct ? "Correct" : "Wrong"}
                </button>
                <button
                  type="button"
                  disabled={isAnimating || defeated.left || defeated.right}
                  onClick={() => setLeftAnswer((s) => ({ ...s, timeMs: Math.max(600, s.timeMs - 160) }))}
                  className={`rounded-xl px-3 py-2 text-xs font-black uppercase tracking-[0.22em] shadow-[0_0_0_1px_rgba(255,255,255,0.12)_inset] ${
                    isAnimating || defeated.left || defeated.right ? "cursor-not-allowed bg-white/8 text-white/45" : "bg-white/6 text-white/78 hover:bg-white/8"
                  }`}
                >
                  Left Faster
                </button>
                <button
                  type="button"
                  disabled={isAnimating || defeated.left || defeated.right}
                  onClick={() => setLeftAnswer((s) => ({ ...s, timeMs: Math.max(600, s.timeMs + 160) }))}
                  className={`rounded-xl px-3 py-2 text-xs font-black uppercase tracking-[0.22em] shadow-[0_0_0_1px_rgba(255,255,255,0.12)_inset] ${
                    isAnimating || defeated.left || defeated.right ? "cursor-not-allowed bg-white/8 text-white/45" : "bg-white/6 text-white/78 hover:bg-white/8"
                  }`}
                >
                  Left Slower
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 md:justify-center">
                <button
                  type="button"
                  disabled={isAnimating || defeated.left || defeated.right}
                  onClick={() => setRightAnswer((s) => ({ ...s, correct: !s.correct }))}
                  className={`rounded-xl px-3 py-2 text-xs font-black uppercase tracking-[0.22em] shadow-[0_0_0_1px_rgba(255,255,255,0.12)_inset] ${
                    isAnimating || defeated.left || defeated.right ? "cursor-not-allowed bg-white/8 text-white/45" : rightAnswer.correct ? "bg-violet-500/18 text-violet-100" : "bg-white/6 text-white/78 hover:bg-white/8"
                  }`}
                >
                  Right {rightAnswer.correct ? "Correct" : "Wrong"}
                </button>
                <button
                  type="button"
                  disabled={isAnimating || defeated.left || defeated.right}
                  onClick={() => setRightAnswer((s) => ({ ...s, timeMs: Math.max(600, s.timeMs - 160) }))}
                  className={`rounded-xl px-3 py-2 text-xs font-black uppercase tracking-[0.22em] shadow-[0_0_0_1px_rgba(255,255,255,0.12)_inset] ${
                    isAnimating || defeated.left || defeated.right ? "cursor-not-allowed bg-white/8 text-white/45" : "bg-white/6 text-white/78 hover:bg-white/8"
                  }`}
                >
                  Right Faster
                </button>
                <button
                  type="button"
                  disabled={isAnimating || defeated.left || defeated.right}
                  onClick={() => setRightAnswer((s) => ({ ...s, timeMs: Math.max(600, s.timeMs + 160) }))}
                  className={`rounded-xl px-3 py-2 text-xs font-black uppercase tracking-[0.22em] shadow-[0_0_0_1px_rgba(255,255,255,0.12)_inset] ${
                    isAnimating || defeated.left || defeated.right ? "cursor-not-allowed bg-white/8 text-white/45" : "bg-white/6 text-white/78 hover:bg-white/8"
                  }`}
                >
                  Right Slower
                </button>
              </div>

              <div className="flex items-center gap-2 md:justify-end">
                <button
                  type="button"
                  disabled={isAnimating || defeated.left || defeated.right}
                  onClick={playRound}
                  className={`h-11 rounded-2xl px-5 text-xs font-black uppercase tracking-[0.24em] shadow-[0_18px_34px_rgba(0,0,0,0.32)] transition ${
                    isAnimating || defeated.left || defeated.right ? "cursor-not-allowed bg-white/10 text-white/55" : "bg-[linear-gradient(180deg,rgba(62,255,187,0.86),rgba(35,184,150,0.84))] text-[#04120e] hover:brightness-[1.04] active:scale-[0.99]"
                  }`}
                >
                  Fire Sequence
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
