"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface Question {
  id: number;
  topicId: number;
  difficulty: number | null;
  templateName: string | null;
  questionText: string;
  answer: string;
}

export default function QuestionsPage() {
  const searchParams = useSearchParams();
  const topicId = searchParams.get("topicId");

  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!topicId) {
      setLoading(false);
      return;
    }

    const fetchQuestions = async () => {
      try {
        const lang = localStorage.getItem("math_kids_lang") || "en";
        const res = await fetch(
          `/api/questions?topicId=${topicId}&lang=${lang}`
        );
        const data = await res.json();
        setQuestions(data);
      } catch (err) {
        console.error("Failed to fetch questions:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [topicId]);

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!topicId) {
    return <div className="p-6">No topic selected.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Questions</h1>
        <Link href={`/admin/questions/new?topicId=${topicId}`}>
          <Button>New Question</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Questions</CardTitle>
        </CardHeader>
        <CardContent>
          {questions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No questions found for this topic.
            </p>
          ) : (
            <div className="space-y-2">
              {questions.map((q) => (
                <div
                  key={q.id}
                  className="flex items-center justify-between p-4 border-b last:border-0"
                >
                  <div>
                    <p className="font-medium">
                      {q.questionText || "Untitled Question"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {q.templateName && `${q.templateName} • `}
                      {q.difficulty != null
                        ? `Difficulty ${q.difficulty}`
                        : "No difficulty set"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                    <Button variant="destructive" size="sm">
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
