"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const SERIES_TABS = [
  {
    key: "margin",
    label: "Margin & Retention (%)",
    data: [
      { name: "Retail EBITDA", before: 7.8, after: 13.4 },
      { name: "B2B SaaS NRR", before: 96, after: 114 },
      { name: "On-Time Dispatch", before: 91.2, after: 98.4 },
    ],
  },
  {
    key: "cycle",
    label: "Cycle Reduction (Days)",
    data: [
      { name: "Mfg. DSO", before: 68, after: 41 },
      { name: "Month-End Close", before: 22, after: 5 },
      { name: "Renewal Approval", before: 14, after: 2 },
    ],
  },
] as const;

export function OutcomesChart() {
  const [tab, setTab] = React.useState<"margin" | "cycle">("cycle");
  const active = SERIES_TABS.find((t) => t.key === tab) || SERIES_TABS[1];

  return (
    <div className="rounded-[10px] border border-white/10 bg-[#10151E]/90 p-6 backdrop-blur-sm sm:p-8">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#E3BC82]">
            Audited Benchmarks
          </p>
          <h3 className="mt-1.5 font-serif text-[1.6rem] font-normal text-[#F4F1EA]">
            Baseline vs. Post-Engagement
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {SERIES_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`rounded-[5px] border px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                tab === t.key
                  ? "border-[#E3BC82] bg-[#E3BC82] text-[#0B0E13]"
                  : "border-white/15 bg-white/[0.03] text-[#B8BCC4] hover:border-[#E3BC82]/60 hover:text-[#F4F1EA]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 h-[270px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={[...active.data]}
            margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
            barGap={8}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: "#9DA3AE", fontSize: 11, fontFamily: "var(--font-ibm-plex-sans)" }}
              axisLine={{ stroke: "rgba(255,255,255,0.12)" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#8B929E", fontSize: 11, fontFamily: "var(--font-ibm-plex-mono)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(227,188,130,0.06)" }}
              contentStyle={{
                backgroundColor: "#121720",
                border: "1px solid rgba(227,188,130,0.35)",
                borderRadius: "6px",
                fontSize: "12px",
                color: "#F4F1EA",
              }}
            />
            <Bar dataKey="before" name="Baseline" fill="rgba(255,255,255,0.22)" radius={[3, 3, 0, 0]} maxBarSize={42} />
            <Bar dataKey="after" name="Post-Engagement" fill="#E3BC82" radius={[3, 3, 0, 0]} maxBarSize={42} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#8B929E]">
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-white/25" /> Baseline
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[#E3BC82]" /> Post-Engagement
          </span>
        </div>
        <span>CS—011 &middot; CS—012 &middot; CS—013 &middot; CS—014</span>
      </div>
    </div>
  );
}
