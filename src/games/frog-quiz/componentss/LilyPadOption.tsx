import { useMemo } from "react";
import { useFrogQuizStore } from "../store/useFrogQuizStore";
import type { TeamId, Vec2 } from "../types";

function LilyPadSvg({
  className = "",
  bright = false,
}: {
  className?: string;
  bright?: boolean;
}) {
  const gradientId = useMemo(
    () => `pad-gradient-${Math.random().toString(36).slice(2)}`,
    []
  );
  const shadowId = useMemo(
    () => `pad-shadow-${Math.random().toString(36).slice(2)}`,
    []
  );

  return (
    <svg
      viewBox="0 0 320 250"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={gradientId} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(120 80) rotate(35) scale(170 150)">
          <stop stopColor={bright ? "#3a7d12" : "#2d690f"} />
          <stop offset="0.45" stopColor={bright ? "#23570c" : "#1c4c09"} />
          <stop offset="1" stopColor={bright ? "#153804" : "#102e02"} />
        </radialGradient>

        <filter id={shadowId} x="0" y="0" width="320" height="250" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="14" stdDeviation="10" floodColor="#073319" floodOpacity="0.28" />
        </filter>
      </defs>

      <g filter={`url(#${shadowId})`}>
        <path
          d="M160 18C229 18 289 60 307 122C318 160 306 197 278 221C250 245 212 248 160 248C107 248 72 245 40 220C13 198 1 162 12 122C29 60 92 18 160 18Z"
          fill={`url(#${gradientId})`}
        />
        <path
          d="M150 18C185 68 198 112 199 130C200 149 188 161 170 161C152 161 141 150 138 130C136 109 136 75 150 18Z"
          fill="#0f2a02"
          fillOpacity="0.62"
        />
        <path
          d="M97 80C118 105 130 124 137 146"
          stroke="#3d8622"
          strokeOpacity="0.34"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M216 82C201 102 188 124 180 146"
          stroke="#4a962c"
          strokeOpacity="0.26"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M77 132C111 137 129 143 146 157"
          stroke="#4a962c"
          strokeOpacity="0.18"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M242 132C208 137 189 143 174 157"
          stroke="#5cad34"
          strokeOpacity="0.18"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <ellipse
          cx="122"
          cy="84"
          rx="76"
          ry="44"
          fill="white"
          fillOpacity="0.12"
          transform="rotate(-22 122 84)"
        />
      </g>
    </svg>
  );
}

function TeamMarker({
  teamId,
  label,
}: {
  teamId: TeamId;
  label: string;
}) {
  const styles =
    teamId === "team1"
      ? "bg-emerald-500 text-white ring-emerald-200"
      : "bg-violet-500 text-white ring-violet-200";

  return (
    <div
      className={`inline-flex h-9 min-w-9 items-center justify-center rounded-full px-3 text-xs font-black shadow-lg ring-2 ${styles}`}
    >
      {label}
    </div>
  );
}

type Props = {
  option: string;
  label: string;
  position: Vec2;
  onPick: () => void;
  disabled: boolean;
  index: number;
};

export function LilyPadOption({
  option,
  label,
  position,
  onPick,
  disabled,
  index,
}: Props) {
  const teams = useFrogQuizStore((s) => s.teams);
  const activeSelector = useFrogQuizStore((s) => s.activeSelector);

  const team1Selected = teams.team1.lockedAnswer === option;
  const team2Selected = teams.team2.lockedAnswer === option;

  const sizeClass =
    index === 1
      ? "h-[250px] w-[300px] md:h-[300px] md:w-[360px]"
      : index === 3
      ? "h-[240px] w-[290px] md:h-[285px] md:w-[340px]"
      : "h-[230px] w-[280px] md:h-[280px] md:w-[330px]";

  return (
    <button
      type="button"
      onClick={onPick}
      disabled={disabled}
      className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-200 ${
        disabled ? "cursor-not-allowed opacity-75" : "hover:scale-[1.03] active:scale-[0.99]"
      }`}
      style={{ left: `${position.x}%`, top: `${position.y}%` }}
    >
      <div className={`relative ${sizeClass}`}>
        <LilyPadSvg className="h-full w-full" bright={activeSelector !== null} />

        <div className="absolute left-1/2 top-[8%] -translate-x-1/2">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#88d11c] text-[28px] font-black text-white shadow-[0_10px_24px_rgba(0,0,0,0.25)] ring-4 ring-white/12">
            {label}
          </div>
        </div>

        <div className="absolute inset-x-[14%] top-[30%] flex min-h-[40%] items-center justify-center">
          <div className="max-w-[88%] text-center text-[28px] font-black leading-[1.08] text-white drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)] md:text-[34px]">
            {option}
          </div>
        </div>

        <div className="absolute bottom-[14%] left-1/2 flex -translate-x-1/2 items-center gap-2">
          {team1Selected && <TeamMarker teamId="team1" label="T1" />}
          {team2Selected && <TeamMarker teamId="team2" label="T2" />}
        </div>
      </div>
    </button>
  );
}