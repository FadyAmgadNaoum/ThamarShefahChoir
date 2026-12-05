"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Clock, UserPlus, HeartHandshake, Phone, Mail, Check } from "lucide-react";
import { ChoirProfileData } from "@/data/choir-profile";

interface ChoirContactProps {
  contact: ChoirProfileData["contact"];
}

export default function ChoirContact({ contact }: ChoirContactProps) {
  const [copiedField, setCopiedField] = useState<"email" | "phone" | null>(null);

  const handleCopy = (field: "email" | "phone", value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  };

  return (
    <section id="contact" className="py-20 bg-stone-50 border-t border-surface-border relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-br from-burgundy-950 via-burgundy to-stone-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden"
        >
          {/* Subtle Decorative Cross Pattern */}
          <div className="absolute top-0 end-0 w-96 h-96 bg-gold/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 text-gold-300 text-xs font-bold mb-4 border border-gold/30">
                <HeartHandshake className="w-4 h-4" />
                <span>خدمة ومحبة كنسية</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-white mb-4">
                انضم لأسرة كورال ثمر شفاه
              </h2>

              <p className="text-stone-200 text-sm sm:text-base leading-relaxed mb-6">
                نرحب دائماً بالأصوات المكرسة والراغبة في تقديم ذبيحة تسبيح نقية لمجد الله بكنيسة الشهيد مارجرجس بمطرانية سوهاج.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gold text-burgundy-950 font-bold text-sm sm:text-base shadow-lg hover:bg-gold-300 transition-all"
                >
                  <UserPlus className="w-5 h-5" />
                  <span>تقديم طلب انضمام جديد</span>
                </Link>

                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-stone-900 hover:bg-gold text-white hover:text-burgundy-950 font-bold text-sm sm:text-base border border-gold/40 hover:border-gold transition-all"
                >
                  <span>تسجيل دخول الأعضاء</span>
                </Link>
              </div>
            </div>

            {/* Information Cards */}
            <div className="space-y-4">
              <motion.div
                whileHover={{ x: -4 }}
                className="bg-stone-900/75 border border-white/15 rounded-2xl p-5 flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-gold text-burgundy-950 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">{contact.churchAr}</h3>
                  <p className="text-xs sm:text-sm text-stone-300 mt-0.5">{contact.addressAr}</p>
                </div>
              </motion.div>

              <motion.div
                whileHover={{ x: -4 }}
                className="bg-stone-900/75 border border-white/15 rounded-2xl p-5 flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-gold text-burgundy-950 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">مواعيد البروفات الدورية</h3>
                  <p className="text-xs sm:text-sm text-stone-300 mt-0.5 font-sans">
                    {contact.rehearsalTimesAr}
                  </p>
                </div>
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handleCopy("email", contact.email)}
                  className="bg-stone-900/80 hover:bg-burgundy border border-white/15 hover:border-gold rounded-xl p-4 flex items-center justify-between gap-2 transition-all cursor-pointer text-start"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {copiedField === "email" ? (
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Mail className="w-4 h-4 text-gold shrink-0" />
                    )}
                    <span className="text-xs text-stone-200 font-mono truncate">
                      {copiedField === "email" ? "تم نسخ البريد!" : contact.email}
                    </span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy("phone", contact.phone)}
                  className="bg-stone-900/80 hover:bg-burgundy border border-white/15 hover:border-gold rounded-xl p-4 flex items-center justify-between gap-2 transition-all cursor-pointer text-start"
                >
                  <span className="flex items-center gap-2">
                    {copiedField === "phone" ? (
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Phone className="w-4 h-4 text-gold shrink-0" />
                    )}
                    <span className="text-xs text-stone-200 font-mono">
                      {copiedField === "phone" ? "تم نسخ الرقم!" : contact.phone}
                    </span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
