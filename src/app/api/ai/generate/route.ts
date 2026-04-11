import { NextRequest, NextResponse } from "next/server";
import { generateBilingualQuestion } from "@/lib/ai/generate";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { topic } = body;

  if (!topic || typeof topic !== "string") {
    return NextResponse.json({ error: "topic is required (string)" }, { status: 400 });
  }

  try {
    const result = await generateBilingualQuestion(topic);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
