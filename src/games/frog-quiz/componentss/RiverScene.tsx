import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { DECORATIVE_LANES, GAMEPLAY_PATHS } from "../data/gameplayPaths";
import { FrogActor } from "./FrogActor";
import { GameplayPadLayer } from "./GameplayPadLayer";
import { LilyPadFlowLayer } from "./LilyPadFlowLayer";
import type { FrogActorHandle, TeamId } from "../types";

type FrogRefs = React.MutableRefObject<Record<TeamId, FrogActorHandle | null>>;

type Props = {
  frogRefs: FrogRefs;
};

export function RiverScene({ frogRefs }: Props) {
  const waterRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!waterRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(waterRef.current, {
        backgroundPosition: "0px 120px, 0px 180px, 0px 0px",
        duration: 12,
        ease: "none",
        repeat: -1,
      });
    }, waterRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden rounded-[2rem] border border-white/10">
      <div
        ref={waterRef}
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at 50% 20%, rgba(255,255,255,0.10), transparent 28%),
            radial-gradient(circle at 20% 20%, rgba(255,255,255,0.06), transparent 18%),
            linear-gradient(180deg, rgba(31,96,149,0.95) 0%, rgba(14,64,122,0.98) 55%, rgba(7,32,74,1) 100%)
          `,
          backgroundSize: "100% 180px, 80% 220px, 100% 100%",
        }}
      />

      <div className="absolute inset-x-0 top-0 z-[1] h-24 bg-[linear-gradient(180deg,rgba(141,222,116,0.95),rgba(95,159,74,0.72),transparent)]" />
      <div className="absolute inset-x-0 bottom-0 z-[1] h-24 bg-[linear-gradient(0deg,rgba(255,87,87,0.18),transparent)]" />

      {DECORATIVE_LANES.map((lane) => (
        <LilyPadFlowLayer
          key={lane.id}
          baseX={lane.baseX}
          amplitude={lane.amplitude}
          duration={lane.duration}
        />
      ))}

      <GameplayPadLayer />

      <FrogActor
        ref={(node) => {
          frogRefs.current.team1 = node;
        }}
        teamId="team1"
        initialPosition={GAMEPLAY_PATHS.team1[0]}
      />

      <FrogActor
        ref={(node) => {
          frogRefs.current.team2 = node;
        }}
        teamId="team2"
        initialPosition={GAMEPLAY_PATHS.team2[0]}
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-24 bg-[linear-gradient(180deg,transparent,rgba(255,68,68,0.18))]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-6 z-[2] text-center text-xs font-semibold uppercase tracking-[0.35em] text-red-100/70">
        Danger Zone
      </div>
    </div>
  );
}