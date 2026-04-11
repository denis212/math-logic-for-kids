import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { text, language } = body;

  if (!text || typeof text !== "string") {
    return NextResponse.json({ error: "text is required (string)" }, { status: 400 });
  }

  if (!language || !["en", "id"].includes(language)) {
    return NextResponse.json({ error: "language must be 'en' or 'id'" }, { status: 400 });
  }

  // In production, this would generate actual audio files
  // For now, return a placeholder response
  return NextResponse.json({
    audioUrl: `/api/tts/audio/${language}`,
    language,
    // Include voice info for debugging
    voiceInfo: {
      browserSupport: typeof window !== "undefined" && "speechSynthesis" in window,
    },
  });
}

// Route to serve audio files (placeholder)
export async function GET() {
  return NextResponse.json({
    message: "TTS audio generation endpoint. Use POST to generate audio.",
  });
}
