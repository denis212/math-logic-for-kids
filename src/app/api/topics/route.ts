import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { topics, topicTranslations } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getLang } from "@/lib/api/lang";

export async function GET(request: NextRequest) {
  const lang = getLang(request.nextUrl.searchParams);

  const result = await db
    .select({
      id: topics.id,
      slug: topics.slug,
      gradeLevel: topics.gradeLevel,
      orderIndex: topics.orderIndex,
      title: topicTranslations.title,
      description: topicTranslations.description,
    })
    .from(topics)
    .leftJoin(
      topicTranslations,
      and(
        eq(topicTranslations.topicId, topics.id),
        eq(topicTranslations.languageCode, lang)
      )
    )
    .where(eq(topics.isActive, true))
    .orderBy(topics.orderIndex);

  return NextResponse.json(result, {
    headers: { "Cache-Control": `public, s-maxage=60, stale-while-revalidate=300` },
  });
}
