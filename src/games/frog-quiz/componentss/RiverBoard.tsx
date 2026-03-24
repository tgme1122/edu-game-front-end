import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import type { TeamId, TurnPhase } from "../types";

type Vec2 = {
  x: number;
  y: number;
};

type LockedSelections = Record<TeamId, number | null>;

export type CanvasRiverBoardHandle = {
  jumpTeam: (teamId: TeamId, step: number) => Promise<void>;
  sinkTeam: (teamId: TeamId) => Promise<void>;
  resetTeam: (teamId: TeamId, step: number) => void;
  finaleTeam: (teamId: TeamId, step: number) => Promise<void>;
};

type Props = {
  options?: string[];
  correctOptionIndex?: number | null;
  activeTeam: TeamId | null;
  lockedSelections: LockedSelections;
  phase: TurnPhase;
  onPickOption: (index: number) => void;
  className?: string;
};

const OPTION_LABELS = ["A", "B", "C", "D", "E"];

const TEAM_PATHS: Record<TeamId, Vec2[]> = {
  team1: [
    { x: 0.24, y: 0.84 },
    { x: 0.28, y: 0.72 },
    { x: 0.32, y: 0.60 },
    { x: 0.37, y: 0.48 },
    { x: 0.41, y: 0.36 },
  ],
  team2: [
    { x: 0.76, y: 0.84 },
    { x: 0.72, y: 0.72 },
    { x: 0.68, y: 0.60 },
    { x: 0.63, y: 0.48 },
    { x: 0.59, y: 0.36 },
  ],
};

const FINALE_PATHS: Record<TeamId, Vec2[]> = {
  team1: [
    { x: 0.46, y: 0.25 },
    { x: 0.43, y: 0.14 },
  ],
  team2: [
    { x: 0.54, y: 0.25 },
    { x: 0.57, y: 0.14 },
  ],
};

const DECOR_PADS = [
  { x: 0.09, y: 0.38, size: 0.27, rotate: -0.2, opacity: 0.96, drift: 0.7 },
  { x: 0.21, y: 0.16, size: 0.29, rotate: 0.14, opacity: 0.92, drift: 0.9 },
  { x: 0.79, y: 0.16, size: 0.29, rotate: -0.14, opacity: 0.92, drift: 1.0 },
  { x: 0.91, y: 0.40, size: 0.28, rotate: 0.2, opacity: 0.96, drift: 0.85 },
  { x: 0.16, y: 0.76, size: 0.19, rotate: -0.16, opacity: 0.62, drift: 1.15 },
  { x: 0.84, y: 0.76, size: 0.19, rotate: 0.16, opacity: 0.62, drift: 1.2 },
];

function getOptionPositions(count: number): Vec2[] {
  if (count <= 3) {
    return [
      { x: 0.38, y: 0.54 },
      { x: 0.5, y: 0.33 },
      { x: 0.62, y: 0.54 },
    ];
  }

  if (count === 4) {
    return [
      { x: 0.36, y: 0.52 },
      { x: 0.5, y: 0.33 },
      { x: 0.64, y: 0.52 },
      { x: 0.5, y: 0.71 },
    ];
  }

  return [
    { x: 0.34, y: 0.45 },
    { x: 0.5, y: 0.3 },
    { x: 0.66, y: 0.45 },
    { x: 0.4, y: 0.68 },
    { x: 0.6, y: 0.68 },
  ];
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawTextBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
  font: string,
  color: string
) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }

  if (current) lines.push(current);

  const trimmed = lines.slice(0, maxLines).map((line, index, arr) => {
    if (index === arr.length - 1 && lines.length > maxLines) {
      let value = line;
      while (ctx.measureText(`${value}…`).width > maxWidth && value.length > 0) {
        value = value.slice(0, -1);
      }
      return `${value}…`;
    }
    return line;
  });

  const totalHeight = trimmed.length * lineHeight;
  let y = cy - totalHeight / 2 + lineHeight / 2;

  for (const line of trimmed) {
    ctx.fillText(line, cx, y);
    y += lineHeight;
  }

  ctx.restore();
}

function drawWaterBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number
) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#57d2fb");
  g.addColorStop(0.5, "#31b9ee");
  g.addColorStop(1, "#26ace2");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const overlay = ctx.createLinearGradient(0, 0, 0, h);
  overlay.addColorStop(0, "rgba(255,255,255,0.05)");
  overlay.addColorStop(1, "rgba(0,41,74,0.10)");
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.globalAlpha = 0.24;

  for (let row = 0; row < 8; row++) {
    const yBase = (h / 8) * row + Math.sin(t * 0.0012 + row) * 10;

    ctx.beginPath();
    for (let x = -60; x <= w + 60; x += 12) {
      const y =
        yBase +
        Math.sin(x * 0.02 + t * 0.002 + row) * 18 +
        Math.cos(x * 0.015 + t * 0.0016 + row * 0.8) * 10;
      if (x === -60) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "rgba(255,255,255,0.70)";
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }

  ctx.globalAlpha = 0.12;
  for (let i = 0; i < 45; i++) {
    const x = ((i * 171 + t * 0.04) % (w + 200)) - 100;
    const y =
      ((i * 113 + t * 0.03) % (h + 200)) - 100 +
      Math.sin(t * 0.001 + i) * 8;
    ctx.beginPath();
    ctx.arc(x, y, 3 + (i % 3), 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();
  }

  ctx.restore();

  const topLand = ctx.createLinearGradient(0, 0, 0, h * 0.12);
  topLand.addColorStop(0, "rgba(100,146,14,0.92)");
  topLand.addColorStop(1, "rgba(100,146,14,0)");
  ctx.fillStyle = topLand;
  ctx.fillRect(0, 0, w, h * 0.12);

  const danger = ctx.createLinearGradient(0, h * 0.84, 0, h);
  danger.addColorStop(0, "rgba(120,40,58,0)");
  danger.addColorStop(1, "rgba(120,40,58,0.38)");
  ctx.fillStyle = danger;
  ctx.fillRect(0, h * 0.84, w, h * 0.16);
}

function drawLilyPad(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  height: number,
  rotate = 0,
  alpha = 1,
  bright = false
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotate);
  ctx.globalAlpha = alpha;

  ctx.beginPath();
  ctx.ellipse(0, 0, width * 0.5, height * 0.48, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#143904";
  ctx.shadowColor = "rgba(5,38,16,0.30)";
  ctx.shadowBlur = width * 0.08;
  ctx.shadowOffsetY = height * 0.08;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-width * 0.05, -height * 0.5);
  ctx.quadraticCurveTo(width * 0.02, -height * 0.16, 0, 0.02 * height);
  ctx.quadraticCurveTo(-width * 0.03, -height * 0.15, -width * 0.12, -height * 0.48);
  ctx.closePath();
  ctx.fillStyle = "rgba(13,34,2,0.70)";
  ctx.fill();

  const base = ctx.createRadialGradient(
    -width * 0.18,
    -height * 0.16,
    width * 0.03,
    0,
    0,
    width * 0.6
  );
  base.addColorStop(0, bright ? "#3b7b14" : "#2c680f");
  base.addColorStop(0.5, bright ? "#245a0c" : "#1b4a09");
  base.addColorStop(1, bright ? "#133703" : "#102d02");

  ctx.beginPath();
  ctx.ellipse(0, 0, width * 0.48, height * 0.46, 0, 0, Math.PI * 2);
  ctx.fillStyle = base;
  ctx.shadowBlur = 0;
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(
    -width * 0.12,
    -height * 0.16,
    width * 0.24,
    height * 0.14,
    -0.35,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = "rgba(255,255,255,0.11)";
  ctx.fill();

  ctx.strokeStyle = "rgba(72,150,44,0.20)";
  ctx.lineWidth = Math.max(2, width * 0.01);
  ctx.lineCap = "round";

  const veins = [
    [-0.20, -0.08, -0.06, 0.12],
    [0.18, -0.08, 0.05, 0.12],
    [-0.28, 0.08, -0.08, 0.18],
    [0.28, 0.08, 0.08, 0.18],
  ];

  veins.forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1 * width, y1 * height);
    ctx.lineTo(x2 * width, y2 * height);
    ctx.stroke();
  });

  ctx.restore();
}

