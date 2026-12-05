"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Heart, Sparkles, Award, Music2 } from "lucide-react";
import { ChoirProfileData } from "@/data/choir-profile";

interface ChoirAboutProps {
  profile: ChoirProfileData;
}

export default function ChoirAbout({ profile }: ChoirAboutProps) {
  const { general } = profile;
  const [activePillar, setActivePillar] = useState<number | null>(null);

  const pillars = [
    {
      icon: Heart,
      titleAr: "التكريس وروح الصلاة",
      descAr: "التسبيح ليس مجرد أداء موسيقي، بل هو ذبيحة شكر وصلاة حية تُرفع من قلوب خاشعة ومكرسة لمجد الله.",
      detailAr: "يجتمع المرنمون للصلاة قبل كل بروفة ليكون الصوت نابعاً من قلب ممتلئ بالنعمة.",
    },
    {
      icon: Music2,
      titleAr: "التوزيع الهارموني البوليفوني",
      descAr: "نسج أصوات السوبرانو والألتو والتينور والباص في وحدة صوتية متناغمة تعبر عن جسد الكنيسة الواحد.",
      detailAr: "توزيع رباعي متكامل (SATB) يبرز جمال الألحان الكنسية وتناغم الطبقات الصوتية.",
    },
    {
      icon: Sparkles,
      titleAr: "الكنتاتات والأعمال الطقسية",
      descAr: "أعمال موسيقية درامية وروحية متكاملة تقدم رسالة الخلاص في أعياد الميلاد والقيامة ومناسبات الكنيسة.",
      detailAr: "أعمال مسرحية وموسيقية كبرى تشارك فيها كل أجيال الكورال على مدار السنة الطقسية.",
    },
    {
      icon: Award,
      titleAr: "الأصالة والتراث القبطي",
      descAr: "الجمع بين عمق وروحانية التراث القبطي العريق والأساليب الموسيقية الكورالية المعاصرة.",
      detailAr: "حفظ الألحان القبطية المسلمة وتقديمها بأسلوب أكاديمي يحافظ على روحها الهادئة.",
    },
  ];

  return (
    <section id="about" className="py-20 bg-surface-canvas relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-100 border border-gold-200 text-burgundy text-xs font-bold mb-4">
            <span>🕊️</span>
            <span>رسالة وروح الخدمة</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-burgundy mb-6">
            ذبيحة تسبيح تُرفع بقلب واحد وصوت واحد
          </h2>
          <p className="text-base sm:text-lg text-charcoal-muted leading-relaxed font-sans">
            {general.fullBioAr}
          </p>
        </motion.div>

        {/* 4 Interactive Animated Pillars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((pillar, idx) => {
            const IconComponent = pillar.icon;
            const isActive = activePillar === idx;
            return (
              <motion.button
                key={idx}
                type="button"
                onClick={() => setActivePillar(isActive ? null : idx)}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -6 }}
                className={`text-right rounded-2xl p-6 border transition-all group cursor-pointer flex flex-col justify-between ${
                  isActive
                    ? "bg-burgundy text-white border-burgundy shadow-xl"
                    : "bg-white border-gold-200 hover:border-burgundy hover:shadow-card-hover"
                }`}
              >
                <div>
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-all duration-300 ${
                      isActive
                        ? "bg-gold text-burgundy-950 scale-110"
                        : "bg-gold-100 text-burgundy group-hover:scale-110 group-hover:bg-burgundy group-hover:text-gold"
                    }`}
                  >
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <h3
                    className={`text-lg font-bold mb-2 ${
                      isActive ? "text-gold" : "text-burgundy"
                    }`}
                  >
                    {pillar.titleAr}
                  </h3>
                  <p
                    className={`text-sm leading-relaxed ${
                      isActive ? "text-stone-100" : "text-charcoal-muted"
                    }`}
                  >
                    {pillar.descAr}
                  </p>
                </div>

                <div
                  className={`mt-4 pt-3 border-t text-xs font-bold ${
                    isActive
                      ? "border-white/20 text-gold-200"
                      : "border-surface-border text-burgundy/80"
                  }`}
                >
                  {isActive ? pillar.detailAr : "اضغط لمعرفة المزيد ←"}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
