import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { questions, questionTranslations, topics, topicTranslations } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getLang } from "@/lib/api/lang";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const lang = getLang(request.nextUrl.searchParams);

  try {
    // Get question with translation
    const [questionWithTranslation] = await db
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
      .where(eq(questions.id, id))
      .limit(1);

    if (!questionWithTranslation) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    // Get topic info separately
    const [topic] = await db
      .select({
        slug: topics.slug,
        title: topicTranslations.title,
      })
      .from(topics)
      .leftJoin(
        topicTranslations,
        and(
          eq(topicTranslations.topicId, topics.id),
          eq(topicTranslations.languageCode, lang)
        )
      )
      .where(eq(topics.id, questionWithTranslation.topicId))
      .limit(1);

    const result = {
      ...questionWithTranslation,
      topicTitle: topic?.title || null,
      topicSlug: topic?.slug || null,
    };

    return NextResponse.json(result, {
      headers: { "Cache-Control": `public, s-maxage=60, stale-while-revalidate=300` },
    });
  } catch (error) {
    console.error("Error fetching question:", error);
    return NextResponse.json(
      { error: "Failed to fetch question", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    topicId,
    difficulty,
    templateName,
    questionText,
    answer,
    steps = [],
  } = body;

  if (!topicId || !questionText || !answer) {
    return NextResponse.json(
      { error: "topicId, questionText, and answer are required" },
      { status: 400 }
    );
  }

  try {
    // Start a transaction for atomic insertions
    const result = await db.transaction(async (tx) => {
      // Insert question
      const [newQuestion] = await tx
        .insert(questions)
        .values({
          topicId,
          difficulty: difficulty || null,
          templateName: templateName || null,
        })
        .returning();

      // Insert English translation
      await tx.insert(questionTranslations).values({
        questionId: newQuestion.id,
        languageCode: "en",
        questionText: questionText.en,
        answer,
      });

      // Insert Indonesian translation if provided
      if (questionText.id) {
        await tx.insert(questionTranslations).values({
          questionId: newQuestion.id,
          languageCode: "id",
          questionText: questionText.id,
          answer,
        });
      }

      // Insert steps if provided
      if (steps.length > 0) {
        const { steps: stepsTable, stepTranslations } = await import(
          "@/db/schema"
        );

        for (const step of steps) {
          const [newStep] = await tx
            .insert(stepsTable)
            .values({
              questionId: newQuestion.id,
              orderIndex: step.orderIndex,
            })
            .returning();

          // Insert English step translation
          if (step.explanation?.en || step.narration?.en) {
            await tx.insert(stepTranslations).values({
              stepId: newStep.id,
              languageCode: "en",
              explanationText: step.explanation?.en || null,
              narrationText: step.narration?.en || null,
            });
          }

          // Insert Indonesian step translation if provided
          if (step.explanation?.id || step.narration?.id) {
            await tx.insert(stepTranslations).values({
              stepId: newStep.id,
              languageCode: "id",
              explanationText: step.explanation?.id || null,
              narrationText: step.narration?.id || null,
            });
          }
        }
      }

      return newQuestion;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error creating question:", error);
    return NextResponse.json(
      { error: "Failed to create question" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    await db.delete(questions).where(eq(questions.id, id));
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Error deleting question:", error);
    return NextResponse.json(
      { error: "Failed to delete question" },
      { status: 500 }
    );
  }
}
