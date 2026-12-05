"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Music, Play, Pause, ArrowLeft, Disc3, Sparkles } from "lucide-react";
import { FeaturedHymnItem } from "@/data/choir-profile";

interface ChoirFeaturedHymnsProps {
  hymns: FeaturedHymnItem[];
}

export default function ChoirFeaturedHymns({ hymns }: ChoirFeaturedHymnsProps) {
  const [playingId, setPlayingId] = useState<string | null>(null);

  const togglePlay = (id: string) => {
    setPlayingId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="hymns" className="py-20 bg-surface-canvas relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-100 border border-gold-200 text-burgundy text-xs font-bold mb-4">
              <Music className="w-4 h-4 text-gold-600" />
              <span>ترانيم وكنتاتات مختارة</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-burgundy">
              باقة من ألحان وتسابيح ثمر شفاه
            </h2>
            <p className="text-charcoal-muted text-sm sm:text-base mt-2">
              مقتطفات من الكنتاتات الكنسية والألحان البوليفونية المسجلة لكورال ثمر شفاه.
            </p>
          </div>

          <Link
            href="/songs"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-burgundy text-gold font-bold text-sm shadow-md hover:bg-burgundy-hover transition-all self-start md:self-auto"
          >
            <span>تصفح مكتبة الترانيم الكاملة والنوت</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </motion.div>

        {/* Hymns Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {hymns.map((hymn, idx) => {
            const isPlaying = playingId === hymn.id;
            return (
              <motion.div
                key={hymn.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                whileHover={{ y: -4 }}
                className={`bg-white rounded-2xl p-6 border transition-all flex items-center justify-between gap-4 group ${
                  isPlaying
                    ? "border-burgundy shadow-card-hover ring-2 ring-gold/40"
                    : "border-surface-border shadow-sm hover:shadow-card-hover hover:border-gold"
                }`}
              >
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => togglePlay(hymn.id)}
                    aria-label={isPlaying ? "Pause" : "Play"}
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                      isPlaying
                        ? "bg-burgundy text-gold scale-105 shadow-md shadow-burgundy/20"
                        : "bg-gold-100 text-burgundy group-hover:bg-burgundy group-hover:text-gold"
                    }`}
                  >
                    {isPlaying ? (
                      <Pause className="w-6 h-6 animate-pulse" />
                    ) : (
                      <Play className="w-6 h-6 ms-0.5" />
                    )}
                  </button>

                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {hymn.isCantata && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-gold-100 text-burgundy border border-gold-300">
                          <Sparkles className="w-3 h-3 text-gold-600" />
                          <span>كنتاتا كنسية</span>
                        </span>
                      )}
                      <span className="text-[11px] text-charcoal-muted">
                        {hymn.categoryAr}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-burgundy group-hover:text-gold-700 transition-colors">
                      {hymn.titleAr}
                    </h3>

                    {isPlaying && (
                      <div className="flex items-center gap-1 mt-2">
                        {[0.4, 0.9, 0.5, 1, 0.6].map((h, i) => (
                          <motion.span
                            key={i}
                            animate={{ height: ["30%", `${h * 100}%`, "35%"] }}
                            transition={{
                              duration: 0.6,
                              repeat: Infinity,
                              delay: i * 0.1,
                            }}
                            className="w-1 h-4 bg-burgundy rounded-full"
                          />
                        ))}
                        <span className="text-[11px] font-bold text-burgundy ms-1.5">
                          جارٍ التشغيل التجريبي...
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 text-xs font-mono text-charcoal-muted shrink-0">
                  <span className="flex items-center gap-1">
                    <Disc3
                      className={`w-4 h-4 text-gold-600 ${
                        isPlaying ? "animate-spin" : ""
                      }`}
                    />
                    <span>{hymn.duration}</span>
                  </span>
                  <Link
                    href="/songs"
                    className="text-xs font-bold text-burgundy hover:underline"
                  >
                    عرض النوتة
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
