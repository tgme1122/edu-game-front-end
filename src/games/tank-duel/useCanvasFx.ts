import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { clamp01, easeInOutCubic, easeOutCubic, lerp, type Vec2 } from "./types";

type ParticleKind = "spark" | "smoke" | "flash" | "ember";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  size0: number;
  size1: number;
  rot: number;
  rotV: number;
  age: number;
  life: number;
  a0: number;
  a1: number;
  color: string;
  kind: ParticleKind;
};

type Shockwave = {
  x: number;
  y: number;
  age: number;
  life: number;
  r0: number;
  r1: number;
  a0: number;
  a1: number;
};

type Projectile = {
  from: Vec2;
  to: Vec2;
  age: number;
  life: number;
  peak: number;
  radius: number;
  glow: number;
  color: string;
  trail: string;
  done: boolean;
};

export type FxApi = {
  clear: () => void;
  muzzleFlash: (p: Vec2, dir: number) => void;
  spawnProjectile: (from: Vec2, to: Vec2) => Promise<void>;
  impact: (p: Vec2, dir: number, big: boolean) => void;
};

function drawSoftCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number,
  blur: number
) {
  if (alpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function useCanvasFx(canvasRef: React.RefObject<HTMLCanvasElement | null>): FxApi {
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number>(0);

  const particlesRef = useRef<Particle[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const projectilesRef = useRef<Projectile[]>([]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const host = canvas.parentElement;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      sizeRef.current = { w: rect.width, h: rect.height, dpr };
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement ?? canvas);
    return () => ro.disconnect();
  }, [canvasRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const tick = (now: number) => {
      const { w, h, dpr } = sizeRef.current;
      const dt = Math.min(0.033, Math.max(0.001, (now - (lastRef.current || now)) / 1000));
      lastRef.current = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const projectiles = projectilesRef.current;
      const particles = particlesRef.current;
      const shockwaves = shockwavesRef.current;

      for (let i = projectiles.length - 1; i >= 0; i -= 1) {
        const pr = projectiles[i];
        if (pr.done) continue;
        pr.age += dt;
        const p = clamp01(pr.age / pr.life);
        const e = easeInOutCubic(p);
        const x = lerp(pr.from.x, pr.to.x, e);
        const y = lerp(pr.from.y, pr.to.y, e) - Math.sin(p * Math.PI) * pr.peak;

        // trail (light)
        for (let k = 0; k < 3; k += 1) {
          const tp = clamp01(p - (k + 1) * 0.024);
          const te = easeInOutCubic(tp);
          const tx = lerp(pr.from.x, pr.to.x, te);
          const ty = lerp(pr.from.y, pr.to.y, te) - Math.sin(tp * Math.PI) * pr.peak;
          particles.push({
            x: tx,
            y: ty,
            vx: (Math.random() - 0.5) * 30,
            vy: (Math.random() - 0.5) * 30,
            ax: 0,
            ay: 0,
            size0: 4 + Math.random() * 2,
            size1: 0.4,
            rot: Math.random() * Math.PI * 2,
            rotV: (Math.random() - 0.5) * 2,
            age: 0,
            life: 0.14 + Math.random() * 0.12,
            a0: 0.6,
            a1: 0,
            color: pr.trail,
            kind: "ember",
          });
        }

        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        drawSoftCircle(ctx, x, y, pr.radius * 1.2, pr.color, 0.95, 22 * pr.glow);
        drawSoftCircle(ctx, x, y, pr.radius * 0.55, "rgba(255,255,255,0.9)", 0.65, 10);
        ctx.restore();

        if (p >= 1) pr.done = true;
      }

      for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
        const sw = shockwaves[i];
        sw.age += dt;
        const p = clamp01(sw.age / sw.life);
        const a = lerp(sw.a0, sw.a1, p);
        if (p >= 1 || a <= 0.002) {
          shockwaves.splice(i, 1);
          continue;
        }
        const r = lerp(sw.r0, sw.r1, easeOutCubic(p));
        ctx.save();
        ctx.globalAlpha = a;
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "rgba(210,255,246,0.9)";
        ctx.lineWidth = Math.max(1.25, r * 0.06);
        ctx.shadowColor = "rgba(120,240,255,0.7)";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.ellipse(sw.x, sw.y, r * 1.22, r, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const pt = particles[i];
        pt.age += dt;
        const p = clamp01(pt.age / pt.life);
        const a = lerp(pt.a0, pt.a1, p);
        if (p >= 1 || a <= 0.002) {
          particles.splice(i, 1);
          continue;
        }

        pt.vx += pt.ax * dt;
        pt.vy += pt.ay * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.rot += pt.rotV * dt;

        const s = lerp(pt.size0, pt.size1, p);
        ctx.save();
        ctx.globalAlpha = a;
        if (pt.kind === "smoke") {
          ctx.globalCompositeOperation = "source-over";
          ctx.fillStyle = pt.color;
          ctx.filter = "blur(1px)";
          ctx.beginPath();
          ctx.ellipse(pt.x, pt.y, s * 1.35, s, pt.rot, 0, Math.PI * 2);
          ctx.fill();
        } else if (pt.kind === "flash") {
          ctx.globalCompositeOperation = "lighter";
          drawSoftCircle(ctx, pt.x, pt.y, s * 1.1, pt.color, a, 28);
        } else {
          ctx.globalCompositeOperation = "lighter";
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rot);
          ctx.fillStyle = pt.color;
          ctx.shadowColor = pt.color;
          ctx.shadowBlur = pt.kind === "spark" ? 18 : 12;
          ctx.beginPath();
          ctx.rect(-s, -s * 0.25, s * 2, s * 0.5);
          ctx.fill();
        }
        ctx.restore();
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [canvasRef]);

  return useMemo<FxApi>(() => {
    const clear = () => {
      particlesRef.current.length = 0;
      shockwavesRef.current.length = 0;
      projectilesRef.current.length = 0;
    };

    const muzzleFlash = (p: Vec2, dir: number) => {
      const particles = particlesRef.current;

      shockwavesRef.current.push({
        x: p.x,
        y: p.y,
        age: 0,
        life: 0.18,
        r0: 10,
        r1: 44,
        a0: 0.55,
        a1: 0,
      });

      particles.push({
        x: p.x,
        y: p.y,
        vx: 0,
        vy: 0,
        ax: 0,
        ay: 0,
        size0: 24,
        size1: 8,
        rot: 0,
        rotV: 0,
        age: 0,
        life: 0.12,
        a0: 0.9,
        a1: 0,
        color: "rgba(255,228,160,1)",
        kind: "flash",
      });

      for (let i = 0; i < 22; i += 1) {
        const ang = (Math.random() - 0.5) * 1.0 + (dir < 0 ? Math.PI : 0);
        const sp = 380 + Math.random() * 560;
        particles.push({
          x: p.x + (Math.random() - 0.5) * 10,
          y: p.y + (Math.random() - 0.5) * 8,
          vx: Math.cos(ang) * sp + (Math.random() - 0.5) * 140,
          vy: Math.sin(ang) * sp * 0.5 + (Math.random() - 0.5) * 90,
          ax: -dir * 60,
          ay: 520,
          size0: 10 + Math.random() * 16,
          size1: 0.4,
          rot: Math.random() * Math.PI * 2,
          rotV: (Math.random() - 0.5) * 10,
          age: 0,
          life: 0.12 + Math.random() * 0.08,
          a0: 0.95,
          a1: 0,
          color: "rgba(255,210,140,1)",
          kind: "spark",
        });
      }

      for (let i = 0; i < 8; i += 1) {
        const ang = (Math.random() - 0.5) * 0.9 + (dir < 0 ? Math.PI : 0);
        const sp = 110 + Math.random() * 210;
        particles.push({
          x: p.x + (Math.random() - 0.5) * 8,
          y: p.y + (Math.random() - 0.5) * 8,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp * 0.55,
          ax: 0,
          ay: 90,
          size0: 26 + Math.random() * 18,
          size1: 8,
          rot: Math.random() * Math.PI * 2,
          rotV: (Math.random() - 0.5) * 1.8,
          age: 0,
          life: 0.22 + Math.random() * 0.14,
          a0: 0.2,
          a1: 0,
          color: "rgba(210,235,255,0.8)",
          kind: "smoke",
        });
      }
    };

    const spawnProjectile = (from: Vec2, to: Vec2) =>
      new Promise<void>((resolve) => {
        const dist = Math.hypot(to.x - from.x, to.y - from.y);
        const life = clamp01(dist / 1100) * 0.38 + 0.38;
        const pr: Projectile = {
          from,
          to,
          age: 0,
          life,
          peak: Math.max(32, Math.min(110, dist * 0.09)),
          radius: 5.2,
          glow: 1.1,
          color: "rgba(255,238,200,0.95)",
          trail: "rgba(120,240,255,0.9)",
          done: false,
        };
        projectilesRef.current.push(pr);

        const check = () => {
          if (pr.done) resolve();
          else requestAnimationFrame(check);
        };
        check();
      });

    const impact = (p: Vec2, dir: number, big: boolean) => {
      const particles = particlesRef.current;

      shockwavesRef.current.push({
        x: p.x,
        y: p.y,
        age: 0,
        life: big ? 0.55 : 0.36,
        r0: big ? 18 : 12,
        r1: big ? 170 : 115,
        a0: big ? 0.78 : 0.55,
        a1: 0,
      });

      const sparkCount = big ? 52 : 32;
      for (let i = 0; i < sparkCount; i += 1) {
        const spread = big ? 1.55 : 1.2;
        const ang = (Math.random() - 0.5) * spread + (dir > 0 ? Math.PI : 0);
        const sp = (big ? 420 : 320) + Math.random() * (big ? 680 : 480);
        particles.push({
          x: p.x + (Math.random() - 0.5) * 12,
          y: p.y + (Math.random() - 0.5) * 10,
          vx: Math.cos(ang) * sp + (Math.random() - 0.5) * 240,
          vy: Math.sin(ang) * sp * 0.55 - (big ? 120 : 80),
          ax: 0,
          ay: 980,
          size0: 8 + Math.random() * (big ? 18 : 12),
          size1: 0.5,
          rot: Math.random() * Math.PI * 2,
          rotV: (Math.random() - 0.5) * 14,
          age: 0,
          life: 0.22 + Math.random() * (big ? 0.46 : 0.3),
          a0: 0.92,
          a1: 0,
          color: "rgba(255,210,140,1)",
          kind: "spark",
        });
      }

      const emberCount = big ? 18 : 10;
      for (let i = 0; i < emberCount; i += 1) {
        const ang = (Math.random() - 0.5) * (big ? 1.2 : 0.95) + (dir > 0 ? Math.PI : 0);
        const sp = (big ? 160 : 120) + Math.random() * (big ? 240 : 180);
        particles.push({
          x: p.x + (Math.random() - 0.5) * 12,
          y: p.y + (Math.random() - 0.5) * 10,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp * 0.75 - (big ? 40 : 20),
          ax: 0,
          ay: 720,
          size0: 7 + Math.random() * 6,
          size1: 0.4,
          rot: Math.random() * Math.PI * 2,
          rotV: (Math.random() - 0.5) * 9,
          age: 0,
          life: 0.26 + Math.random() * (big ? 0.36 : 0.22),
          a0: 0.7,
          a1: 0,
          color: "rgba(140,245,255,0.95)",
          kind: "ember",
        });
      }

      const smokeCount = big ? 20 : 12;
      for (let i = 0; i < smokeCount; i += 1) {
        const ang = (Math.random() - 0.5) * 1.6 + (dir > 0 ? Math.PI : 0);
        const sp = (big ? 40 : 28) + Math.random() * (big ? 60 : 46);
        particles.push({
          x: p.x + (Math.random() - 0.5) * 18,
          y: p.y + (Math.random() - 0.5) * 12,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp * 0.35 - (big ? 44 : 32),
          ax: 0,
          ay: -25,
          size0: 28 + Math.random() * (big ? 42 : 30),
          size1: 70 + Math.random() * (big ? 92 : 60),
          rot: Math.random() * Math.PI * 2,
          rotV: (Math.random() - 0.5) * 1.4,
          age: 0,
          life: 0.86 + Math.random() * (big ? 0.9 : 0.6),
          a0: big ? 0.24 : 0.2,
          a1: 0,
          color: "rgba(210,235,255,0.28)",
          kind: "smoke",
        });
      }
    };

    return { clear, muzzleFlash, spawnProjectile, impact };
  }, []);
}

