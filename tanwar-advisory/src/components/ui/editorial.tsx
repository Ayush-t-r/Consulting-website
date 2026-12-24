import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  tone?: "default" | "forest" | "oxblood" | "muted";
  className?: string;
}

export function Badge({ children, tone = "default", className }: BadgeProps) {
  const tones = {
    default: "border-white/15 text-[#D0D4DC] bg-white/[0.04]",
    forest: "border-[#E3BC82]/40 text-[#E3BC82] bg-[#E3BC82]/10",
    oxblood: "border-[#E3BC82]/35 text-[#ECCB98] bg-[#E3BC82]/10",
    muted: "border-white/10 text-[#8B929E] bg-transparent",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[4px] border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function SectionIndex({
  index,
  label,
  className,
}: {
  index: string;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#8B929E]",
        className
      )}
    >
      <span className="text-[#E3BC82] tabular-nums">{index}</span>
      <span className="h-px w-6 bg-[#E3BC82]/45" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function Hairline({ className }: { className?: string }) {
  return <hr className={cn("border-0 border-t border-white/10", className)} />;
}
