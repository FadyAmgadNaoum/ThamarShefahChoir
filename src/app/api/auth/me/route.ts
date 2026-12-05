export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getCurrentUser, setSessionCookie, clearSessionCookie } from "@/lib/auth/cookies";
import { createSessionToken, SessionPayload } from "@/lib/auth/crypto";
import { getDb, schema } from "@/db";
import { eq } from "drizzle-orm";

export async function GET() {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }

  try {
    const db = await getDb();
    const usersList = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, sessionUser.userId))
      .limit(1);

    if (usersList.length === 0 || usersList[0].status === "REJECTED") {
      await clearSessionCookie();
      return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
    }

    const dbUser = usersList[0];
    const userRoleRows = await db
      .select()
      .from(schema.userRoles)
      .where(eq(schema.userRoles.userId, dbUser.id));

    const allRoles = await db.select().from(schema.roles);
    const roleIdMap = new Map(allRoles.map((r) => [r.id, r.name]));

    const liveRoles = (
      userRoleRows.length > 0
        ? userRoleRows.map((ur) => roleIdMap.get(ur.roleId) || "MEMBER")
        : ["MEMBER"]
    ) as SessionPayload["roles"];

    const livePayload: SessionPayload = {
      userId: dbUser.id,
      email: dbUser.email,
      fullName: dbUser.fullName,
      status: dbUser.status as SessionPayload["status"],
      roles: liveRoles,
      voicePart: dbUser.voicePart || undefined,
      tier: dbUser.tier || undefined,
      profilePhotoUrl: dbUser.profilePhotoUrl || undefined,
      exp: sessionUser.exp,
    };

    // Refresh cookie if status, roles, or profile fields changed in DB
    const rolesChanged =
      liveRoles.length !== sessionUser.roles.length ||
      liveRoles.some((r) => !sessionUser.roles.includes(r));

    if (
      dbUser.status !== sessionUser.status ||
      dbUser.fullName !== sessionUser.fullName ||
      (dbUser.profilePhotoUrl || undefined) !== sessionUser.profilePhotoUrl ||
      rolesChanged
    ) {
      const refreshedToken = await createSessionToken(livePayload);
      await setSessionCookie(refreshedToken);
    }

    return NextResponse.json({ authenticated: true, user: livePayload });
  } catch (err) {
    console.error("Auth me sync error:", err);
    return NextResponse.json({ authenticated: true, user: sessionUser });
  }
}
