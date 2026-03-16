import type { FrogActorHandle, TeamId } from "../types";
import { useFrogQuizStore } from "../store/useFrogQuizStore";
import { EndgameOverlay } from "./EndgameOverlay";
import { RiverScene } from "./RiverScene";
import { TeamPanel } from "./TeamPanel";
import { TopQuestionHUD } from "./TopQuestionHUD";

type FrogRefs = React.MutableRefObject<Record<TeamId, FrogActorHandle | null>>;

type Props = {
  frogRefs: FrogRefs;
};

export function GameScene({ frogRefs }: Props) {
  const phase = useFrogQuizStore((s) => s.phase);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.18),transparent_34%),radial-gradient(circle_at_bottom,rgba(16,185,129,0.18),transparent_26%),linear-gradient(180deg,#020617_0%,#071a2f_100%)]" />
      <TopQuestionHUD />

      <div className="relative z-10 flex h-full w-full gap-5 px-5 pb-5 pt-28">
        <aside className="w-[320px] shrink-0">
          <TeamPanel teamId="team1" />
        </aside>

        <section className="relative min-w-0 flex-1">
          <RiverScene frogRefs={frogRefs} />

          <div className="pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2 rounded-full border border-white/10 bg-slate-950/45 px-5 py-2 text-sm font-semibold tracking-wide text-white/80 backdrop-blur">
            Competitive River Survival Quiz · {phase}
          </div>
        </section>

        <aside className="w-[320px] shrink-0">
          <TeamPanel teamId="team2" />
        </aside>
      </div>

      <EndgameOverlay />
    </main>
  );
}