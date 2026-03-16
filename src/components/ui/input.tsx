import * as React from "react";
import { cn } from "../../utils/cn";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "h-10 w-full rounded-[calc(var(--radius)-8px)] border border-white/14 bg-white/8 px-3 text-sm font-semibold text-white placeholder:text-white/45 shadow-sm outline-none ring-0 transition focus:border-white/22 focus:bg-white/10",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

