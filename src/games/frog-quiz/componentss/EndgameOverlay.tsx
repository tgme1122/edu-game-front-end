import { Badge } from "../../../components/ui/Badge";
import { Card } from "../../../components/ui/Card";
import { useFrogQuizStore } from "../store/useFrogQuizStore";

export function EndgameOverlay() {
  const phase = useFrogQuizStore((s) => s.phase);
  const winner = useFrogQuizStore((s) => s.winner);
  const teams = useFrogQuizStore((s) => s.teams);

  if (phase !== "endgame") return null;

  const winnerText =
    winner === "draw"
      ? "Draw Game"
      : winner
      ? `${teams[winner].name} wins`
      : "Game Over";

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/45 backdrop-blur-sm">
      <Card className="w-[min(540px,90vw)] rounded-3xl border-white/10 bg-slate-950/85 p-8 text-center shadow-2xl">
        <Badge className="mb-4 bg-emerald-400/20 text-emerald-200 hover:bg-emerald-400/20">
          Finale
        </Badge>
        <h2 className="text-4xl font-black text-white">{winnerText}</h2>
        <p className="mt-3 text-base text-white/70">
          Final jump sequence completed.
        </p>
      </Card>
    </div>
  );
}