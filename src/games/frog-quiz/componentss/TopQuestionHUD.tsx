import { useFrogQuizStore } from "../store/useFrogQuizStore";

function TeamHud({
  teamId,
}: {
  teamId: "team1" | "team2";
}) {
  const team = useFrogQuizStore((s) => s.teams[teamId]);

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/12 px-4 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur">
      <div className="flex items-center gap-2">
        <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/80">
          {team.name}
        </div>
      </div>

      <div className="h-6 w-px bg-white/15" />

      <div className="text-sm font-extrabold text-white">
        Lives <span className="ml-1 text-lime-200">{team.lives}</span>
      </div>

      <div className="h-6 w-px bg-white/15" />

      <div className="text-sm font-extrabold text-white">
        Score <span className="ml-1 text-yellow-200">{team.score}</span>
      </div>
    </div>
  );
}

export function TopGameHud() {
  const phase = useFrogQuizStore((s) => s.phase);

  return (
    <div className="relative z-30 flex h-[68px] items-center justify-between bg-[#67a70f] px-5 shadow-[0_3px_0_rgba(0,0,0,0.18)]">
      <TeamHud teamId="team1" />

      <div className="text-center">
        <h1 className="text-[18px] font-semibold tracking-wide text-white md:text-[20px]">
          Frog River Quiz
        </h1>
        <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/80">
          {phase}
        </div>
      </div>

      <TeamHud teamId="team2" />
    </div>
  );
}