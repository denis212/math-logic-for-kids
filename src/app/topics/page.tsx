"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { StudentHeader } from "@/components/student-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

interface Topic {
  id: string;
  slug: string;
  gradeLevel: number;
  orderIndex: number;
  title: string | null;
  description: string | null;
}

export default function TopicsPage() {
  const { t, i18n } = useTranslation();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const lang = localStorage.getItem("math_kids_lang") || "en";
        const res = await fetch(`/api/topics?lang=${lang}`);
        if (!res.ok) {
          throw new Error(`Failed to fetch topics: ${res.status}`);
        }
        const data = await res.json();
        setTopics(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load topics");
      } finally {
        setLoading(false);
      }
    };

    fetchTopics();
  }, [i18n.language]);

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

  return (
    <div className="flex min-h-screen flex-col bg-linear-to-b from-blue-50 to-purple-50">
      <StudentHeader />
      <div className="container mx-auto flex-1 p-6">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("back")}
            </Button>
          </Link>
        </div>

        <h1 className="mb-6 text-3xl font-bold">{t("select_topic")}</h1>

        {topics.length === 0 ? (
          <Card>
            <CardContent className="p-6">
              <p className="text-muted-foreground">{t("no_topics")}</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {topics.map((topic) => (
              <Link key={topic.id} href={`/questions?topicId=${topic.id}`}>
                <Card className="cursor-pointer transition-all hover:shadow-md hover:border-primary/50">
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {topic.title || "Untitled Topic"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">
                      {topic.description || "No description available"}
                    </p>
                    {topic.gradeLevel && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Grade {topic.gradeLevel}
                      </p>
                    )}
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
