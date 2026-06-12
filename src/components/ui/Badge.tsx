import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success" | "danger" | "outline";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "bg-gray-100 text-gray-800 border-transparent",
    success: "bg-success-bg text-success-text border-transparent",
    danger: "bg-danger-bg text-danger-text border-transparent",
    outline: "text-gray-600 border-gray-200",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

export { Badge };
