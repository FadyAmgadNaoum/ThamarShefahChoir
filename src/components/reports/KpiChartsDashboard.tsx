"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Music, Users, Activity, CheckCircle2 } from "lucide-react";
import type { FullReportData } from "@/lib/reports/export";

interface KpiChartsDashboardProps {
  data: FullReportData;
  onSelectTierFilter?: (tier: string) => void;
}

const TIER_COLORS: Record<string, { color: string; bg: string; label: string }> = {
  "ممتاز": { color: "#059669", bg: "bg-emerald-600", label: "نخبة / ممتاز" },
  "مثالي": { color: "#2563EB", bg: "bg-blue-600", label: "مثالي" },
  "منتظم": { color: "#DCA40C", bg: "bg-amber-500", label: "منتظم" },
  "يحتاج متابعة": { color: "#DC2626", bg: "bg-red-600", label: "يحتاج متابعة" },
};

export default function KpiChartsDashboard({
  data,
  onSelectTierFilter,
}: KpiChartsDashboardProps) {
  const [hoveredVoice, setHoveredVoice] = useState<string | null>(null);
  const [voiceMetric, setVoiceMetric] = useState<"both" | "attendance" | "punctuality">("both");
  const [hoveredPillar, setHoveredPillar] = useState<number | null>(null);
  const [hoveredTier, setHoveredTier] = useState<string | null>(null);

  // 1. Health Score Pillars (Weighted contributions)
  const healthPillars = useMemo(
    () => [
      {
        id: "attendance",
        label: "معدل الحضور",
        weight: 40,
        score: data.kpis.attendanceRate,
        color: "#640810",
      },
      {
        id: "punctuality",
        label: "الانضباط الزمني",
        weight: 20,
        score: data.kpis.punctualityIndex,
        color: "#2563EB",
      },
      {
        id: "finance",
        label: "التحصيل المالي",
        weight: 20,
        score: data.kpis.financialComplianceRate,
        color: "#DCA40C",
      },
      {
        id: "parity",
        label: "توازن الأصوات",
        weight: 20,
        score: data.kpis.voiceParityScore,
        color: "#059669",
      },
    ],
    [data.kpis]
  );

  // 2. Tier Distribution computed from members
  const tierStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of data.members) {
      const key = m.tierEvaluation || "منتظم";
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    const total = data.members.length || 1;
    return Array.from(counts.entries()).map(([tier, count]) => {
      const meta = TIER_COLORS[tier] || {
        color: "#78716C",
        bg: "bg-stone-500",
        label: tier,
      };
      return {
        tier,
        label: meta.label,
        count,
        pct: Math.round((count / total) * 100),
        color: meta.color,
        bg: meta.bg,
      };
    });
  }, [data.members]);

  // SVG Donut Geometry for Health Gauge
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const healthPct = Math.min(100, Math.max(0, data.kpis.choirHealthScore));
  const healthOffset = circumference - (healthPct / 100) * circumference;

  // SVG Multi-Segment Donut for Tier Distribution
  const tierRadius = 58;
  const tierCirc = 2 * Math.PI * tierRadius;
  let runningOffset = 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print:hidden">
      {/* Diagram 1: Interactive Health Score Radial Gauge & 4-Pillar Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white p-6 rounded-3xl border border-[#EADBB6] shadow-sm flex flex-col justify-between"
      >
        <div className="flex items-center justify-between border-b border-[#FAF0CC] pb-3 mb-4">
          <h3 className="font-bold text-[#640810] text-base flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#DCA40C]" />
            مؤشر صحة الكورال التفاعلي
          </h3>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-gold-100 text-[#640810]">
            / 100
          </span>
        </div>

        <div className="flex flex-col items-center justify-center my-2">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="#FAF0CC"
                strokeWidth="14"
              />
              <motion.circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke={hoveredPillar !== null ? healthPillars[hoveredPillar].color : "#640810"}
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{
                  strokeDashoffset:
                    hoveredPillar !== null
                      ? circumference - (healthPillars[hoveredPillar].score / 100) * circumference
                      : healthOffset,
                }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
              <span className="text-3xl font-black text-[#640810] font-mono">
                {hoveredPillar !== null
                  ? `${healthPillars[hoveredPillar].score}%`
                  : data.kpis.choirHealthScore}
              </span>
              <span className="text-xs font-bold text-[#57534E] mt-0.5">
                {hoveredPillar !== null
                  ? healthPillars[hoveredPillar].label
                  : "الصحة الكلية"}
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Pillar Pills */}
        <div className="grid grid-cols-2 gap-2 mt-4">
          {healthPillars.map((pillar, idx) => (
            <button
              key={pillar.id}
              type="button"
              onMouseEnter={() => setHoveredPillar(idx)}
              onMouseLeave={() => setHoveredPillar(null)}
              onClick={() => setHoveredPillar(hoveredPillar === idx ? null : idx)}
              className={`p-2.5 rounded-xl border text-right transition-all cursor-pointer ${
                hoveredPillar === idx
                  ? "bg-[#640810] text-white border-[#640810] shadow-sm"
                  : "bg-[#FAF7F2] text-[#1C1917] border-[#EADBB6] hover:bg-gold-100 hover:border-[#DCA40C]"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: hoveredPillar === idx ? "#DCA40C" : pillar.color }}
                  />
                  {pillar.label}
                </span>
                <span className="font-mono">{pillar.score}%</span>
              </div>
              <div
                className={`text-[11px] mt-0.5 ${
                  hoveredPillar === idx ? "text-gold-200" : "text-[#57534E]"
                }`}
              >
                الوزن: {pillar.weight}%
              </div>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Diagram 2: Interactive Animated Voice Sections Bar Chart (SATB) */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.08 }}
        className="bg-white p-6 rounded-3xl border border-[#EADBB6] shadow-sm flex flex-col justify-between"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FAF0CC] pb-3 mb-4">
          <h3 className="font-bold text-[#640810] text-base flex items-center gap-2">
            <Music className="w-5 h-5 text-[#DCA40C]" />
            مقارنة الأصوات (SATB)
          </h3>
          <div className="flex items-center gap-1 bg-[#FAF7F2] p-1 rounded-xl border border-[#EADBB6]">
            {[
              { id: "both", label: "الكل" },
              { id: "attendance", label: "الحضور" },
              { id: "punctuality", label: "الانضباط" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setVoiceMetric(tab.id as any)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  voiceMetric === tab.id
                    ? "bg-[#640810] text-white"
                    : "text-[#57534E] hover:bg-gold-100 hover:text-[#640810]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Vertical Animated Bars */}
        <div className="h-52 flex items-end justify-around gap-3 px-2 pt-6 pb-2 border-b border-[#FAF0CC]">
          {data.voicePartsBreakdown.map((vp) => {
            const isHovered = hoveredVoice === vp.part;
            return (
              <div
                key={vp.part}
                onMouseEnter={() => setHoveredVoice(vp.part)}
                onMouseLeave={() => setHoveredVoice(null)}
                className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer relative"
              >
                {/* Floating Tooltip */}
                {isHovered && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute -top-2 z-20 bg-[#1C1917] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-xl shadow-lg whitespace-nowrap pointer-events-none"
                  >
                    {vp.partAr}: {vp.count} مرنم • حضور {vp.attendanceRate}% • انضباط {vp.punctualityScore}%
                  </motion.div>
                )}

                <div className="w-full flex items-end justify-center gap-1.5 h-36">
                  {(voiceMetric === "both" || voiceMetric === "attendance") && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.max(8, vp.attendanceRate)}%` }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      className={`w-5 sm:w-6 rounded-t-lg transition-colors ${
                        isHovered ? "bg-[#DCA40C]" : "bg-[#640810]"
                      }`}
                    />
                  )}
                  {(voiceMetric === "both" || voiceMetric === "punctuality") && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.max(8, vp.punctualityScore)}%` }}
                      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                      className={`w-5 sm:w-6 rounded-t-lg transition-colors ${
                        isHovered ? "bg-blue-500" : "bg-blue-600"
                      }`}
                    />
                  )}
                </div>

                <div className="mt-2 text-center">
                  <div className="text-xs font-extrabold text-[#640810]">{vp.partAr}</div>
                  <div className="text-[11px] font-mono text-[#57534E]">{vp.count} مرنم</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-5 pt-3 text-xs font-bold text-[#57534E]">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#640810]" />
            معدل الحضور %
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-blue-600" />
            الانضباط الزمني %
          </span>
        </div>
      </motion.div>

      {/* Diagram 3: Interactive Member Tier Distribution Donut */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.16 }}
        className="bg-white p-6 rounded-3xl border border-[#EADBB6] shadow-sm flex flex-col justify-between"
      >
        <div className="flex items-center justify-between border-b border-[#FAF0CC] pb-3 mb-4">
          <h3 className="font-bold text-[#640810] text-base flex items-center gap-2">
            <Users className="w-5 h-5 text-[#DCA40C]" />
            توزيع مستويات الالتزام
          </h3>
          <span className="text-xs font-bold text-[#57534E]">
            {data.members.length} مرنم
          </span>
        </div>

        <div className="flex items-center justify-center my-2">
          <div className="relative w-40 h-40 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 150 150">
              <circle
                cx="75"
                cy="75"
                r={tierRadius}
                fill="none"
                stroke="#FAF0CC"
                strokeWidth="16"
              />
              {tierStats.map((seg) => {
                const segLength = (seg.pct / 100) * tierCirc;
                const dashArray = `${segLength} ${tierCirc - segLength}`;
                const dashOffset = -runningOffset;
                runningOffset += segLength;
                const isActive = hoveredTier === seg.tier;

                return (
                  <motion.circle
                    key={seg.tier}
                    cx="75"
                    cy="75"
                    r={tierRadius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isActive ? 20 : 16}
                    strokeDasharray={dashArray}
                    strokeDashoffset={dashOffset}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    onMouseEnter={() => setHoveredTier(seg.tier)}
                    onMouseLeave={() => setHoveredTier(null)}
                    className="cursor-pointer transition-all"
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-2">
              <span className="text-2xl font-black text-[#640810] font-mono">
                {hoveredTier
                  ? `${tierStats.find((t) => t.tier === hoveredTier)?.pct || 0}%`
                  : data.members.length}
              </span>
              <span className="text-[11px] font-bold text-[#57534E]">
                {hoveredTier ? hoveredTier : "إجمالي الأعضاء"}
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Clickable Tier Filter List */}
        <div className="space-y-1.5 mt-3">
          {tierStats.map((seg) => (
            <button
              key={seg.tier}
              type="button"
              onMouseEnter={() => setHoveredTier(seg.tier)}
              onMouseLeave={() => setHoveredTier(null)}
              onClick={() => onSelectTierFilter?.(seg.tier)}
              className={`w-full px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                hoveredTier === seg.tier
                  ? "bg-[#640810] text-white border-[#640810]"
                  : "bg-[#FAF7F2] text-[#1C1917] border-[#EADBB6] hover:bg-gold-100 hover:border-[#DCA40C]"
              }`}
            >
              <span className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span>{seg.label}</span>
              </span>
              <span className="font-mono">
                {seg.count} ({seg.pct}%)
              </span>
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
