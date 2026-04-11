import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { steps, stepTranslations } from "@/db/schema";
import { eq, and, asc } from "drizzle-orm";
import { getLang } from "@/lib/api/lang";

export async function GET(request: NextRequest) {
  const lang = getLang(request.nextUrl.searchParams);
  const questionId = request.nextUrl.searchParams.get("questionId");

  if (!questionId) {
    return NextResponse.json({ error: "questionId is required" }, { status: 400 });
  }

  const result = await db
    .select({
      id: steps.id,
      orderIndex: steps.orderIndex,
      explanationText: stepTranslations.explanationText,
      narrationText: stepTranslations.narrationText,
      narrationAudioUrl: stepTranslations.narrationAudioUrl,
    })
    .from(steps)
    .leftJoin(
      stepTranslations,
      and(
        eq(stepTranslations.stepId, steps.id),
        eq(stepTranslations.languageCode, lang)
      )
    )
    .where(eq(steps.questionId, questionId))
    .orderBy(asc(steps.orderIndex));

  return NextResponse.json(result, {
    headers: { "Cache-Control": `public, s-maxage=60, stale-while-revalidate=300` },
  });
}
