"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  AlertCircle,
  Loader2,
  Sparkles,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performLogin = async (loginIdentifier: string, loginPassword: string) => {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: loginIdentifier, password: loginPassword }),
      });

      const data = (await res.json()) as { error?: string; redirectUrl?: string };

      if (!res.ok) {
        setError(data.error || "بيانات الدخول غير صحيحة");
        setLoading(false);
        return;
      }

      router.push(data.redirectUrl || "/");
    } catch {
      setError("فشل الاتصال بالخادم، يرجى المحاولة مرة أخرى");
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(identifier, password);
  };

  const demoAccounts = [
    {
      roleLabel: "عضو / مرنم (User)",
      badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
      email: "member@thamar-shefah.org",
      password: "Member123!",
      permissions: "حضور البروفات بالـ GPS، الترانيم والنوت، النقاط، الأعذار، الاشتراكات.",
    },
    {
      roleLabel: "خادم إداري (Admin)",
      badgeClass: "bg-amber-100 text-amber-900 border-amber-200",
      email: "admin.servant@thamar-shefah.org",
      password: "Admin123!",
      permissions: "إدارة البروفات والأعذار والأعضاء والاشتراكات والتقارير والترانيم (بدون سجل التدقيق الأمني أو منح رتبة أدمن).",
    },
    {
      roleLabel: "المشرف العام (Super Admin)",
      badgeClass: "bg-rose-100 text-rose-900 border-rose-200",
      email: "admin@thamar-shefah.org",
      password: "Admin123456!",
      permissions: "جميع الصلاحيات الكاملة + سجل التدقيق الأمني + منح وإلغاء رتب الإدارة.",
    },
  ];

  return (
    <div className="min-h-screen bg-surface-canvas flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center px-4">
        {/* Choir Logo */}
        <Link href="/" className="inline-block group mb-3">
          <div className="w-20 h-20 mx-auto rounded-full overflow-hidden border-2 border-gold shadow-md group-hover:scale-105 transition-transform bg-white relative">
            <Image
              src="/images/logo.jpg"
              alt="شعار كورال ثمر شفاه"
              fill
              className="object-contain p-1"
              priority
            />
          </div>
        </Link>

        <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-burgundy">
          تسجيل الدخول لبوابة الكورال
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-charcoal-muted font-medium">
          كورال ثمر شفاه • ذبيحة تسبيح منذ 2000
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl border border-surface-border shadow-card">
          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-800 text-xs sm:text-sm animate-in fade-in duration-200">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Identifier (Email or Phone) */}
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                البريد الإلكتروني أو رقم الموبايل
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-charcoal-muted">
                  <User className="w-4 h-4 text-gold-700" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="name@example.com أو 01012345678"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full pr-11 pl-4 py-3 rounded-xl border border-surface-border bg-surface-canvas/50 text-sm text-charcoal focus:bg-white focus:border-gold focus:ring-2 focus:ring-gold-200 transition-all outline-none text-left"
                  dir="ltr"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                كلمة المرور
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-charcoal-muted">
                  <Lock className="w-4 h-4 text-gold-700" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pr-11 pl-11 py-3 rounded-xl border border-surface-border bg-surface-canvas/50 text-sm text-charcoal focus:bg-white focus:border-gold focus:ring-2 focus:ring-gold-200 transition-all outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-charcoal-muted hover:text-burgundy cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 px-4 rounded-full font-bold text-sm text-white bg-burgundy hover:bg-burgundy-hover shadow-burgundy hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري تسجيل الدخول...</span>
                </>
              ) : (
                <>
                  <span>تسجيل الدخول</span>
                  <ArrowLeft className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Demo Accounts Quick-Switch Helper for Testing Permissions */}
          <div className="mt-6 pt-5 border-t border-surface-border/80 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-burgundy">
              <Sparkles className="w-4 h-4 text-gold-600" />
              <span>حسابات تجريبية سريعة لاستعراض الصلاحيات:</span>
            </div>

            <div className="space-y-2.5">
              {demoAccounts.map((acc) => (
                <div
                  key={acc.email}
                  className="p-3.5 rounded-2xl bg-gold-50/60 hover:bg-gold-50 border border-gold-200/80 hover:border-gold-300 hover:shadow-card transition-all text-right space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${acc.badgeClass}`}>
                      {acc.roleLabel}
                    </span>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setIdentifier(acc.email);
                        setPassword(acc.password);
                        performLogin(acc.email, acc.password);
                      }}
                      className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-burgundy text-white hover:bg-burgundy-hover hover:shadow-burgundy transition-all cursor-pointer disabled:opacity-50"
                    >
                      دخول مباشر
                    </button>
                  </div>
                  <p className="font-mono text-xs text-charcoal break-all" dir="ltr">
                    {acc.email} / {acc.password}
                  </p>
                  <p className="text-xs text-charcoal-muted leading-relaxed">
                    {acc.permissions}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* New Member Registration Link */}
          <div className="mt-6 text-center text-xs text-charcoal-muted">
            <span>لست عضواً مسجلاً بعد؟ </span>
            <Link
              href="/register"
              className="font-bold text-burgundy hover:text-burgundy-hover hover:underline"
            >
              طلب انضمام جديد
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
