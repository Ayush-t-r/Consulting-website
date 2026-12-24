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

export function AnalyticsCharts({
  funnelData,
  pageData,
}: {
  funnelData: Array<{ stage: string; count: number }>;
  pageData: Array<{ path: string; views: number }>;
}) {
  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-2">
      <div className="min-w-0 overflow-hidden rounded-[8px] border border-white/10 bg-[#121720] p-5 sm:p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#E3BC82]">
          Conversion Funnel
        </p>
        <h2 className="mt-1 font-serif text-xl font-normal text-[#F4F1EA]">
          Activity by Stage
        </h2>
        <div className="mt-5 h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={funnelData} margin={{ top: 8, right: 8, left: -16, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis dataKey="stage" tick={{ fill: "#9DA3AE", fontSize: 11 }} axisLine={{ stroke: "rgba(255,255,255,0.12)" }} tickLine={false} />
              <YAxis tick={{ fill: "#8B929E", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ backgroundColor: "#121720", border: "1px solid rgba(227,188,130,0.35)", fontSize: "12px", color: "#F4F1EA" }} />
              <Bar dataKey="count" name="Events" fill="#E3BC82" radius={[3, 3, 0, 0]} maxBarSize={44} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="min-w-0 overflow-hidden rounded-[8px] border border-white/10 bg-[#121720] p-5 sm:p-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8B929E]">
          First-Party Telemetry
        </p>
        <h2 className="mt-1 font-serif text-xl font-normal text-[#F4F1EA]">
          Top Tracked Paths
        </h2>
        <div className="mt-5 h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={pageData} layout="vertical" margin={{ top: 4, right: 16, left: 20, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#8B929E", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <YAxis type="category" dataKey="path" width={92} tick={{ fill: "#F4F1EA", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#121720", border: "1px solid rgba(227,188,130,0.35)", fontSize: "12px", color: "#F4F1EA" }} />
              <Bar dataKey="views" name="Hits" fill="#C99B58" radius={[0, 3, 3, 0]} maxBarSize={26} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
