import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { userLanguagePreference } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const [pref] = await db
    .select()
    .from(userLanguagePreference)
    .where(eq(userLanguagePreference.userId, id));

  return NextResponse.json({ languageCode: pref?.languageCode ?? "en" });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { languageCode } = await request.json();

  if (!languageCode || !["en", "id"].includes(languageCode)) {
    return NextResponse.json({ error: "Invalid language code" }, { status: 400 });
  }

  await db
    .insert(userLanguagePreference)
    .values({ userId: id, languageCode })
    .onConflictDoUpdate({
      target: userLanguagePreference.userId,
      set: { languageCode },
    });

  return NextResponse.json({ languageCode });
}
