import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/client";
import { attempts } from "@/db/schema";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { userId, questionId, userAnswer, isCorrect } = body;

  if (!userId || !questionId || userAnswer === undefined || isCorrect === undefined) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const [attempt] = await db
    .insert(attempts)
    .values({ userId, questionId, userAnswer, isCorrect })
    .returning();

  return NextResponse.json(attempt, { status: 201 });
}
