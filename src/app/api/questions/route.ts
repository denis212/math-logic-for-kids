import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { questions, questionTranslations } from "@/db/schema";
import { steps, stepTranslations } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getLang } from "@/lib/api/lang";

// GET - List questions by topicId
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

// POST - Create new question
export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    topicId,
    difficulty,
    templateName,
    questionText,
    answer,
    steps: questionSteps = [],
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
      if (questionSteps.length > 0) {
        for (const step of questionSteps) {
          const [newStep] = await tx
            .insert(steps)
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
