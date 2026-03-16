import {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { gsap } from "gsap";
import type { Question } from "../../types";
import type { Phase } from "../../useFrogQuiz";
import FrogSvg from "../FrogStyle";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

type Slot = { x: number; y: number };

function slotsFor(count: number): Slot[] {
  if (count <= 1) return [{ x: 0.5, y: 0.55 }];
  if (count === 2) {
    return [
      { x: 0.38, y: 0.62 },
      { x: 0.62, y: 0.62 },
    ];
  }
  if (count === 3) {
    return [
      { x: 0.26, y: 0.66 },
      { x: 0.5, y: 0.4 },
      { x: 0.74, y: 0.66 },
    ];
  }
  if (count === 4) {
    return [
      { x: 0.22, y: 0.66 },
      { x: 0.42, y: 0.44 },
      { x: 0.58, y: 0.44 },
      { x: 0.78, y: 0.66 },
    ];
  }
  return [
    { x: 0.18, y: 0.66 },
    { x: 0.34, y: 0.5 },
    { x: 0.5, y: 0.4 },
    { x: 0.66, y: 0.5 },
    { x: 0.82, y: 0.66 },
  ];
}

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function centerIn(el: HTMLElement, container: HTMLElement) {
  const c = container.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return {
    x: r.left - c.left + r.width / 2,
    y: r.top - c.top + r.height / 2,
    w: r.width,
    h: r.height,
  };
}

export default function GameScene({
  question,
  phase,
  roundKey,
  locked,
  selectedOpt,
  sinkingOpt,
  onPick,
  onJumpDone,
  onSinkDone,
}: {
  question: Question | null;
  phase: Phase;
  roundKey: number;
  locked: boolean;
  selectedOpt: number | null;
  sinkingOpt: number | null;
  onPick: (i: number) => void;
  onJumpDone?: () => void;
  onSinkDone?: () => void;
}) {
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const frogRef = useRef<HTMLDivElement | null>(null);
  const frogBodyRef = useRef<HTMLDivElement | null>(null);
  const padRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const followRef = useRef<HTMLButtonElement | null>(null);
  const followingRef = useRef(false);
  const padFloatTweensRef = useRef<gsap.core.Tween[]>([]);

  const opts = question?.options ?? [];
  const count = opts.length;
  const safeCount = clamp(count, 1, 5);
  const slots = useMemo(() => slotsFor(safeCount), [safeCount]);
  const defaultIndex = useMemo(() => Math.floor(safeCount / 2), [safeCount]);

  const registerPad = (i: number, el: HTMLButtonElement | null) => {
    padRefs.current[i] = el;
  };

  const killPadFloat = useCallback(() => {
    padFloatTweensRef.current.forEach((t) => t.kill());
    padFloatTweensRef.current = [];
  }, []);

  const pausePadFloat = useCallback((paused: boolean) => {
    padFloatTweensRef.current.forEach((t) => t.paused(paused));
  }, []);

  const startPadFloat = useCallback(
    (pads: HTMLButtonElement[]) => {
      killPadFloat();
      padFloatTweensRef.current = pads.map((el, i) => {
        const ampY = 6 + (i % 3) * 1.8;
        const ampR = 1.4 + (i % 2) * 0.6;
        const dur = 2.8 + i * 0.35;

        return gsap.to(el, {
          y: `+=${ampY}`,
          rotation: `+=${i % 2 === 0 ? ampR : -ampR}`,
          duration: dur,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          overwrite: true,
        });
      });
    },
    [killPadFloat]
  );

  const tickFollow = useCallback(() => {
    const frogEl = frogRef.current;
    const sceneEl = sceneRef.current;
    const target = followRef.current;
    if (!frogEl || !sceneEl || !target) return;

    const p = centerIn(target, sceneEl);
    gsap.set(frogEl, {
      x: p.x,
      y: p.y - p.h * 0.14,
      xPercent: -50,
      yPercent: -60,
      opacity: 1,
    });
  }, []);

  const stopFollow = useCallback(() => {
    if (!followingRef.current) return;
    gsap.ticker.remove(tickFollow);
    followingRef.current = false;
  }, [tickFollow]);

  const startFollow = useCallback(
    (target: HTMLButtonElement | null) => {
      if (!target) return;
      followRef.current = target;
      if (followingRef.current) return;
      followingRef.current = true;
      gsap.ticker.add(tickFollow);
    },
    [tickFollow]
  );

  useEffect(() => {
    return () => {
      stopFollow();
      killPadFloat();
    };
  }, [killPadFloat, stopFollow]);

  useLayoutEffect(() => {
    const sceneEl = sceneRef.current;
    if (!sceneEl) return;
    const ctx = gsap.context(() => {
      gsap.set(sceneEl, { willChange: "transform" });
    }, sceneEl);
    return () => ctx.revert();
  }, []);

  // Decorative pads: slow, elegant drift (framing only).
  useLayoutEffect(() => {
    const sceneEl = sceneRef.current;
    if (!sceneEl) return;

    const pads = Array.from(sceneEl.querySelectorAll<HTMLElement>(".fq2-decorPad"));
    if (!pads.length) return;

    const tweens = pads.map((el, i) => {
      const ampY = 10 + (i % 3) * 3;
      const ampR = 2 + (i % 2) * 1;
      const dur = 7.2 + i * 0.6;

      return gsap.to(el, {
        y: `+=${ampY}`,
        rotation: `+=${i % 2 === 0 ? ampR : -ampR}`,
        duration: dur,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    });

    return () => {
      tweens.forEach((t) => t.kill());
    };
  }, []);

  // Round enter: pads + frog appear in centered formation.
  useEffect(() => {
    const frogEl = frogRef.current;
    const frogBodyEl = frogBodyRef.current;
    const pads = padRefs.current.filter(Boolean) as HTMLButtonElement[];

    if (!frogEl || !frogBodyEl || !pads.length) return;

    stopFollow();
    killPadFloat();
    gsap.killTweensOf([frogEl, frogBodyEl]);

    const target = padRefs.current[defaultIndex] ?? null;
    followRef.current = target;

    const tl = gsap.timeline();

    tl.set(pads, { opacity: 0, y: 26, scale: 0.96 });
    tl.set(frogEl, { opacity: 0, scale: 0.96 });

    tl.to(pads, {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.46,
      ease: "back.out(1.8)",
      stagger: 0.045,
    });

    tl.add(() => tickFollow(), "<+0.05");

    tl.to(
      frogEl,
      {
        opacity: 1,
        scale: 1,
        duration: 0.3,
        ease: "power2.out",
      },
      "<+0.05"
    );

    tl.fromTo(
      frogBodyEl,
      { y: 6, scaleY: 0.95, scaleX: 1.04 },
      { y: 0, scaleY: 1, scaleX: 1, duration: 0.4, ease: "elastic.out(1, 0.6)" },
      "<"
    );

    tl.add(() => startFollow(target), "<");
    tl.add(() => startPadFloat(pads), ">");

    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundKey, defaultIndex, killPadFloat, startFollow, startPadFloat, stopFollow, tickFollow]);

  // Frog idle breathing while waiting.
  useEffect(() => {
    const frogBodyEl = frogBodyRef.current;
    if (!frogBodyEl) return;

    gsap.killTweensOf(frogBodyEl);

    if (phase === "waiting") {
      const t = gsap.to(frogBodyEl, {
        y: -4,
        scale: 1.015,
        duration: 1.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        transformOrigin: "50% 80%",
      });
      return () => {
        t.kill();
      };
    }

    gsap.set(frogBodyEl, { y: 0, scale: 1, rotation: 0, scaleX: 1, scaleY: 1 });
  }, [phase]);

  // Jump arc to selected pad.
  useEffect(() => {
    if (phase !== "jumping") return;
    if (selectedOpt == null) return;

    const sceneEl = sceneRef.current;
    const frogEl = frogRef.current;
    const frogBodyEl = frogBodyRef.current;
    const targetEl = padRefs.current[selectedOpt];
    const fromEl = followRef.current ?? padRefs.current[defaultIndex];

    if (!sceneEl || !frogEl || !frogBodyEl || !targetEl || !fromEl) return;

    stopFollow();
    pausePadFloat(true);
    gsap.killTweensOf([frogEl, frogBodyEl]);

    const from = centerIn(fromEl, sceneEl);
    const to = centerIn(targetEl, sceneEl);
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const jumpHeight = clamp(Math.abs(dx) * 0.22 + 110, 120, 190);

    gsap.to(fromEl, {
      scaleX: 1.04,
      scaleY: 0.96,
      duration: 0.12,
      yoyo: true,
      repeat: 1,
      ease: "sine.inOut",
    });

    gsap.to(targetEl, {
      scale: 1.02,
      duration: 0.16,
      yoyo: true,
      repeat: 1,
      ease: "sine.inOut",
      delay: 0.18,
    });

    const tl = gsap.timeline({
      onComplete: () => {
        followRef.current = targetEl;
        startFollow(targetEl);
        pausePadFloat(false);
        onJumpDone?.();
      },
    });

    tl.set(frogEl, {
      x: from.x,
      y: from.y - from.h * 0.14,
      xPercent: -50,
      yPercent: -60,
      opacity: 1,
    });

    // Prepare jump
    tl.to(frogBodyEl, { scaleX: 1.12, scaleY: 0.86, duration: 0.12, ease: "power1.out" }, 0);
    tl.to(frogBodyEl, { scaleX: 0.92, scaleY: 1.14, duration: 0.1, ease: "power1.in" }, 0.12);

    // Arc
    tl.to(
      frogEl,
      {
        x: from.x + dx * 0.5,
        y: from.y - from.h * 0.14 + dy * 0.5 - jumpHeight,
        duration: 0.28,
        ease: "power2.out",
      },
      0.14
    );
    tl.to(
      frogBodyEl,
      { rotation: dx > 0 ? 7 : -7, duration: 0.18, ease: "power1.out" },
      0.16
    );
    tl.to(
      frogEl,
      {
        x: to.x,
        y: to.y - to.h * 0.14,
        duration: 0.3,
        ease: "power2.in",
      },
      0.42
    );

    // Landing bounce
    tl.to(frogBodyEl, { rotation: 0, scaleX: 1.08, scaleY: 0.9, duration: 0.1, ease: "power1.in" }, 0.56);
    tl.to(frogBodyEl, { scaleX: 0.98, scaleY: 1.04, duration: 0.12, ease: "power1.out" }, 0.66);
    tl.to(frogBodyEl, { scaleX: 1, scaleY: 1, duration: 0.16, ease: "back.out(2.2)" }, 0.78);

    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultIndex, onJumpDone, pausePadFloat, phase, selectedOpt, startFollow, stopFollow, tickFollow]);

  // Wrong answer: sink frog and selected pad.
  useEffect(() => {
    if (phase !== "resolve-wrong") return;

    const sceneEl = sceneRef.current;
    const frogEl = frogRef.current;
    const frogBodyEl = frogBodyRef.current;
    const targetIndex = sinkingOpt ?? selectedOpt ?? defaultIndex;
    const targetEl = padRefs.current[targetIndex];

    if (!sceneEl || !frogEl || !frogBodyEl || !targetEl) return;

    stopFollow();
    pausePadFloat(true);
    gsap.killTweensOf([frogEl, frogBodyEl, targetEl]);

    const to = centerIn(targetEl, sceneEl);

    const tl = gsap.timeline({
      onComplete: () => {
        pausePadFloat(false);
        onSinkDone?.();
      },
    });

    tl.set(frogEl, {
      x: to.x,
      y: to.y - to.h * 0.14,
      xPercent: -50,
      yPercent: -60,
      opacity: 1,
    });

    tl.to(frogBodyEl, { scaleX: 1.05, scaleY: 0.95, duration: 0.1, ease: "power1.out" }, 0);

    tl.to(
      targetEl,
      {
        y: "+=70",
        opacity: 0.12,
        scale: 0.92,
        duration: 0.85,
        ease: "power2.in",
      },
      0.02
    );

    tl.to(
      frogEl,
      {
        y: to.y + 140,
        opacity: 0,
        duration: 0.78,
        ease: "power2.in",
      },
      0.06
    );

    tl.to(
      frogBodyEl,
      {
        rotation: 16,
        scale: 0.86,
        duration: 0.78,
        ease: "power2.in",
      },
      0.06
    );

    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultIndex, onSinkDone, pausePadFloat, phase, selectedOpt, sinkingOpt, stopFollow, tickFollow]);

  // Grouped exit: pads drift away after resolution.
  useEffect(() => {
    if (phase !== "round-exit") return;

    const frogEl = frogRef.current;
    const frogBodyEl = frogBodyRef.current;
    const pads = padRefs.current.filter(Boolean) as HTMLButtonElement[];
    if (!frogEl || !frogBodyEl || !pads.length) return;

    stopFollow();
    killPadFloat();
    gsap.killTweensOf([frogEl, frogBodyEl, ...pads]);

    const tl = gsap.timeline();
    tl.to(
      pads,
      {
        y: "+=90",
        opacity: 0,
        scale: 0.96,
        duration: 0.5,
        ease: "power2.in",
        stagger: 0.045,
      },
      0
    );
    tl.to(
      frogEl,
      {
        opacity: 0,
        scale: 0.96,
        duration: 0.25,
        ease: "power2.in",
      },
      0.06
    );
    tl.to(
      frogBodyEl,
      {
        y: 10,
        duration: 0.25,
        ease: "power2.in",
      },
      0.06
    );

    return () => {
      tl.kill();
    };
  }, [killPadFloat, phase, stopFollow]);

  // Success reaction (after landing).
  useEffect(() => {
    if (phase !== "resolve-correct") return;
    const frogBodyEl = frogBodyRef.current;
    if (!frogBodyEl) return;

    gsap.killTweensOf(frogBodyEl);
    const tl = gsap.timeline();
    tl.to(frogBodyEl, { y: -8, duration: 0.14, ease: "power2.out" });
    tl.to(frogBodyEl, { y: 0, duration: 0.18, ease: "bounce.out" });
    tl.to(frogBodyEl, { rotation: 6, duration: 0.12, ease: "power1.out" }, 0);
    tl.to(frogBodyEl, { rotation: 0, duration: 0.2, ease: "power1.inOut" }, 0.12);
    return () => {
      tl.kill();
    };
  }, [phase]);

  return (
    <div className="fq2-scene" ref={sceneRef}>
      <div className="fq2-waterFlow fq2-waterFlowA" aria-hidden />
      <div className="fq2-waterFlow fq2-waterFlowB" aria-hidden />

      <div className="fq2-decor" aria-hidden>
        <div className="fq2-decorPad d1" />
        <div className="fq2-decorPad d2" />
        <div className="fq2-decorPad d3" />
        <div className="fq2-decorPad d4" />
        <div className="fq2-decorPad d5" />
        <div className="fq2-decorPad d6" />
      </div>

      <div className="fq2-cluster" data-count={safeCount}>
        {opts.slice(0, 5).map((opt, i) => {
          const slot = slots[i] ?? { x: 0.5, y: 0.55 };
          const isSelected = selectedOpt === i;
          const isSinking = sinkingOpt === i;

          return (
            <div
              key={`${question?.id ?? "q"}-${i}`}
              className="fq2-padSlot"
              style={
                {
                  ["--sx" as string]: slot.x,
                  ["--sy" as string]: slot.y,
                } as CSSProperties
              }
            >
              <button
                ref={(el) => registerPad(i, el)}
                type="button"
                className={[
                  "fq2-pad",
                  isSelected ? "is-selected" : "",
                  isSinking ? "is-sinking" : "",
                ].join(" ")}
                disabled={locked}
                onClick={() => onPick(i)}
              >
                <span className="fq2-padBadge" aria-hidden>
                  {LETTERS[i] ?? String(i + 1)}
                </span>
                <span className="fq2-padText">{opt}</span>
              </button>
            </div>
          );
        })}
      </div>

      <div className="fq2-frog" ref={frogRef} aria-hidden>
        <div className="fq2-frogBody" ref={frogBodyRef}>
          <FrogSvg className="fq2-frogSvg" />
        </div>
      </div>
    </div>
  );
}
