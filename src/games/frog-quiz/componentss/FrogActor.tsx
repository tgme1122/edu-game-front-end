import {
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from "react";
import gsap from "gsap";
import type { FrogActorHandle, TeamId, Vec2 } from "../types";

type Props = {
  teamId: TeamId;
  initialPosition: Vec2;
};

export const FrogActor = forwardRef<FrogActorHandle, Props>(
  ({ teamId, initialPosition }, ref) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);
    const shadowRef = useRef<HTMLDivElement>(null);

    const setPosition = (pos: Vec2) => {
      if (!rootRef.current) return;

      gsap.set(rootRef.current, {
        left: `${pos.x}%`,
        top: `${pos.y}%`,
        xPercent: -50,
        yPercent: -50,
        opacity: 1,
        scale: 1,
        rotate: 0,
        x: 0,
        y: 0,
      });

      if (shadowRef.current) {
        gsap.set(shadowRef.current, { scale: 1, opacity: 0.28 });
      }

      if (bodyRef.current) {
        gsap.set(bodyRef.current, {
          rotate: 0,
          scale: 1,
          scaleX: 1,
          scaleY: 1,
        });
      }
    };

    useLayoutEffect(() => {
      setPosition(initialPosition);
    }, [initialPosition.x, initialPosition.y]);

    useImperativeHandle(ref, () => ({
      jumpToPad: (pad: Vec2) =>
        new Promise<void>((resolve) => {
          const root = rootRef.current;
          const body = bodyRef.current;
          const shadow = shadowRef.current;

          if (!root || !body || !shadow) {
            resolve();
            return;
          }

          const tl = gsap.timeline({ onComplete: resolve });

          tl.to(body, { scaleX: 1.08, scaleY: 0.92, duration: 0.08 });
          tl.to(shadow, { scale: 0.72, opacity: 0.18, duration: 0.16 }, 0);

          tl.to(root, {
            y: -46,
            duration: 0.18,
            ease: "power2.out",
          });

          tl.to(
            root,
            {
              left: `${pad.x}%`,
              top: `${pad.y}%`,
              duration: 0.42,
              ease: "power2.inOut",
            },
            0.08
          );

          tl.to(root, {
            y: 0,
            duration: 0.26,
            ease: "bounce.out",
          });

          tl.to(
            body,
            {
              scaleX: 0.96,
              scaleY: 1.06,
              duration: 0.12,
              yoyo: true,
              repeat: 1,
            },
            "-=0.08"
          );

          tl.to(shadow, { scale: 1, opacity: 0.28, duration: 0.16 }, "-=0.18");
          tl.set(body, { scaleX: 1, scaleY: 1, scale: 1, rotate: 0 });
        }),

      sink: () =>
        new Promise<void>((resolve) => {
          const root = rootRef.current;
          const body = bodyRef.current;
          const shadow = shadowRef.current;

          if (!root || !body || !shadow) {
            resolve();
            return;
          }

          const tl = gsap.timeline({ onComplete: resolve });

          tl.to(root, {
            x: 8,
            duration: 0.06,
            repeat: 3,
            yoyo: true,
            ease: "none",
          });

          tl.to(body, {
            rotate: -12,
            duration: 0.12,
          });

          tl.to(root, {
            y: 36,
            opacity: 0,
            scale: 0.78,
            duration: 0.46,
            ease: "power2.in",
          });

          tl.to(shadow, { scale: 1.3, opacity: 0.08, duration: 0.36 }, "<");
        }),

      resetTo: (pad: Vec2) => {
        setPosition(pad);
      },

      finalRunToLand: (path: Vec2[]) =>
        new Promise<void>((resolve) => {
          const root = rootRef.current;
          const body = bodyRef.current;

          if (!root || !body) {
            resolve();
            return;
          }

          const tl = gsap.timeline({ onComplete: resolve });

          path.forEach((point) => {
            tl.to(body, { scaleX: 1.08, scaleY: 0.92, duration: 0.08 });
            tl.to(root, { y: -42, duration: 0.16, ease: "power2.out" });
            tl.to(
              root,
              {
                left: `${point.x}%`,
                top: `${point.y}%`,
                duration: 0.28,
                ease: "power2.inOut",
              },
              "-=0.04"
            );
            tl.to(root, { y: 0, duration: 0.22, ease: "bounce.out" });
          });

          tl.to(body, {
            scale: 1.08,
            duration: 0.18,
            yoyo: true,
            repeat: 1,
          });

          tl.set(body, { scale: 1, scaleX: 1, scaleY: 1, rotate: 0 });
        }),

      pulseLock: () =>
        new Promise<void>((resolve) => {
          const body = bodyRef.current;

          if (!body) {
            resolve();
            return;
          }

          gsap.fromTo(
            body,
            { scale: 1 },
            {
              scale: 1.08,
              duration: 0.16,
              yoyo: true,
              repeat: 1,
              onComplete: resolve,
            }
          );
        }),
    }));

    const isTeam1 = teamId === "team1";

    return (
      <div ref={rootRef} className="absolute z-20">
        <div
          ref={shadowRef}
          className="absolute left-1/2 top-[78%] h-5 w-12 -translate-x-1/2 rounded-full bg-black/35 blur-sm"
        />

        <div ref={bodyRef} className="relative h-20 w-20">
          <div
            className={`absolute inset-0 rounded-full shadow-[0_16px_40px_rgba(0,0,0,0.35)] ${
              isTeam1
                ? "bg-[radial-gradient(circle_at_35%_30%,#86efac_0%,#22c55e_52%,#14532d_100%)]"
                : "bg-[radial-gradient(circle_at_35%_30%,#c4b5fd_0%,#8b5cf6_52%,#4c1d95_100%)]"
            }`}
          />
          <div className="absolute left-[18%] top-[10%] h-7 w-7 rounded-full bg-white">
            <div className="absolute left-[38%] top-[32%] h-3 w-3 rounded-full bg-slate-950" />
          </div>
          <div className="absolute right-[18%] top-[10%] h-7 w-7 rounded-full bg-white">
            <div className="absolute left-[38%] top-[32%] h-3 w-3 rounded-full bg-slate-950" />
          </div>
          <div className="absolute bottom-[14%] left-1/2 h-4 w-10 -translate-x-1/2 rounded-full bg-black/20" />
        </div>
      </div>
    );
  }
);

FrogActor.displayName = "FrogActor";