import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    const variants: Record<string, string> = {
      primary:
        "bg-[#E3BC82] text-[#0B0E13] border border-[#E3BC82] hover:bg-[#ECCB98] hover:border-[#ECCB98]",
      secondary:
        "bg-[#F4F1EA] text-[#0B0E13] border border-[#F4F1EA] hover:bg-white",
      outline:
        "bg-transparent text-[#F4F1EA] border border-white/20 hover:border-[#E3BC82] hover:text-[#E3BC82]",
      ghost:
        "bg-transparent text-[#F4F1EA] border border-transparent hover:bg-white/5",
      danger:
        "bg-transparent text-[#E58A7A] border border-[#E58A7A]/40 hover:bg-[#E58A7A] hover:text-[#0B0E13]",
    };

    const sizes: Record<string, string> = {
      sm: "px-3.5 py-2 text-xs tracking-[0.04em]",
      md: "px-5 py-2.5 text-sm tracking-[0.01em]",
      lg: "px-7 py-3.5 text-sm tracking-[0.02em]",
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-[6px] font-medium transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