function drawMarker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  teamId: TeamId,
  scale = 1
) {
  if (scale <= 0.001) return;

  const s = clamp(scale, 0, 1.35);
  const r = 18 * s;

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = teamId === "team1" ? "#10b981" : "#8b5cf6";
  ctx.shadowColor = "rgba(0,0,0,0.25)";
  ctx.shadowBlur = 12 * s;
  ctx.fill();

  ctx.lineWidth = 3 * s;
  ctx.strokeStyle = "rgba(255,255,255,0.72)";
  ctx.stroke();

  ctx.fillStyle = "white";
  ctx.font = `900 ${Math.max(10, 11 * s)}px Inter, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(teamId === "team1" ? "T1" : "T2", x, y + 0.5 * s);
  ctx.restore();
}

function drawOptionPad(
  ctx: CanvasRenderingContext2D,
  pad: {
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
    text: string;
    bright: boolean;
    selectedBy: TeamId[];
    alpha?: number;
    scale?: number;
    yOffset?: number;
    glow?: number;
    wrong?: number;
    shakeX?: number;
    markerScaleTeam1?: number;
    markerScaleTeam2?: number;
  }
) {
  const alpha = pad.alpha ?? 1;
  const scale = pad.scale ?? 1;
  const yOffset = pad.yOffset ?? 0;
  const glow = clamp(pad.glow ?? 0, 0, 1);
  const wrong = clamp(pad.wrong ?? 0, 0, 1);
  const shakeX = pad.shakeX ?? 0;

  const cx = pad.x + shakeX;
  const cy = pad.y + yOffset;
  const w = pad.width * scale;
  const h = pad.height * scale;

  ctx.save();
  ctx.globalAlpha = alpha;

  drawLilyPad(ctx, cx, cy, w, h, 0, 1, pad.bright);

  if (glow > 0.001 || wrong > 0.001) {
    const emphasis = Math.max(glow, wrong);
    const ringColor = wrong >= glow ? "rgba(248,113,113,0.95)" : "rgba(34,197,94,0.95)";

    ctx.save();
    ctx.globalAlpha = 0.32 * emphasis;
    ctx.fillStyle = wrong >= glow ? "rgba(239,68,68,0.18)" : "rgba(34,197,94,0.14)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.46, h * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.82 * emphasis;
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = Math.max(4, w * 0.018);
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.54, h * 0.52, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy - h * 0.38, Math.max(18, 28 * scale), 0, Math.PI * 2);
  ctx.fillStyle = wrong > 0.2 ? "#ef4444" : glow > 0.2 ? "#22c55e" : "#88d11c";
  ctx.shadowColor = "rgba(0,0,0,0.22)";
  ctx.shadowBlur = 18;
  ctx.fill();

  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.stroke();

  ctx.fillStyle = "white";
  ctx.font = `900 ${Math.round(26 * scale)}px Inter, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(pad.label, cx, cy - h * 0.38 + 1);
  ctx.restore();

  drawTextBlock(
    ctx,
    pad.text,
    cx,
    cy + h * 0.02,
    w * 0.6,
    Math.max(22, h * 0.12),
    3,
    `900 ${Math.max(20, w * 0.09)}px Inter, Arial, sans-serif`,
    "white"
  );

  if (pad.selectedBy.length > 0) {
    const spacing = 44 * scale;
    const startX = cx - ((pad.selectedBy.length - 1) * spacing) / 2;
    pad.selectedBy.forEach((teamId, index) => {
      const markerScale =
        teamId === "team1"
          ? pad.markerScaleTeam1 ?? 1
          : pad.markerScaleTeam2 ?? 1;
      drawMarker(
        ctx,
        startX + index * spacing,
        cy + h * 0.28,
        teamId,
        markerScale
      );
    });
  }

  ctx.restore();
}

