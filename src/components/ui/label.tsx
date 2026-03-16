import * as React from "react";
import { cn } from "../../utils/cn";

export const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label ref={ref} className={cn("text-xs font-extrabold tracking-tight text-white/80", className)} {...props} />
  )
);
Label.displayName = "Label";

