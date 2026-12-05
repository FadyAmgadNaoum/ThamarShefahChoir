"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Mic2, Activity } from "lucide-react";
import { VocalSectionInfo } from "@/data/choir-profile";

interface ChoirVocalSectionsProps {
  sections: VocalSectionInfo[];
}

export default function ChoirVocalSections({ sections }: ChoirVocalSectionsProps) {
  const [activeKey, setActiveKey] = useState<string | null>(null);

  return (
    <section className="py-20 bg-stone-900 text-white relative overflow-hidden">
      {/* Background Decorative Soundwave Ambient */}
      <div className="absolute inset-0 opacity-15 pointer-events-none">
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-[320px] bg-gradient-to-r from-gold-500 via-burgundy to-gold-500 blur-3xl"
        />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-stone-800 border border-gold/30 text-gold-300 text-xs font-bold mb-4">
            <Mic2 className="w-4 h-4 text-gold" />
            <span>التوزيع البوليفوني المتكامل</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-white mb-4">
            الأقسام الصوتية وتوافق الهارموني (SATB)
          </h2>
          <p className="text-stone-300 text-sm sm:text-base">
            يتكامل الكورال من أربعة أقسام صوتية منضبطة تنسج معاً التوافق اللحني الكنسي بجمال وخشوع.
          </p>
        </motion.div>

        {/* 4 Interactive Voice Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {sections.map((section, idx) => {
            const isSelected = activeKey === section.key;
            return (
              <motion.div
                key={section.key}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -6 }}
                onClick={() => setActiveKey(isSelected ? null : section.key)}
                className={`rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between group cursor-pointer border ${
                  isSelected
                    ? "bg-burgundy-950 border-gold shadow-xl shadow-gold/10"
                    : "bg-stone-800 border-stone-700 hover:bg-burgundy-950 hover:border-gold"
                }`}
              >
                <div>
                  {/* Symbol & Range Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gold text-burgundy-950 flex items-center justify-center font-display font-black text-xl group-hover:scale-110 transition-transform shadow-sm">
                      {section.symbol}
                    </div>
                    <span className="text-[11px] font-mono text-gold-300 bg-black/50 px-2.5 py-1 rounded-md border border-white/10">
                      {section.rangeAr}
                    </span>
                  </div>

                  {/* Section Title */}
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-gold transition-colors">
                    {section.titleAr}
                  </h3>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-stone-300 leading-relaxed font-sans">
                    {section.descAr}
                  </p>
                </div>

                {/* Interactive Acoustic Soundwave Bar */}
                <div className="mt-6 pt-4 border-t border-white/10 space-y-2">
                  <div className="flex items-end gap-1 h-5 justify-center">
                    {[0.4, 0.9, 0.6, 1, 0.7, 0.85, 0.5].map((h, i) => (
                      <motion.span
                        key={i}
                        animate={
                          isSelected
                            ? { height: ["25%", `${h * 100}%`, "30%"] }
                            : { height: `${h * 70}%` }
                        }
                        transition={
                          isSelected
                            ? { duration: 0.7, repeat: Infinity, delay: i * 0.08 }
                            : { duration: 0.3 }
                        }
                        className="w-1.5 rounded-full bg-gold"
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-stone-300">
                    <span className="flex items-center gap-1">
                      <Activity className="w-3.5 h-3.5 text-gold" />
                      <span>{isSelected ? "نشط — صوت متناغم" : "اضغط للمعاينة"}</span>
                    </span>
                    <span className="text-gold-400 font-bold font-mono">100%</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