function drawCuteFrog(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  teamId: TeamId,
  time: number,
  state: {
    opacity?: number;
    rotation?: number;
    scaleX?: number;
    scaleY?: number;
    liftPx?: number;
    shadowScale?: number;
    shadowAlpha?: number;
  } = {}
) {
  const opacity = state.opacity ?? 1;
  const rotation = state.rotation ?? 0;
  const scaleX = state.scaleX ?? 1;
  const scaleY = state.scaleY ?? 1;
  const liftPx = state.liftPx ?? 0;
  const shadowScale = state.shadowScale ?? 1;
  const shadowAlpha = state.shadowAlpha ?? 0.22;

  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = opacity;

  const blink =
    Math.sin(time * 0.006 + (teamId === "team1" ? 0 : 1.4)) > 0.985;
  const bodyColor = teamId === "team1" ? "#39d353" : "#9b6dff";
  const darkBody = teamId === "team1" ? "#1ea744" : "#7b49ef";
  const belly = teamId === "team1" ? "#9cf06d" : "#d8c3ff";
  const accent = teamId === "team1" ? "#0f7d4a" : "#6a37d7";

  ctx.save();
  ctx.beginPath();
  ctx.globalAlpha *= shadowAlpha;
  ctx.scale(shadowScale, shadowScale);
  ctx.ellipse(0, size * 0.31, size * 0.28, size * 0.1, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.30)";
  ctx.filter = "blur(4px)";
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(0, liftPx);
  ctx.rotate(rotation);
  ctx.scale(scaleX, scaleY);
  ctx.translate(0, size * 0.08);

  ctx.beginPath();
  ctx.ellipse(
    -size * 0.28,
    size * 0.05,
    size * 0.12,
    size * 0.18,
    -0.8,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = darkBody;
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(
    size * 0.28,
    size * 0.05,
    size * 0.12,
    size * 0.18,
    0.8,
    0,
    Math.PI * 2
  );
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.36, size * 0.31, 0, 0, Math.PI * 2);
  const bodyGrad = ctx.createRadialGradient(
    -size * 0.12,
    -size * 0.16,
    size * 0.06,
    0,
    0,
    size * 0.42
  );
  bodyGrad.addColorStop(0, "#c5ffb0");
  bodyGrad.addColorStop(0.28, bodyColor);
  bodyGrad.addColorStop(1, darkBody);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(0, size * 0.1, size * 0.2, size * 0.15, 0, 0, Math.PI * 2);
  ctx.fillStyle = belly;
  ctx.globalAlpha = 0.92;
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.beginPath();
  ctx.ellipse(
    -size * 0.18,
    -size * 0.02,
    size * 0.11,
    size * 0.13,
    -0.6,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = darkBody;
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(
    size * 0.18,
    -size * 0.02,
    size * 0.11,
    size * 0.13,
    0.6,
    0,
    Math.PI * 2
  );
  ctx.fill();

  if (typeof ctx.roundRect === "function") {
    ctx.beginPath();
    ctx.roundRect(
      -size * 0.12,
      size * 0.12,
      size * 0.24,
      size * 0.1,
      size * 0.05
    );
  } else {
    roundedRect(
      ctx,
      -size * 0.12,
      size * 0.12,
      size * 0.24,
      size * 0.1,
      size * 0.05
    );
  }
  ctx.fillStyle = accent;
  ctx.fill();

  const eyeY = -size * 0.18;
  const eyeDX = size * 0.15;

  ["left", "right"].forEach((_, i) => {
    const ex = i === 0 ? -eyeDX : eyeDX;

    ctx.beginPath();
    ctx.ellipse(ex, eyeY, size * 0.12, size * 0.14, 0, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(
      ex + (i === 0 ? -size * 0.01 : size * 0.01),
      eyeY + (blink ? size * 0.02 : 0),
      size * 0.048,
      blink ? size * 0.006 : size * 0.06,
      0,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = "#111827";
    ctx.fill();

    if (!blink) {
      ctx.beginPath();
      ctx.arc(
        ex - size * 0.018,
        eyeY - size * 0.02,
        size * 0.015,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.fill();
    }
  });

  ctx.beginPath();
  ctx.moveTo(-size * 0.11, size * 0.04);
  ctx.quadraticCurveTo(0, size * 0.09, size * 0.11, size * 0.04);
  ctx.lineWidth = Math.max(2, size * 0.018);
  ctx.strokeStyle = "rgba(10,50,20,0.50)";
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

export const CanvasRiverBoard = forwardRef<CanvasRiverBoardHandle, Props>(
  function CanvasRiverBoard(
    {
      options = [],
      activeTeam,
      lockedSelections,
      phase,
      onPickOption,
      className,
    },
    ref
  ) {
    const hostRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const rafRef = useRef<number | null>(null);
    const startRef = useRef<number>(0);
    const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
    const optionHitRef = useRef<
      Array<{ x: number; y: number; rx: number; ry: number; index: number }>
    >([]);

    const frogsRef = useRef<Record<TeamId, any>>({
      team1: {
        x: TEAM_PATHS.team1[0].x,
        y: TEAM_PATHS.team1[0].y,
        opacity: 1,
        rotation: 0,
        stretch: 1,
        jump: null,
        sink: null,
      },
      team2: {
        x: TEAM_PATHS.team2[0].x,
        y: TEAM_PATHS.team2[0].y,
        opacity: 1,
        rotation: 0,
        stretch: 1,
        jump: null,
        sink: null,
      },
    });

    const optionPositions = useMemo(
      () => getOptionPositions(options.length),
      [options.length]
    );

    useEffect(() => {
      const host = hostRef.current;
      const canvas = canvasRef.current;
      if (!host || !canvas) return;

      const resize = () => {
        const rect = host.getBoundingClientRect();
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        sizeRef.current = {
          width: rect.width,
          height: rect.height,
          dpr,
        };
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;
      };

      resize();

      const ro = new ResizeObserver(resize);
      ro.observe(host);

      const render = (ts: number) => {
        if (!startRef.current) startRef.current = ts;
        const t = ts - startRef.current;
        const { width, height, dpr } = sizeRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx || width <= 0 || height <= 0) {
          rafRef.current = requestAnimationFrame(render);
          return;
        }

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        drawWaterBackground(ctx, width, height, t);

        optionHitRef.current = [];

        DECOR_PADS.forEach((pad, index) => {
          const driftY = Math.sin(t * 0.001 * pad.drift + index) * 8;
          const driftX = Math.cos(t * 0.0009 * pad.drift + index * 0.8) * 6;
          drawLilyPad(
            ctx,
            width * pad.x + driftX,
            height * pad.y + driftY,
            width * pad.size,
            width * pad.size * 0.82,
            pad.rotate,
            pad.opacity,
            false
          );
        });

        TEAM_PATHS.team1.forEach((p, i) => {
          drawLilyPad(
            ctx,
            width * p.x,
            height * p.y,
            width * (0.11 - i * 0.004),
            width * (0.082 - i * 0.003),
            -0.14 + i * 0.08,
            1,
            false
          );
        });

        TEAM_PATHS.team2.forEach((p, i) => {
          drawLilyPad(
            ctx,
            width * p.x,
            height * p.y,
            width * (0.11 - i * 0.004),
            width * (0.082 - i * 0.003),
            0.14 - i * 0.08,
            1,
            false
          );
        });

        options.forEach((option, index) => {
          const pos = optionPositions[index];
          if (!pos) return;

          const isBig = index === 1 || (options.length === 4 && index === 3);
          const padWidth = width * (isBig ? 0.21 : 0.19);
          const padHeight = padWidth * 0.78;
          const x = width * pos.x;
          const y = height * pos.y;

          const selectedBy: TeamId[] = [];
          if (lockedSelections.team1 === index) selectedBy.push("team1");
          if (lockedSelections.team2 === index) selectedBy.push("team2");

          drawOptionPad(ctx, {
            x,
            y,
            width: padWidth,
            height: padHeight,
            label: OPTION_LABELS[index] ?? String(index + 1),
            text: option,
            bright: activeTeam !== null && phase !== "resolving",
            selectedBy,
          });

          optionHitRef.current.push({
            x,
            y,
            rx: padWidth * 0.42,
            ry: padHeight * 0.34,
            index,
          });
        });

        (["team1", "team2"] as TeamId[]).forEach((teamId, idx) => {
          const frog = frogsRef.current[teamId];
          const idleBob = Math.sin(t * 0.004 + idx) * 2;

          if (frog.jump) {
            const p = clamp((ts - frog.jump.start) / frog.jump.duration, 0, 1);
            const e = easeInOutCubic(p);
            frog.x = lerp(frog.jump.from.x, frog.jump.to.x, e);
            frog.y =
              lerp(frog.jump.from.y, frog.jump.to.y, e) -
              Math.sin(p * Math.PI) * 0.085;
            frog.stretch = 1 + Math.sin(p * Math.PI) * 0.06;

            if (p >= 1) {
              frog.x = frog.jump.to.x;
              frog.y = frog.jump.to.y;
              frog.stretch = 1;
              const resolve = frog.jump.resolve;
              frog.jump = null;
              resolve?.();
            }
          }

          if (frog.sink) {
            const p = clamp((ts - frog.sink.start) / frog.sink.duration, 0, 1);
            frog.opacity = 1 - p;
            frog.rotation = p * 0.35;
            frog.sinkOffset = p * 0.08;
            frog.stretch = 1 - p * 0.1;

            if (p >= 1) {
              frog.opacity = 0;
              frog.stretch = 1;
              const resolve = frog.sink.resolve;
              frog.sink = null;
              resolve?.();
            }
          } else {
            frog.rotation *= 0.9;
            frog.opacity += (1 - frog.opacity) * 0.08;
            frog.sinkOffset = frog.sinkOffset ? frog.sinkOffset * 0.8 : 0;
          }

          drawCuteFrog(
            ctx,
            width * frog.x,
            height * (frog.y + idleBob / height + (frog.sinkOffset || 0)),
            Math.min(width, height) * 0.095,
            teamId,
            t,
            {
              opacity: frog.opacity,
              rotation: frog.rotation,
              scaleX: 1 / Math.sqrt(Math.max(0.001, frog.stretch ?? 1)),
              scaleY: frog.stretch ?? 1,
              shadowScale: 1 + (frog.sinkOffset || 0) * 2.2,
              shadowAlpha: 0.22 * (frog.opacity ?? 1),
            }
          );
        });

        ctx.save();
        ctx.fillStyle = "rgba(255, 233, 236, 0.80)";
        ctx.font = "900 11px Inter, Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("DANGER ZONE", width / 2, height - 24);
        ctx.restore();

        rafRef.current = requestAnimationFrame(render);
      };

      rafRef.current = requestAnimationFrame(render);

      return () => {
        ro.disconnect();
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      };
    }, [options, optionPositions, lockedSelections, activeTeam, phase]);

    useImperativeHandle(ref, () => {
      const jumpTo = (teamId: TeamId, point: Vec2, duration = 560) =>
        new Promise<void>((resolve) => {
          const frog = frogsRef.current[teamId];
          frog.opacity = 1;
          frog.rotation = 0;
          frog.jump = {
            from: { x: frog.x, y: frog.y },
            to: point,
            start: performance.now(),
            duration,
            resolve,
          };
        });

      return {
        jumpTeam: (teamId, step) => {
          const point = TEAM_PATHS[teamId][step];
          return jumpTo(teamId, point);
        },

        sinkTeam: (teamId) =>
          new Promise<void>((resolve) => {
            const frog = frogsRef.current[teamId];
            frog.sink = {
              start: performance.now(),
              duration: 460,
              resolve,
            };
          }),

        resetTeam: (teamId, step) => {
          const point = TEAM_PATHS[teamId][step];
          const frog = frogsRef.current[teamId];
          frog.x = point.x;
          frog.y = point.y;
          frog.opacity = 1;
          frog.rotation = 0;
          frog.stretch = 1;
          frog.jump = null;
          frog.sink = null;
          frog.sinkOffset = 0;
        },

        finaleTeam: async (teamId, step) => {
          const points = [TEAM_PATHS[teamId][step], ...FINALE_PATHS[teamId]];
          for (let i = 1; i < points.length; i += 1) {
            await jumpTo(teamId, points[i], 420);
            const frog = frogsRef.current[teamId];
            const start = performance.now();
            await new Promise<void>((resolve) => {
              const pulse = () => {
                const p = clamp((performance.now() - start) / 260, 0, 1);
                frog.stretch = 1 + (1 - p) * 0.08 * Math.sin(p * Math.PI);
                if (p >= 1) {
                  frog.stretch = 1;
                  resolve();
                } else {
                  requestAnimationFrame(pulse);
                }
              };
              pulse();
            });
          }
        },
      };
    });

    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (
        phase === "resolving" ||
        phase === "transition" ||
        phase === "endgame"
      ) {
        return;
      }

      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      for (let i = optionHitRef.current.length - 1; i >= 0; i -= 1) {
        const pad = optionHitRef.current[i];
        const dx = (x - pad.x) / pad.rx;
        const dy = (y - pad.y) / pad.ry;
        if (dx * dx + dy * dy <= 1) {
          onPickOption(pad.index);
          break;
        }
      }
    };

    return (
      <div
        ref={hostRef}
        className={
          className ??
          "relative h-[calc(100vh-200px)] max-h-[980px] min-h-[620px] w-full overflow-hidden rounded-[26px] border-[3px] border-[#95d75b] shadow-[0_16px_36px_rgba(0,0,0,0.18)]"
        }
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          className="block h-full w-full touch-none"
        />
      </div>
    );
  }
);
