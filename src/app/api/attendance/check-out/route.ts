export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/cookies";
import { getDb, schema } from "@/db";
import { calculateHaversineDistance } from "@/lib/attendance/haversine";
import { eq, and } from "drizzle-orm";

/**
 * POST /api/attendance/check-out
 * Allows a member to record their checkout time and leaving GPS location (supports offline sync)
 */
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "يرجى تسجيل الدخول أولاً" }, { status: 401 });
    }

    const body = (await request.json()) as {
      rehearsalId?: string;
      latitude?: number;
      longitude?: number;
      clientTimestamp?: string;
    };
    const { rehearsalId, latitude, longitude, clientTimestamp } = body;

    const db = await getDb();

    // Query open rehearsal if rehearsalId not specified
    let targetRehearsalId = rehearsalId;
    if (!targetRehearsalId) {
      const activeQuarters = await db
        .select()
        .from(schema.quarters)
        .where(eq(schema.quarters.status, "ACTIVE"))
        .limit(1);

      if (activeQuarters.length > 0) {
        const rehearsals = await db
          .select()
          .from(schema.rehearsals)
          .where(eq(schema.rehearsals.quarterId, activeQuarters[0].id));

        const activeRehearsal = rehearsals[0];
        if (activeRehearsal) {
          targetRehearsalId = activeRehearsal.id;
        }
      }
    }

    if (!targetRehearsalId) {
      return NextResponse.json({ error: "يرجى تحديد البروفة المراد تسجيل الانصراف منها" }, { status: 400 });
    }

    // Find attendance record
    const records = await db
      .select()
      .from(schema.attendance)
      .where(
        and(
          eq(schema.attendance.rehearsalId, targetRehearsalId),
          eq(schema.attendance.userId, user.userId)
        )
      )
      .limit(1);

    if (records.length === 0) {
      return NextResponse.json(
        { error: "لم يتم تسجيل حضورك لهذه البروفة حتى تتمكن من تسجيل الانصراف" },
        { status: 400 }
      );
    }

    const currentRecord = records[0];
    if (currentRecord.checkOutTime) {
      return NextResponse.json(
        {
          error: `تم تسجيل انصرافك مسبقاً في (${new Date(currentRecord.checkOutTime).toLocaleTimeString("ar-EG")})`,
          attendance: currentRecord,
        },
        { status: 409 }
      );
    }

    // Validate optional offline leaving timestamp
    let checkOutDate = new Date();
    let isOfflineSync = false;
    if (clientTimestamp) {
      const parsed = new Date(clientTimestamp);
      if (!isNaN(parsed.getTime()) && parsed.getTime() <= Date.now() + 5 * 60 * 1000) {
        checkOutDate = parsed;
        isOfflineSync = true;
      }
    }
    const checkOutIso = checkOutDate.toISOString();

    // Compute leaving GPS distance if coordinates were provided
    let checkOutDistanceMeters: number | null = null;
    if (
      typeof latitude === "number" &&
      typeof longitude === "number" &&
      !isNaN(latitude) &&
      !isNaN(longitude)
    ) {
      const rehRows = await db
        .select()
        .from(schema.rehearsals)
        .where(eq(schema.rehearsals.id, targetRehearsalId))
        .limit(1);

      if (rehRows.length > 0) {
        checkOutDistanceMeters = calculateHaversineDistance(
          latitude,
          longitude,
          rehRows[0].latitude,
          rehRows[0].longitude
        );
      }
    }

    const leavingNote = [
      "انصراف مسجل",
      checkOutDistanceMeters !== null ? `المسافة عند الانصراف: ${checkOutDistanceMeters}م` : null,
      isOfflineSync ? "تمت المزامنة بعد عودة الإنترنت" : null,
    ]
      .filter(Boolean)
      .join(" — ");

    const updatedNotes = currentRecord.notes
      ? `${currentRecord.notes} | ${leavingNote}`
      : leavingNote;

    await db
      .update(schema.attendance)
      .set({
        checkOutTime: checkOutIso,
        notes: updatedNotes,
      })
      .where(eq(schema.attendance.id, currentRecord.id));

    // Audit log
    await db.insert(schema.auditLogs).values({
      id: `aud_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      actorId: user.userId,
      action: "ATTENDANCE_CHECK_OUT",
      entity: "attendance",
      entityId: currentRecord.id,
      oldValue: null,
      newValue: JSON.stringify({
        checkOutTime: checkOutIso,
        checkOutDistanceMeters,
        isOfflineSync,
      }),
      reason: `تسجيل انصراف العضو ${user.fullName}${checkOutDistanceMeters !== null ? ` (المسافة: ${checkOutDistanceMeters}م)` : ""}`,
    });

    return NextResponse.json({
      success: true,
      message: "تم تسجيل انصرافك وتتبع الموقع والوقت بنجاح. بركة صلواتكم!",
      checkOutTime: checkOutIso,
      checkOutDistanceMeters,
    });
  } catch (err: unknown) {
    console.error("Attendance check-out error:", err);
    return NextResponse.json({ error: "فشل تسجيل الانصراف" }, { status: 500 });
  }
}
