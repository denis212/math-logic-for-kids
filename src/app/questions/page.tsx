"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslation } from "react-i18next";
import { StudentHeader } from "@/components/student-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

interface Question {
  id: string;
  topicId: string;
  difficulty: number | null;
  templateName: string | null;
  questionText: string | null;
  answer: string | null;
}

export default function QuestionsPage() {
  const { t, i18n } = useTranslation();
  const searchParams = useSearchParams();
  const topicId = searchParams.get("topicId");

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      if (!topicId) {
        setError("No topic ID provided");
        setLoading(false);
        return;
      }

      try {
        const lang = localStorage.getItem("math_kids_lang") || "en";
        const res = await fetch(`/api/questions?topicId=${topicId}&lang=${lang}`);
        if (!res.ok) {
          throw new Error(`Failed to fetch questions: ${res.status}`);
        }
        const data = await res.json();
        setQuestions(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load questions");
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [topicId, i18n.language]);

  const getDifficultyColor = (difficulty: number | null) => {
    switch (difficulty) {
      case 1:
        return "bg-green-100 text-green-800";
      case 2:
        return "bg-yellow-100 text-yellow-800";
      case 3:
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getDifficultyLabel = (difficulty: number | null) => {
    switch (difficulty) {
      case 1:
        return t("easy");
      case 2:
        return t("medium");
      case 3:
        return t("hard");
      default:
        return "";
    }
  };

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-muted-foreground">{t("loading")}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
        <p className="text-destructive">{error}</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  if (!topicId) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Card>
          <CardContent className="p-6">
            <p className="text-muted-foreground">No topic ID provided</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-linear-to-b from-blue-50 to-purple-50">
      <StudentHeader />
      <div className="container mx-auto flex-1 p-6">
      <div className="mb-6">
        <Link href="/topics">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("back")}
          </Button>
        </Link>
      </div>

      <h1 className="mb-6 text-3xl font-bold">{t("questions")}</h1>

      {questions.length === 0 ? (
        <Card>
          <CardContent className="p-6">
            <p className="text-muted-foreground">No questions available yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {questions.map((question) => (
            <Link key={question.id} href={`/questions/${question.id}`}>
              <Card className="cursor-pointer transition-all hover:shadow-md hover:border-primary/50">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg">
                      {question.questionText || "Untitled Question"}
                    </CardTitle>
                    {question.difficulty && (
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${getDifficultyColor(
                          question.difficulty
                        )}`}
                      >
                        {getDifficultyLabel(question.difficulty)}
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Click to solve this question
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
    </div>
  );
}
