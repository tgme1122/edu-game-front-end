import React from "react";
import type { Side } from "./types";

export function TankSprite({
  side,
  imgUrl,
  defeated,
  className,
}: {
  side: Side;
  imgUrl: string;
  defeated: boolean;
  className?: string;
}) {
  const flip = side === "right";
  return (
    <div className={className}>
      <div
        className={`relative h-full w-full select-none ${
          defeated ? "opacity-60 saturate-50" : "opacity-100"
        }`}
      >
        <img
          src={imgUrl}
          alt={`${side} tank`}
          draggable={false}
          className="h-full w-full object-contain drop-shadow-[0_22px_24px_rgba(0,0,0,0.32)]"
          style={{
            transform: flip ? "scaleX(-1)" : "none",
            transformOrigin: "50% 50%",
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 -bottom-2 mx-auto h-5 w-[78%] rounded-[999px] bg-black/35 blur-[10px]" />
      </div>
    </div>
  );
}

