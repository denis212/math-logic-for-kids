import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { questions, questionTranslations } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getLang } from "@/lib/api/lang";

export async function GET(request: NextRequest) {
  const lang = getLang(request.nextUrl.searchParams);
  const topicId = request.nextUrl.searchParams.get("topicId");

  if (!topicId) {
    return NextResponse.json({ error: "topicId is required" }, { status: 400 });
  }

  const result = await db
    .select({
      id: questions.id,
      topicId: questions.topicId,
      difficulty: questions.difficulty,
      templateName: questions.templateName,
      questionText: questionTranslations.questionText,
      answer: questionTranslations.answer,
    })
    .from(questions)
    .leftJoin(
      questionTranslations,
      and(
        eq(questionTranslations.questionId, questions.id),
        eq(questionTranslations.languageCode, lang)
      )
    )
    .where(eq(questions.topicId, topicId));

  return NextResponse.json(result, {
    headers: { "Cache-Control": `public, s-maxage=60, stale-while-revalidate=300` },
  });
}
