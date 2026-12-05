"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Award } from "lucide-react";
import { MilestoneItem } from "@/data/choir-profile";

interface ChoirTimelineProps {
  history: MilestoneItem[];
}

export default function ChoirTimeline({ history }: ChoirTimelineProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  return (
    <section id="history" className="py-20 bg-stone-50 border-y border-surface-border relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-burgundy/10 border border-burgundy/20 text-burgundy text-xs font-bold mb-4">
            <Calendar className="w-4 h-4 text-burgundy" />
            <span>مسيرة أكثر من ربع قرن</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-burgundy mb-4">
            محطات مضيئة في تاريخ كورال ثمر شفاه
          </h2>
          <p className="text-charcoal-muted text-sm sm:text-base">
            رحلة التسبيح والبركة منذ التأسيس عام 2000 في كنيسة الشهيد مارجرجس بسوهاج وحتى يومنا هذا.
          </p>
        </motion.div>

        {/* Timeline Path */}
        <div className="relative border-s-2 border-gold-300 ms-5 sm:ms-36 space-y-10">
          {history.map((milestone, idx) => {
            const isSelected = selectedIdx === idx;
            return (
              <motion.div
                key={milestone.id || idx}
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                onClick={() => setSelectedIdx(isSelected ? null : idx)}
                className="relative ps-6 sm:ps-8 group cursor-pointer"
              >
                {/* Year Marker Badge */}
                <div className="hidden sm:flex absolute -start-36 top-1.5 w-28 justify-end text-end font-mono font-extrabold text-base text-burgundy">
                  <span
                    className={`px-2.5 py-0.5 rounded-md border transition-colors ${
                      isSelected
                        ? "bg-burgundy text-white border-burgundy"
                        : "bg-gold-100 text-burgundy border-gold-300 group-hover:bg-burgundy group-hover:text-white"
                    }`}
                  >
                    {milestone.year}
                  </span>
                </div>

                {/* Timeline Dot Indicator */}
                <div
                  className={`absolute -start-[17px] top-2 w-8 h-8 rounded-full bg-white border-4 shadow-md flex items-center justify-center transition-all duration-300 ${
                    isSelected
                      ? "scale-125 border-burgundy"
                      : "border-gold group-hover:scale-125 group-hover:border-burgundy"
                  }`}
                >
                  <Award className="w-3.5 h-3.5 text-gold-600" />
                </div>

                {/* Milestone Card */}
                <motion.div
                  whileHover={{ y: -3 }}
                  className={`rounded-2xl p-6 border transition-all ${
                    isSelected
                      ? "bg-burgundy text-white border-burgundy shadow-xl"
                      : "bg-white border-surface-border shadow-sm hover:shadow-card-hover hover:border-gold"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="sm:hidden font-mono font-bold text-xs px-2.5 py-0.5 rounded-full bg-gold-100 text-burgundy border border-gold-300">
                      {milestone.year}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        isSelected
                          ? "bg-gold text-burgundy-950"
                          : "bg-burgundy/10 text-burgundy"
                      }`}
                    >
                      {milestone.badgeAr}
                    </span>
                  </div>

                  <h3
                    className={`text-xl font-bold mb-2 ${
                      isSelected ? "text-gold" : "text-burgundy"
                    }`}
                  >
                    {milestone.titleAr}
                  </h3>

                  <p
                    className={`text-sm leading-relaxed font-sans ${
                      isSelected ? "text-stone-100" : "text-charcoal-muted"
                    }`}
                  >
                    {milestone.descAr}
                  </p>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
