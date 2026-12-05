"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  User,
  Camera,
  Trash2,
  Save,
  Shield,
  Award,
  Calendar,
  FileText,
  Mail,
  Phone,
  Music2,
  Lock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
} from "lucide-react";
import ProfilePhotoCropModal from "@/components/profile/ProfilePhotoCropModal";

interface PrivateProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  voicePart: "SOPRANO" | "ALTO" | "TENOR" | "BASS" | null;
  tier: "STUDENT" | "WORKING" | "OTHER" | null;
  profilePhotoUrl: string | null;
  roles: string[];
  createdAt: string;
  updatedAt: string;
}

interface ProfileStats {
  attendanceCount: number;
  excusesCount: number;
  totalPoints: number;
}

const ROLE_LABELS: Record<string, { label: string; badgeClass: string }> = {
  SUPER_ADMIN: {
    label: "المشرف العام",
    badgeClass: "bg-rose-100 text-rose-900 border-rose-200",
  },
  ADMIN: {
    label: "خادم إداري",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-200",
  },
  SUBSCRIPTION_MANAGER: {
    label: "أمين الصندوق",
    badgeClass: "bg-purple-100 text-purple-900 border-purple-200",
  },
  MEMBER: {
    label: "عضو / مرنم",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
};

const VOICE_OPTIONS = [
  { value: "SOPRANO", label: "سوبرانو (Soprano)" },
  { value: "ALTO", label: "ألتو (Alto)" },
  { value: "TENOR", label: "تينور (Tenor)" },
  { value: "BASS", label: "باص (Bass)" },
];

const TIER_OPTIONS = [
  { value: "STUDENT", label: "طالب" },
  { value: "WORKING", label: "خريج / موظف" },
  { value: "OTHER", label: "أخرى" },
];

export default function PrivateProfilePage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [cropTarget, setCropTarget] = useState<{ src: string; fileName: string } | null>(null);

  const [profile, setProfile] = useState<PrivateProfile | null>(null);
  const [stats, setStats] = useState<ProfileStats>({
    attendanceCount: 0,
    excusesCount: 0,
    totalPoints: 0,
  });

  // Editable form fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [voicePart, setVoicePart] = useState<string>("SOPRANO");
  const [tier, setTier] = useState<string>("WORKING");

  // Optional password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadProfile = async () => {
    try {
      const res = await fetch("/api/account/profile");
      if (!res.ok) {
        setFeedback({ type: "error", text: "تعذر تحميل بيانات الملف الشخصي" });
        setLoading(false);
        return;
      }
      const data = (await res.json()) as {
        profile: PrivateProfile;
        stats: ProfileStats;
      };
      setProfile(data.profile);
      setStats(data.stats);
      setFullName(data.profile.fullName || "");
      setPhone(data.profile.phone || "");
      setVoicePart(data.profile.voicePart || "SOPRANO");
      setTier(data.profile.tier || "WORKING");
    } catch {
      setFeedback({ type: "error", text: "فشل الاتصال بالخادم" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setCropTarget({ src: objectUrl, fileName: file.name || "avatar.png" });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCloseCropModal = () => {
    if (cropTarget) {
      URL.revokeObjectURL(cropTarget.src);
      setCropTarget(null);
    }
  };

  const handleConfirmCroppedPhoto = async (croppedBlob: Blob, croppedFileName: string) => {
    setFeedback(null);
    setUploadingPhoto(true);

    try {
      const formData = new FormData();
      formData.append("file", croppedBlob, croppedFileName);

      const res = await fetch("/api/account/profile/photo", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        success?: boolean;
        profilePhotoUrl?: string;
        message?: string;
        error?: string;
      };

      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "فشل رفع الصورة الشخصية" });
      } else {
        setProfile((prev) =>
          prev ? { ...prev, profilePhotoUrl: data.profilePhotoUrl || null } : prev
        );
        setFeedback({ type: "success", text: data.message || "تم تحديث الصورة الشخصية" });
        window.dispatchEvent(new Event("choir:profile-updated"));
      }
    } catch {
      setFeedback({ type: "error", text: "حدث خطأ أثناء رفع الصورة" });
    } finally {
      setUploadingPhoto(false);
      handleCloseCropModal();
    }
  };

  const handleRemovePhoto = async () => {
    setFeedback(null);
    setUploadingPhoto(true);
    try {
      const res = await fetch("/api/account/profile/photo", { method: "DELETE" });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "فشل حذف الصورة" });
      } else {
        setProfile((prev) => (prev ? { ...prev, profilePhotoUrl: null } : prev));
        setFeedback({ type: "success", text: data.message || "تم حذف الصورة الشخصية" });
        window.dispatchEvent(new Event("choir:profile-updated"));
      }
    } catch {
      setFeedback({ type: "error", text: "فشل الاتصال بالخادم" });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);

    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          voicePart,
          tier,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });

      const data = (await res.json()) as {
        success?: boolean;
        message?: string;
        error?: string;
        profile?: PrivateProfile;
      };

      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "تعذر حفظ البيانات" });
      } else {
        if (data.profile) {
          setProfile((prev) => (prev ? { ...prev, ...data.profile } : prev));
        }
        setCurrentPassword("");
        setNewPassword("");
        setFeedback({ type: "success", text: data.message || "تم حفظ التغييرات بنجاح" });
        window.dispatchEvent(new Event("choir:profile-updated"));
      }
    } catch {
      setFeedback({ type: "error", text: "حدث خطأ أثناء حفظ البيانات" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-canvas pt-28 pb-16 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-burgundy">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
          <p className="text-sm font-bold">جاري تحميل ملفك الشخصي...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-surface-canvas pt-28 pb-16 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-surface-border text-center shadow-card">
          <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-3" />
          <h1 className="text-lg font-extrabold text-burgundy mb-2">تعذر الوصول للملف الشخصي</h1>
          <p className="text-xs text-charcoal-muted">يرجى تسجيل الدخول مرة أخرى.</p>
        </div>
      </div>
    );
  }

  const formattedJoinDate = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("ar-EG", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "—";

  return (
    <div className="min-h-screen bg-surface-canvas pt-28 pb-16 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Page Header & Avatar Card */}
        <div className="bg-white rounded-3xl border border-gold-200/80 shadow-card p-6 sm:p-8 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Avatar + Upload Controls */}
            <div className="relative shrink-0">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-burgundy text-white flex items-center justify-center text-4xl font-extrabold border-4 border-gold shadow-lg overflow-hidden">
                {profile.profilePhotoUrl ? (
                  <img
                    src={profile.profilePhotoUrl}
                    alt={profile.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  profile.fullName.trim().charAt(0)
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoSelect}
                className="hidden"
              />

              <button
                type="button"
                disabled={uploadingPhoto}
                onClick={() => fileInputRef.current?.click()}
                title="تغيير الصورة الشخصية"
                className="absolute bottom-0 end-0 w-10 h-10 rounded-full bg-gold text-burgundy-950 border-2 border-white shadow-md flex items-center justify-center hover:bg-gold-300 transition-colors cursor-pointer disabled:opacity-60"
              >
                {uploadingPhoto ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Identity & Roles */}
            <div className="flex-1 text-center sm:text-start space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-50 border border-gold-200 text-burgundy text-[11px] font-bold">
                <Lock className="w-3 h-3 text-gold-700" />
                <span>ملف شخصي خاص بالحساب</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-burgundy">
                {profile.fullName}
              </h1>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full border ${
                    profile.status === "APPROVED"
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-amber-50 text-amber-800 border-amber-200"
                  }`}
                >
                  {profile.status === "APPROVED" ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                  )}
                  <span>{profile.status === "APPROVED" ? "حساب معتمد" : "قيد المراجعة"}</span>
                </span>

                {profile.roles.map((r) => {
                  const meta = ROLE_LABELS[r] || {
                    label: r,
                    badgeClass: "bg-stone-100 text-stone-800 border-stone-200",
                  };
                  return (
                    <span
                      key={r}
                      className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full border ${meta.badgeClass}`}
                    >
                      <Shield className="w-3 h-3" />
                      <span>{meta.label}</span>
                    </span>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1">
                <button
                  type="button"
                  disabled={uploadingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-bold text-burgundy hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{profile.profilePhotoUrl ? "تغيير الصورة" : "رفع صورة شخصية"}</span>
                </button>

                {profile.profilePhotoUrl && (
                  <button
                    type="button"
                    disabled={uploadingPhoto}
                    onClick={handleRemovePhoto}
                    className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف الصورة</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`p-4 rounded-2xl border flex items-center gap-3 text-xs sm:text-sm font-bold ${
              feedback.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Quick Personal Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-surface-border hover:border-gold-300 hover:shadow-card transition-all shadow-2xs">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-charcoal-muted font-bold mb-1.5">
              <Award className="w-5 h-5 text-gold" />
              <span>رصيد النقاط</span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-burgundy font-mono">{stats.totalPoints}</p>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-surface-border hover:border-gold-300 hover:shadow-card transition-all shadow-2xs">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-charcoal-muted font-bold mb-1.5">
              <Calendar className="w-5 h-5 text-gold" />
              <span>سجلات الحضور</span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-burgundy font-mono">
              {stats.attendanceCount}
            </p>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-surface-border hover:border-gold-300 hover:shadow-card transition-all shadow-2xs">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-charcoal-muted font-bold mb-1.5">
              <FileText className="w-5 h-5 text-gold" />
              <span>الأعذار المقدمة</span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-burgundy font-mono">{stats.excusesCount}</p>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-surface-border hover:border-gold-300 hover:shadow-card transition-all shadow-2xs">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-charcoal-muted font-bold mb-1.5">
              <Clock className="w-5 h-5 text-gold" />
              <span>تاريخ الانضمام</span>
            </div>
            <p className="text-sm sm:text-base font-extrabold text-charcoal mt-2">
              {formattedJoinDate}
            </p>
          </div>
        </div>

        {/* Editable Private Information Form */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-3xl border border-surface-border shadow-card p-6 sm:p-8 space-y-6"
        >
          <div className="border-b border-surface-border pb-4">
            <h2 className="text-lg font-display font-extrabold text-burgundy flex items-center gap-2">
              <User className="w-5 h-5 text-gold" />
              <span>البيانات الشخصية والأكاديمية</span>
            </h2>
            <p className="text-xs text-charcoal-muted mt-1">
              هذه البيانات خاصة بحسابك ولا تظهر للزوار العامين.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                الاسم الكامل
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gold-700 absolute top-1/2 -translate-y-1/2 right-3.5 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pr-11 pl-4 py-2.5 rounded-xl border border-surface-border bg-surface-canvas/40 text-sm focus:bg-white focus:border-gold focus:ring-2 focus:ring-gold-200 outline-none"
                />
              </div>
            </div>

            {/* Email (Read-only) */}
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                البريد الإلكتروني (معرّف الحساب)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-charcoal-muted absolute top-1/2 -translate-y-1/2 right-3.5 pointer-events-none" />
                <input
                  type="email"
                  disabled
                  value={profile.email}
                  dir="ltr"
                  className="w-full pr-11 pl-4 py-2.5 rounded-xl border border-surface-border bg-stone-100 text-sm text-charcoal-muted cursor-not-allowed text-left"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                رقم الموبايل
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-gold-700 absolute top-1/2 -translate-y-1/2 right-3.5 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  dir="ltr"
                  className="w-full pr-11 pl-4 py-2.5 rounded-xl border border-surface-border bg-surface-canvas/40 text-sm focus:bg-white focus:border-gold focus:ring-2 focus:ring-gold-200 outline-none text-left"
                />
              </div>
            </div>

            {/* Voice Part */}
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                الطبقة الصوتية
              </label>
              <div className="relative">
                <Music2 className="w-4 h-4 text-gold-700 absolute top-1/2 -translate-y-1/2 right-3.5 pointer-events-none" />
                <select
                  value={voicePart}
                  onChange={(e) => setVoicePart(e.target.value)}
                  className="w-full pr-11 pl-4 py-2.5 rounded-xl border border-surface-border bg-surface-canvas/40 text-sm focus:bg-white focus:border-gold focus:ring-2 focus:ring-gold-200 outline-none"
                >
                  {VOICE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Tier */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-charcoal mb-1.5">
                الفئة (لتحديد قيمة الاشتراك)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {TIER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTier(opt.value)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      tier === opt.value
                        ? "bg-burgundy text-white border-burgundy shadow-xs"
                        : "bg-surface-canvas/50 text-charcoal border-surface-border hover:border-gold"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Password Change */}
          <div className="pt-4 border-t border-surface-border space-y-4">
            <h3 className="text-sm font-extrabold text-burgundy flex items-center gap-2">
              <Lock className="w-4 h-4 text-gold" />
              <span>تغيير كلمة المرور (اختياري)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1.5">
                  كلمة المرور الحالية
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="اتركه فارغاً إذا لا تريد التغيير"
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border bg-surface-canvas/40 text-sm focus:bg-white focus:border-gold focus:ring-2 focus:ring-gold-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1.5">
                  كلمة المرور الجديدة
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="6 أحرف على الأقل"
                  className="w-full px-4 py-2.5 rounded-xl border border-surface-border bg-surface-canvas/40 text-sm focus:bg-white focus:border-gold focus:ring-2 focus:ring-gold-200 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            {feedback && (
              <span
                className={`text-xs font-bold ${
                  feedback.type === "success" ? "text-emerald-700" : "text-red-700"
                }`}
              >
                {feedback.text}
              </span>
            )}
            <button
              type="submit"
              disabled={saving}
              className="ms-auto px-7 py-3 rounded-full bg-[#640810] hover:bg-[#4A070D] text-white font-bold text-sm shadow-burgundy transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري الحفظ...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>حفظ التعديلات</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {cropTarget && (
        <ProfilePhotoCropModal
          imageSrc={cropTarget.src}
          fileName={cropTarget.fileName}
          onCancel={handleCloseCropModal}
          onConfirm={handleConfirmCroppedPhoto}
        />
      )}
    </div>
  );
}
