import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

type Props = {
  baseX: number;
  amplitude: number;
  duration: number;
  count?: number;
  scale?: number;
};

export function LilyPadFlowLayer({
  baseX,
  amplitude,
  duration,
  count = 6,
  scale = 1,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const padRefs = useRef<HTMLDivElement[]>([]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      padRefs.current.forEach((pad, index) => {
        const laneHeight = window.innerHeight;
        const startY = laneHeight + index * 140;
        const driftSeed = index * 0.6;

        gsap.set(pad, {
          x: 0,
          y: startY,
          opacity: 0.85 - index * 0.06,
        });

        const tween = gsap.to(pad, {
          y: -220,
          duration: duration + index * 0.8,
          repeat: -1,
          ease: "none",
          delay: index * 1.8,
          onUpdate: () => {
            const progress = tween.progress();
            const drift = Math.sin(progress * Math.PI * 2 + driftSeed) * amplitude;
            const rotate = Math.sin(progress * Math.PI * 2 + driftSeed) * 8;
            gsap.set(pad, { x: drift, rotate });
          },
        });

        gsap.fromTo(
          pad,
          { scale: 0.96 * scale },
          {
            scale: 1.04 * scale,
            duration: 2.2,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: index * 0.25,
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, [amplitude, duration, scale]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-[3]"
      style={{ left: `${baseX}%` }}
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          ref={(node) => {
            if (node) padRefs.current[index] = node;
          }}
          className="absolute h-12 w-16 -translate-x-1/2 rounded-[50%] border border-emerald-100/15 bg-[radial-gradient(circle_at_30%_28%,rgba(192,255,208,0.55),rgba(47,118,77,0.88)_56%,rgba(12,58,34,1)_100%)] shadow-[0_10px_20px_rgba(0,0,0,0.28)]"
        />
      ))}
    </div>
  );
}