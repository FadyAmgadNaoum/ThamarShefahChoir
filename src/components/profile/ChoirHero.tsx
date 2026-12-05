"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Music, Calendar, Image as ImageIcon, Edit3, ArrowDown, Sparkles } from "lucide-react";
import { ChoirProfileData } from "@/data/choir-profile";

interface ChoirHeroProps {
  profile: ChoirProfileData;
  isAdmin: boolean;
}

function AnimatedStat({ target, label }: { target: string | number; label: string }) {
  const raw = String(target);
  const numericTarget = parseInt(raw.replace(/\D/g, ""), 10) || 0;
  const hasPlus = raw.includes("+");
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (numericTarget === 0) return;
    let start = 0;
    const duration = 1100;
    const stepTime = 24;
    const steps = Math.max(1, Math.floor(duration / stepTime));
    const increment = numericTarget / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= numericTarget) {
        setCount(numericTarget);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [numericTarget]);

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 320, damping: 22 }}
      className="p-4 sm:p-5 rounded-2xl bg-stone-900/80 border border-gold/25 hover:border-gold hover:bg-burgundy-950 transition-colors shadow-lg"
    >
      <div className="text-3xl sm:text-4xl font-extrabold text-gold font-mono">
        {hasPlus ? `+${count}` : count}
      </div>
      <div className="text-xs sm:text-sm text-stone-200 mt-1 font-medium">{label}</div>
    </motion.div>
  );
}

export default function ChoirHero({ profile, isAdmin }: ChoirHeroProps) {
  const { general, stats } = profile;

  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24 bg-gradient-to-b from-stone-900 via-burgundy-950 to-surface-canvas text-white">
      {/* Background Decorative Ambient Glow */}
      <div className="absolute inset-0 pointer-events-none opacity-25">
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.35, 0.55, 0.35] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[720px] h-[720px] bg-gradient-to-tr from-gold-500/35 via-burgundy-500/25 to-transparent rounded-full blur-3xl"
        />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        {/* Admin Quick Edit Floating Banner */}
        {isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-stone-900 border border-gold/50 text-gold-200 text-xs font-medium mb-6 shadow-md"
          >
            <Sparkles className="w-4 h-4 text-gold-400" />
            <span>أنت مسجل كمشرف على النظام</span>
            <Link
              href="/admin/profile"
              className="ms-2 px-2.5 py-0.5 rounded-md bg-gold text-burgundy-950 font-bold hover:bg-gold-300 transition-colors flex items-center gap-1 text-[11px]"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>تعديل صفحة الكورال</span>
            </Link>
          </motion.div>
        )}

        {/* Church & Foundation Year Pill */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-wrap items-center justify-center gap-2 mb-6"
        >
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-stone-900/90 border border-gold/30 text-gold-300 text-xs sm:text-sm font-semibold tracking-wide">
            <span>⛪</span>
            <span>{general.churchAr}</span>
          </span>
          <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-burgundy border border-gold/40 text-gold-200 text-xs font-bold">
            {general.mottoAr}
          </span>
        </motion.div>

        {/* Official Choir Logo with Gentle Float */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="mb-6"
        >
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            whileHover={{ scale: 1.07, rotate: 2 }}
            className="relative w-28 h-28 sm:w-36 sm:h-36 mx-auto rounded-full overflow-hidden border-4 border-gold shadow-2xl shadow-gold/25 bg-white cursor-pointer"
          >
            <Image
              src={general.logoUrl || "/images/logo.jpg"}
              alt={general.nameAr}
              fill
              className="object-contain p-2"
              priority
            />
          </motion.div>
        </motion.div>

        {/* Main Title & Slogan */}
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl sm:text-6xl font-display font-extrabold tracking-tight text-white mb-4"
        >
          <span className="block drop-shadow-sm">{general.nameAr}</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.18 }}
          className="max-w-2xl mx-auto text-base sm:text-xl text-stone-200/95 font-light leading-relaxed mb-6"
        >
          {general.shortBioAr}
        </motion.p>

        {/* Bible Verse Banner */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.24 }}
          className="max-w-xl mx-auto mb-10 p-4 rounded-2xl bg-stone-900/75 border border-gold/30 text-gold-200 text-sm sm:text-base italic font-serif shadow-md"
        >
          {general.verseAr}
        </motion.div>

        {/* Quick CTA Actions */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-14"
        >
          <a
            href="#hymns"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gold text-burgundy-950 font-bold text-sm sm:text-base shadow-lg shadow-gold/25 hover:bg-gold-300 hover:shadow-xl transition-all"
          >
            <Music className="w-5 h-5" />
            <span>استمع للترانيم والكنتاتات</span>
          </a>

          <a
            href="#history"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-stone-800 hover:bg-gold text-white hover:text-burgundy-950 font-bold text-sm sm:text-base border border-gold/40 hover:border-gold transition-all"
          >
            <Calendar className="w-5 h-5 text-gold-300" />
            <span>تاريخ ومحطات الكورال</span>
          </a>

          <a
            href="#gallery"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-stone-800 hover:bg-gold text-white hover:text-burgundy-950 font-bold text-sm sm:text-base border border-gold/40 hover:border-gold transition-all"
          >
            <ImageIcon className="w-5 h-5 text-gold-300" />
            <span>معرض الصور</span>
          </a>
        </motion.div>

        {/* 4 Key Animated Numerical Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-6 border-t border-white/15">
          <AnimatedStat target={stats.years} label="سنة تسبيح وعطاء" />
          <AnimatedStat target={stats.members} label="مرنم ومرنمة وخادم" />
          <AnimatedStat target={stats.hymns} label="ترنيمة وكنتاتا مسجلة" />
          <AnimatedStat target={stats.concerts} label="احتفالية ومهرجان روحي" />
        </div>

        {/* Scroll Indicator */}
        <div className="mt-12 flex justify-center">
          <a
            href="#about"
            aria-label="Scroll to About section"
            className="p-2.5 rounded-full text-gold-300 hover:text-burgundy-950 hover:bg-gold transition-colors animate-bounce"
          >
            <ArrowDown className="w-5 h-5" />
          </a>
        </div>
      </div>
    </section>
  );
}
