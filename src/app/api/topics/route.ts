import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { topics, topicTranslations } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getLang } from "@/lib/api/lang";
import { randomUUID } from "crypto";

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

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { slug, gradeLevel, orderIndex, titleEn, titleId, descriptionEn, descriptionId } = body;

  if (!slug || !titleEn || !titleId) {
    return NextResponse.json(
      { error: "slug, titleEn, and titleId are required" },
      { status: 400 }
    );
  }

  const topicId = randomUUID();

  try {
    await db.insert(topics).values({
      id: topicId,
      slug,
      gradeLevel: gradeLevel || 2,
      orderIndex: orderIndex || 0,
      isActive: true,
    });

    await db.insert(topicTranslations).values([
      {
        id: randomUUID(),
        topicId,
        languageCode: "en",
        title: titleEn,
        description: descriptionEn || null,
      },
      {
        id: randomUUID(),
        topicId,
        languageCode: "id",
        title: titleId,
        description: descriptionId || null,
      },
    ]);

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
      .leftJoin(topicTranslations, eq(topicTranslations.topicId, topics.id))
      .where(eq(topics.id, topicId));

    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
