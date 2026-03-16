import { useEffect, useRef } from "react";

type Props = {
  size?: number;
  blur?: number;
  opacity?: number;
};

export default function CursorGlow({ size = 520, blur = 70, opacity = 0.22 }: Props) {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const raf = useRef<number | null>(null);

  useEffect(() => {
    const el = glowRef.current;
    if (!el) return;

    const onMove = (e: PointerEvent) => {
      target.current.x = e.clientX;
      target.current.y = e.clientY;
    };

    const animate = () => {
      current.current.x += (target.current.x - current.current.x) * 0.12;
      current.current.y += (target.current.y - current.current.y) * 0.12;

      el.style.transform = `translate(${current.current.x - size / 2}px, ${current.current.y - size / 2}px)`;
      raf.current = requestAnimationFrame(animate);
    };

    window.addEventListener("pointermove", onMove, { passive: true });

    target.current.x = window.innerWidth / 2;
    target.current.y = window.innerHeight / 3;
    current.current.x = target.current.x;
    current.current.y = target.current.y;

    raf.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [size]);

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        width: size,
        height: size,
        zIndex: 5,              // hamma joyda ko‘rinsin
        pointerEvents: "none",  // klikni bloklamasin
        filter: `blur(${blur}px)`,
        opacity,
        borderRadius: 9999,
        mixBlendMode: "multiply",
        // background:
        //   "radial-gradient(circle at 30% 30%, rgba(0,140,255,1), rgba(0,140,255,0) 55%)," +
        //   "radial-gradient(circle at 70% 60%, rgba(255,122,0,1), rgba(255,122,0,0) 55%)," +
        //   "radial-gradient(circle at 40% 80%, rgba(0,200,120,1), rgba(0,200,120,0) 60%)",
      }}
    />
  );
}
