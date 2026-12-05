export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, and, ne } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getCurrentUser, setSessionCookie } from "@/lib/auth/cookies";
import {
  createSessionToken,
  hashPassword,
  verifyPassword,
  SessionPayload,
} from "@/lib/auth/crypto";

const updateProfileSchema = z.object({
  fullName: z.string().min(3, "الاسم الكامل يجب ألا يقل عن 3 أحرف").max(100),
  phone: z.string().min(10, "رقم الموبايل يجب أن يتكون من 10 أو 11 رقماً").max(20),
  voicePart: z.enum(["SOPRANO", "ALTO", "TENOR", "BASS"]).nullable().optional(),
  tier: z.enum(["STUDENT", "WORKING", "OTHER"]).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
});

/**
 * GET /api/account/profile
 * Returns the authenticated user's private personal profile & activity summary
 */
export async function GET() {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "يرجى تسجيل الدخول أولاً" }, { status: 401 });
    }

    const db = await getDb();
    const usersList = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, sessionUser.userId))
      .limit(1);

    if (usersList.length === 0) {
      return NextResponse.json({ error: "الحساب غير موجود" }, { status: 404 });
    }

    const user = usersList[0];

    // Fetch live roles
    const userRoleRows = await db
      .select()
      .from(schema.userRoles)
      .where(eq(schema.userRoles.userId, user.id));
    const allRoles = await db.select().from(schema.roles);
    const roleIdMap = new Map(allRoles.map((r) => [r.id, r.name]));
    const roles =
      userRoleRows.length > 0
        ? userRoleRows.map((ur) => roleIdMap.get(ur.roleId) || "MEMBER")
        : ["MEMBER"];

    // Quick personal summary stats
    const [attendanceRows, excuseRows, pointRows] = await Promise.all([
      db
        .select()
        .from(schema.attendance)
        .where(eq(schema.attendance.userId, user.id)),
      db
        .select()
        .from(schema.excuseRequests)
        .where(eq(schema.excuseRequests.userId, user.id)),
      db
        .select()
        .from(schema.pointTransactions)
        .where(eq(schema.pointTransactions.userId, user.id)),
    ]);

    const totalPoints = pointRows.reduce((sum, row) => sum + (row.pointsDelta || 0), 0);

    return NextResponse.json({
      profile: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        status: user.status,
        voicePart: user.voicePart,
        tier: user.tier,
        profilePhotoUrl: user.profilePhotoUrl,
        roles,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      stats: {
        attendanceCount: attendanceRows.length,
        excusesCount: excuseRows.length,
        totalPoints,
      },
    });
  } catch (err) {
    console.error("Get private profile error:", err);
    return NextResponse.json({ error: "فشل تحميل بيانات الملف الشخصي" }, { status: 500 });
  }
}

/**
 * PATCH /api/account/profile
 * Updates the authenticated user's private data (name, phone, voicePart, tier, optional password)
 */
export async function PATCH(request: Request) {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "يرجى تسجيل الدخول أولاً" }, { status: 401 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const parsed = updateProfileSchema.safeParse(body);

    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message || "البيانات المدخلة غير صالحة";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const { fullName, phone, voicePart, tier, currentPassword, newPassword } = parsed.data;
    const cleanFullName = fullName.trim();
    const cleanPhone = phone.trim();

    const db = await getDb();
    const usersList = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, sessionUser.userId))
      .limit(1);

    if (usersList.length === 0) {
      return NextResponse.json({ error: "الحساب غير موجود" }, { status: 404 });
    }

    const currentRecord = usersList[0];

    // Ensure phone is unique if changed
    if (cleanPhone !== currentRecord.phone) {
      const duplicate = await db
        .select()
        .from(schema.users)
        .where(and(eq(schema.users.phone, cleanPhone), ne(schema.users.id, currentRecord.id)))
        .limit(1);

      if (duplicate.length > 0) {
        return NextResponse.json(
          { error: "رقم الموبايل مسجل بالفعل لحساب آخر" },
          { status: 409 }
        );
      }
    }

    // Handle optional password update
    let nextPasswordHash = currentRecord.passwordHash;
    if (newPassword && newPassword.trim().length > 0) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: "يرجى إدخال كلمة المرور الحالية لتغيير كلمة المرور" },
          { status: 400 }
        );
      }
      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: "كلمة المرور الجديدة يجب ألا تقل عن 6 أحرف" },
          { status: 400 }
        );
      }
      const isValidCurrent = await verifyPassword(currentPassword, currentRecord.passwordHash);
      if (!isValidCurrent) {
        return NextResponse.json(
          { error: "كلمة المرور الحالية غير صحيحة" },
          { status: 400 }
        );
      }
      nextPasswordHash = await hashPassword(newPassword);
    }

    const updatedAt = new Date().toISOString();

    await db
      .update(schema.users)
      .set({
        fullName: cleanFullName,
        phone: cleanPhone,
        voicePart: voicePart !== undefined ? voicePart : currentRecord.voicePart,
        tier: tier !== undefined ? tier : currentRecord.tier,
        passwordHash: nextPasswordHash,
        updatedAt,
      })
      .where(eq(schema.users.id, currentRecord.id));

    await db.insert(schema.auditLogs).values({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      actorId: currentRecord.id,
      action: "SELF_PROFILE_UPDATED",
      entity: "users",
      entityId: currentRecord.id,
      oldValue: JSON.stringify({
        fullName: currentRecord.fullName,
        phone: currentRecord.phone,
        voicePart: currentRecord.voicePart,
        tier: currentRecord.tier,
      }),
      newValue: JSON.stringify({
        fullName: cleanFullName,
        phone: cleanPhone,
        voicePart: voicePart !== undefined ? voicePart : currentRecord.voicePart,
        tier: tier !== undefined ? tier : currentRecord.tier,
      }),
      reason: "تحديث البيانات الشخصية من صفحة الملف الخاص",
    });

    // Refresh session cookie with updated name/voicePart/tier
    const updatedPayload: SessionPayload = {
      ...sessionUser,
      fullName: cleanFullName,
      voicePart: (voicePart !== undefined ? voicePart : currentRecord.voicePart) || undefined,
      tier: (tier !== undefined ? tier : currentRecord.tier) || undefined,
    };
    const token = await createSessionToken(updatedPayload);
    await setSessionCookie(token);

    return NextResponse.json({
      success: true,
      message: "تم حفظ بياناتك الشخصية بنجاح",
      profile: {
        id: currentRecord.id,
        fullName: cleanFullName,
        email: currentRecord.email,
        phone: cleanPhone,
        status: currentRecord.status,
        voicePart: voicePart !== undefined ? voicePart : currentRecord.voicePart,
        tier: tier !== undefined ? tier : currentRecord.tier,
        profilePhotoUrl: currentRecord.profilePhotoUrl,
        updatedAt,
      },
    });
  } catch (err) {
    console.error("Update private profile error:", err);
    return NextResponse.json({ error: "فشل تحديث البيانات الشخصية" }, { status: 500 });
  }
}
