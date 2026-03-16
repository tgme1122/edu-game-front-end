import * as React from "react";
import { cn } from "../../utils/cn";

export type ProgressProps = React.HTMLAttributes<HTMLDivElement> & {
  value?: number; // 0..100
};

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value = 0, ...props }, ref) => {
    const safe = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
    return (
      <div
        ref={ref}
        className={cn(
          "relative h-2.5 w-full overflow-hidden rounded-full bg-white/10 border border-white/10",
          className
        )}
        {...props}
      >
        <div
          className="h-full w-full origin-left rounded-full bg-gradient-to-r from-emerald-300/90 via-emerald-200/85 to-lime-200/80"
          style={{ transform: `scaleX(${safe / 100})` }}
        />
      </div>
    );
  }
);
Progress.displayName = "Progress";

