import { GAMEPLAY_PATHS } from "../data/gameplayPaths";

export function GameplayPadLayer() {
  return (
    <div className="absolute inset-0 z-10">
      {Object.values(GAMEPLAY_PATHS).flat().map((pad, index) => (
        <div
          key={index}
          className="absolute h-20 w-28 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-emerald-200/25 bg-[radial-gradient(circle_at_30%_28%,rgba(190,255,210,0.65),rgba(39,120,72,0.95)_56%,rgba(12,58,34,1)_100%)] shadow-[0_10px_30px_rgba(0,0,0,0.35)]"
          style={{ left: `${pad.x}%`, top: `${pad.y}%` }}
        >
          <div className="absolute left-[52%] top-[14%] h-6 w-5 rounded-b-full bg-emerald-950/40" />
        </div>
      ))}
    </div>
  );
}