import * as React from "react";
import { cn } from "../../utils/cn";

export type BadgeVariant = "default" | "success" | "danger" | "info" | "outline";

export type BadgeProps = React.HTMLAttributes<HTMLDivElement> & {
  variant?: BadgeVariant;
};

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const base =
    "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-extrabold tracking-tight backdrop-blur";

  const styles =
    variant === "success"
      ? "border-emerald-200/25 bg-emerald-400/20 text-emerald-50"
      : variant === "danger"
        ? "border-red-200/25 bg-red-500/18 text-red-50"
        : variant === "info"
          ? "border-sky-200/25 bg-sky-400/18 text-sky-50"
          : variant === "outline"
            ? "border-white/18 bg-transparent text-white/80"
            : "border-white/18 bg-white/10 text-white/90";

  return <div className={cn(base, styles, className)} {...props} />;
}
export * from "./badge";

