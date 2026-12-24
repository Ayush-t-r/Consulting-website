import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    return (
      <div className="space-y-1.5">
        {label ? (
          <label
            htmlFor={inputId}
            className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
          >
            {label}
          </label>
        ) : null}
        <input
          id={inputId}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className={cn(
            "w-full rounded-[6px] border border-white/15 bg-[#0D1119] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#7D8593] transition-colors focus:border-[#E3BC82] focus:outline-none",
            error && "border-[#E58A7A] focus:border-[#E58A7A]",
            className
          )}
          {...props}
        />
        {hint && !error ? (
          <p id={`${inputId}-hint`} className="text-xs text-muted">
            {hint}
          </p>
        ) : null}
        {error ? (
          <p id={`${inputId}-error`} role="alert" className="text-xs text-oxblood">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    return (
      <div className="space-y-1.5">
        {label ? (
          <label
            htmlFor={inputId}
            className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
          >
            {label}
          </label>
        ) : null}
        <textarea
          id={inputId}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className={cn(
            "w-full rounded-[6px] border border-white/15 bg-[#0D1119] px-3.5 py-2.5 text-sm leading-relaxed text-[#F4F1EA] placeholder:text-[#7D8593] transition-colors focus:border-[#E3BC82] focus:outline-none",
            error && "border-[#E58A7A] focus:border-[#E58A7A]",
            className
          )}
          {...props}
        />
        {hint && !error ? (
          <p id={`${inputId}-hint`} className="text-xs text-muted">
            {hint}
          </p>
        ) : null}
        {error ? (
          <p id={`${inputId}-error`} role="alert" className="text-xs text-oxblood">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: Array<{ value: string; label: string }>;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, options, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    return (
      <div className="space-y-1.5">
        {label ? (
          <label
            htmlFor={inputId}
            className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
          >
            {label}
          </label>
        ) : null}
        <select
          id={inputId}
          ref={ref}
          aria-invalid={Boolean(error)}
          className={cn(
            "w-full rounded-[6px] border border-white/15 bg-[#0D1119] px-3.5 py-2.5 text-sm text-[#F4F1EA] transition-colors focus:border-[#E3BC82] focus:outline-none",
            error && "border-[#E58A7A] focus:border-[#E58A7A]",
            className
          )}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error ? (
          <p role="alert" className="text-xs text-oxblood">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);
Select.displayName = "Select";
