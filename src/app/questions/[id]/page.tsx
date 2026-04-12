"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { StudentHeader } from "@/components/student-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";

interface Question {
  id: string;
  topicId: string;
  difficulty: string | null;
  questionText: string | null;
  answer: string | null;
  topicTitle: string | null;
  topicSlug: string | null;
}

interface Step {
  id: string;
  orderIndex: number;
  explanationText: string | null;
  narrationText: string | null;
  narrationAudioUrl: string | null;
}

export default function QuestionPlayPage() {
  const { t, i18n } = useTranslation();
  const { id } = useParams();
  const router = useRouter();
  const [question, setQuestion] = useState<Question | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const [userAnswer, setUserAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showSteps, setShowSteps] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState<number | null>(null);

  // Ref for speech synthesis
  const speechRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    const fetchQuestion = async () => {
      if (!id) return;

      try {
        const lang = localStorage.getItem("math_kids_lang") || "en";
        const res = await fetch(`/api/questions/${id}?lang=${lang}`);
        if (!res.ok) {
          throw new Error(`Failed to fetch question: ${res.status}`);
        }
        const data = await res.json();
        setQuestion(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load question");
      } finally {
        setLoading(false);
      }
    };

    const fetchSteps = async () => {
      if (!id) return;

      try {
        const lang = localStorage.getItem("math_kids_lang") || "en";
        const res = await fetch(`/api/steps?questionId=${id}&lang=${lang}`);
        if (!res.ok) {
          throw new Error(`Failed to fetch steps: ${res.status}`);
        }
        const data = await res.json();
        setSteps(data);
      } catch (err) {
        console.error("Failed to load steps:", err);
      }
    };

    fetchQuestion();
    fetchSteps();
  }, [id, i18n.language]);

  // Cleanup speech synthesis when component unmounts
  useEffect(() => {
    return () => {
      if (speechRef.current) {
        speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question || !userAnswer.trim()) return;

    setSubmitted(true);

    // Check if answer is correct
    const correct = userAnswer.trim() === question.answer;
    setIsCorrect(correct);

    if (!correct) {
      setShowSteps(true);
      // Record attempt (no userId for now, use placeholder)
      try {
        await fetch("/api/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: "anonymous", // Placeholder until auth is added
            questionId: id,
            userAnswer: userAnswer.trim(),
            isCorrect: false,
          }),
        });
      } catch (err) {
        console.error("Failed to record attempt:", err);
      }
    } else {
      // Record correct attempt
      try {
        await fetch("/api/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: "anonymous",
            questionId: id,
            userAnswer: userAnswer.trim(),
            isCorrect: true,
          }),
        });
      } catch (err) {
        console.error("Failed to record attempt:", err);
      }
    }
  };

  const handleTryAgain = () => {
    setUserAnswer("");
    setSubmitted(false);
    setIsCorrect(null);
    setShowSteps(false);
    setCurrentStepIndex(null);
    if (speechRef.current) {
      speechSynthesis.cancel();
    }
  };

  const playNarration = (narrationText: string | null, stepIndex: number) => {
    if (!narrationText) return;

    // Cancel any current speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(narrationText);
    const lang = localStorage.getItem("math_kids_lang") || "en";

    // Set voice based on language
    const voices = speechSynthesis.getVoices();
    const voice = voices.find(
      (v) => v.lang.startsWith(lang) || v.lang.startsWith("en")
    );
    if (voice) utterance.voice = voice;
    else utterance.lang = lang === "id" ? "id-ID" : "en-US";

    utterance.rate = 0.9;
    utterance.pitch = 1;

    utterance.onend = () => setCurrentStepIndex(null);
    utterance.onerror = () => setCurrentStepIndex(null);

    speechRef.current = utterance;
    setCurrentStepIndex(stepIndex);
    speechSynthesis.speak(utterance);
  };

  const stopNarration = () => {
    speechSynthesis.cancel();
    setCurrentStepIndex(null);
  };

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-muted-foreground">{t("loading")}</p>
      </div>
    );
  }

  if (error || !question) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
        <p className="text-destructive">{error || "Question not found"}</p>
        <Link href={`/questions?topicId=${question?.topicId || ""}`}>
          <Button>Back to Questions</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-linear-to-b from-blue-50 to-purple-50">
      <StudentHeader />
      <div className="container mx-auto flex-1 p-6">
      <div className="mb-6">
        <Link href={`/questions?topicId=${question.topicId}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("back")}
          </Button>
        </Link>
      </div>

      <div className="mx-auto max-w-2xl space-y-6">
        {/* Question Card */}
        <Card>
          <CardHeader>
            {question.topicTitle && (
              <p className="text-sm text-muted-foreground">
                {question.topicTitle}
              </p>
            )}
            <CardTitle className="text-xl">
              {question.questionText || "No question text"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Input
                  type="text"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Enter your answer..."
                  disabled={submitted && isCorrect}
                  autoFocus={!submitted}
                />
              </div>

              {submitted && isCorrect && (
                <div className="rounded-lg bg-green-50 p-4 text-green-800">
                  <p className="font-semibold">{t("correct")}</p>
                </div>
              )}

              {submitted && isCorrect === false && (
                <div className="rounded-lg bg-red-50 p-4 text-red-800">
                  <p className="font-semibold">{t("incorrect")}</p>
                  <p className="text-sm">
                    Correct answer: {question.answer}
                  </p>
                </div>
              )}

              {!submitted || (submitted && isCorrect === false) ? (
                <Button
                  type="submit"
                  disabled={!userAnswer.trim()}
                  className="w-full"
                >
                  {submitted && isCorrect === false ? t("try_again") : t("submit")}
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button onClick={handleTryAgain} variant="outline">
                    {t("try_again")}
                  </Button>
                  <Button
                    onClick={() =>
                      router.push(`/questions?topicId=${question.topicId}`)
                    }
                  >
                    {t("next")}
                  </Button>
                </div>
              )}
            </form>
          </CardContent>
        </Card>

        {/* Steps Section - shown when answer is wrong */}
        {showSteps && steps.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>{t("step_by_step")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {steps.map((step, index) => (
                <div key={step.id} className="border-l-2 border-primary/20 pl-4">
                  <h3 className="mb-2 font-semibold">
                    {t("step", { number: step.orderIndex + 1 })}
                  </h3>
                  {step.explanationText && (
                    <p className="mb-2 text-muted-foreground">
                      {step.explanationText}
                    </p>
                  )}
                  {step.narrationText && (
                    <div className="flex items-center gap-2">
                      {currentStepIndex === index ? (
                        <Button
                          onClick={stopNarration}
                          variant="outline"
                          size="sm"
                        >
                          <VolumeX className="mr-2 h-4 w-4" />
                          Stop
                        </Button>
                      ) : (
                        <Button
                          onClick={() => playNarration(step.narrationText, index)}
                          variant="outline"
                          size="sm"
                        >
                          <Volume2 className="mr-2 h-4 w-4" />
                          {t("play_audio")}
                        </Button>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {step.narrationText}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
      </div>
    </div>
  );
}
