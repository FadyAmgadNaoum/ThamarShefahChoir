export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import path from "path";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getCurrentUser, setSessionCookie } from "@/lib/auth/cookies";
import { createSessionToken, SessionPayload } from "@/lib/auth/crypto";
import { saveFile } from "@/lib/storage/service";

const ALLOWED_AVATAR_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const MAX_AVATAR_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * POST /api/account/profile/photo
 * Uploads and sets the authenticated user's private profile picture
 */
export async function POST(request: Request) {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "يرجى تسجيل الدخول أولاً" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "يرجى اختيار صورة للرفع" }, { status: 400 });
    }

    const originalName = file.name || "avatar.jpg";
    const ext = path.extname(originalName).toLowerCase();

    if (!ALLOWED_AVATAR_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { error: "صيغة الصورة غير مدعومة، يرجى رفع صورة بصيغة PNG أو JPG أو WEBP" },
        { status: 400 }
      );
    }

    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      return NextResponse.json(
        { error: "حجم الصورة يتجاوز الحد المسموح به (5 ميجابايت)" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const saved = await saveFile({
      buffer,
      originalName,
      category: "sheet",
    });

    const profilePhotoUrl = `/api/storage/file/${saved.fileKey}`;
    const updatedAt = new Date().toISOString();

    const db = await getDb();
    await db
      .update(schema.users)
      .set({ profilePhotoUrl, updatedAt })
      .where(eq(schema.users.id, sessionUser.userId));

    await db.insert(schema.auditLogs).values({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      actorId: sessionUser.userId,
      action: "PROFILE_PHOTO_UPDATED",
      entity: "users",
      entityId: sessionUser.userId,
      oldValue: sessionUser.profilePhotoUrl || null,
      newValue: profilePhotoUrl,
      reason: "رفع صورة شخصية جديدة للحساب",
    });

    const updatedPayload: SessionPayload = {
      ...sessionUser,
      profilePhotoUrl,
    };
    const token = await createSessionToken(updatedPayload);
    await setSessionCookie(token);

    return NextResponse.json({
      success: true,
      profilePhotoUrl,
      message: "تم تحديث الصورة الشخصية بنجاح",
    });
  } catch (err) {
    console.error("Upload profile photo error:", err);
    return NextResponse.json({ error: "فشل رفع الصورة الشخصية" }, { status: 500 });
  }
}

/**
 * DELETE /api/account/profile/photo
 * Removes the authenticated user's profile picture
 */
export async function DELETE() {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "يرجى تسجيل الدخول أولاً" }, { status: 401 });
    }

    const db = await getDb();
    await db
      .update(schema.users)
      .set({ profilePhotoUrl: null, updatedAt: new Date().toISOString() })
      .where(eq(schema.users.id, sessionUser.userId));

    const updatedPayload: SessionPayload = {
      ...sessionUser,
      profilePhotoUrl: undefined,
    };
    const token = await createSessionToken(updatedPayload);
    await setSessionCookie(token);

    return NextResponse.json({
      success: true,
      message: "تم حذف الصورة الشخصية",
    });
  } catch (err) {
    console.error("Delete profile photo error:", err);
    return NextResponse.json({ error: "فشل حذف الصورة الشخصية" }, { status: 500 });
  }
}
