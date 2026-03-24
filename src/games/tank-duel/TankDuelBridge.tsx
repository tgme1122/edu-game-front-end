import React, {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  useEffect,
} from "react";
import gsap from "gsap";
import { TankSprite } from "./TankSprite";
import { useCanvasFx, type FxApi } from "./useCanvasFx";
import type { Side, Vec2 } from "./types";

export type TankDuelBridgeHandle = {
  fire: (attacker: Side, isFinalBlow: boolean) => Promise<void>;
};

type TankTeamView = {
  name: string;
  hp: number;
  tankImageUrl: string;
};

type TankDuelBridgeProps = {
  leftTeam: TankTeamView;
  rightTeam: TankTeamView;
  message?: string;
};

function getAnchorFromElement(
  el: HTMLElement,
  anchor: { x: number; y: number },
  containerEl: HTMLElement
): Vec2 {
  const rect = el.getBoundingClientRect();
  const c = containerEl.getBoundingClientRect();
  return {
    x: rect.left - c.left + rect.width * anchor.x,
    y: rect.top - c.top + rect.height * anchor.y,
  };
}

function TankDuelBridgeInner(
  { leftTeam, rightTeam, message }: TankDuelBridgeProps,
  ref: React.Ref<TankDuelBridgeHandle | null>
) {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const leftTankWrapRef = useRef<HTMLDivElement | null>(null);
  const rightTankWrapRef = useRef<HTMLDivElement | null>(null);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  const fx: FxApi = useCanvasFx(canvasRef);
  const [feed, setFeed] = useState(message ?? "Duelga tayyor");

  // keep banner in sync with external message
  useEffect(() => {
    if (typeof message === "string" && message.length > 0) {
      setFeed(message);
      if (bannerRef.current) {
        gsap.killTweensOf(bannerRef.current);
        gsap.fromTo(
          bannerRef.current,
          { opacity: 0, y: -8, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "power2.out" }
        );
      }
    }
  }, [message]);

  const muzzleOrigin = (side: Side) => {
    const arenaEl = arenaRef.current;
    if (!arenaEl) return null;
    const wrap = side === "left" ? leftTankWrapRef.current : rightTankWrapRef.current;
    if (!wrap) return null;
    // default muzzle anchor slightly oldinga va tepaga
    const anchor = { x: 0.87, y: 0.36 };
    return getAnchorFromElement(wrap, anchor, arenaEl);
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

    attackerEl.style.transformOrigin = "50% 50%";
    defenderEl.style.transformOrigin = "50% 60%";

    const tl = gsap.timeline();
    tl.to(attackerEl, {
      x: dir * 6,
      rotation: dir * 0.8,
      duration: 0.14,
      ease: "power2.out",
    })
      .to(
        attackerEl,
        {
          x: dir * -14,
          rotation: dir * -1.9,
          duration: 0.12,
          ease: "power3.out",
        },
        "<+=0.06"
      )
      .to(
        attackerEl,
        {
          x: 0,
          rotation: 0,
          duration: 0.32,
          ease: "expo.out",
        },
        "<+=0.08"
      );

    tl.add(() => fx.muzzleFlash(muzzle, dir), 0.16);
    tl.add(() => {
      void fx.spawnProjectile(muzzle, impact);
    }, 0.17);
    tl.add(() => fx.impact(impact, dir, isFinalBlow), 0.56);

    tl.to(
      defenderEl,
      {
        x: dir * 10,
        rotation: dir * 1.2,
        duration: 0.08,
        ease: "power2.out",
        yoyo: true,
        repeat: isFinalBlow ? 5 : 3,
      },
      0.56
    );

    if (isFinalBlow) {
      tl.to(
        defenderEl,
        {
          rotation: dir * 8,
          y: 22,
          opacity: 0.12,
          filter: "brightness(0.65) saturate(0.6)",
          duration: 0.7,
          ease: "power3.inOut",
        },
        0.7
      );
    } else {
      tl.to(
        defenderEl,
        {
          filter: "brightness(1.18)",
          duration: 0.12,
          ease: "power2.out",
          yoyo: true,
          repeat: 1,
        },
        0.56
      );
    }

    await tl.then();
  };

  useImperativeHandle(
    ref,
    () => ({
      async fire(attacker, isFinalBlow) {
        const defender: Side = attacker === "left" ? "right" : "left";
        await playTankShot(attacker, defender, isFinalBlow);
      },
    }),
    []
  );

  return (
    <div
      ref={arenaRef}
      className="relative h-full w-full overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(0,0,0,0.10))] shadow-[0_28px_60px_rgba(0,0,0,0.42)]"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 opacity-70 [mask-image:radial-gradient(70%_80%_at_50%_30%,black,transparent_70%)]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(120,240,255,0.18),transparent_55%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_65%,rgba(62,255,187,0.10),transparent_58%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_65%,rgba(122,88,255,0.10),transparent_58%)]" />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(0deg,rgba(0,0,0,0.55),transparent)]" />
      </div>

      <div className="relative z-10 flex h-full min-h-[260px] w-full items-end justify-between px-5 pb-5 md:min-h-[320px] md:px-8 md:pb-6">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        <div className="relative flex w-[46%] items-end md:w-[40%]">
          <div
            ref={leftTankWrapRef}
            className="relative h-[160px] w-full md:h-[210px] lg:h-[230px]"
            style={{ willChange: "transform, opacity, filter" }}
          >
            <TankSprite
              side="left"
              imgUrl={leftTeam.tankImageUrl}
              defeated={leftTeam.hp <= 0}
              className="h-full w-full"
            />
          </div>
        </div>

        <div className="relative flex w-[46%] items-end justify-end md:w-[40%]">
          <div
            ref={rightTankWrapRef}
            className="relative h-[160px] w-full md:h-[210px] lg:h-[230px]"
            style={{ willChange: "transform, opacity, filter" }}
          >
            <TankSprite
              side="left"
              imgUrl={rightTeam.tankImageUrl}
              defeated={rightTeam.hp <= 0}
              className="h-full w-full"
            />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-4 flex justify-center px-4">
          <div
            ref={bannerRef}
            className="rounded-[999px] border border-white/14 bg-[linear-gradient(180deg,rgba(255,255,255,0.10),rgba(0,0,0,0.08))] px-5 py-2 text-center shadow-[0_22px_44px_rgba(0,0,0,0.28)] backdrop-blur"
          >
            <div className="text-[10px] font-black uppercase tracking-[0.34em] text-white/65">
              Combat Feed
            </div>
            <div className="mt-0.5 text-sm font-extrabold text-white/92">{feed}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const TankDuelBridge = forwardRef(TankDuelBridgeInner);

