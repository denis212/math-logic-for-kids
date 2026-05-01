"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

interface Topic {
  id: string;
  slug: string;
  title: string | null;
  description: string | null;
  gradeLevel: number;
  orderIndex: number;
}

export default function TopicsPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const lang = localStorage.getItem("math_kids_lang") || "en";
        const res = await fetch(`/api/topics?lang=${lang}`);
        const data = await res.json();
        setTopics(data);
      } catch (err) {
        console.error("Failed to fetch topics:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTopics();
  }, []);

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Topics</h1>
        <Link href="/admin/topics/new">
          <Button>New Topic</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Topics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {topics.map((topic) => (
              <div
                key={topic.id}
                className="flex items-center justify-between p-4 border-b last:border-0"
              >
                <div>
                  <p className="font-medium">{topic.title || "Untitled Topic"}</p>
                  <p className="text-sm text-muted-foreground">
                    {topic.slug} • Grade {topic.gradeLevel}
                  </p>
                  {topic.description && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {topic.description}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Link href={`/admin/questions?topicId=${topic.id}`}>
                    <Button variant="outline" size="sm">
                      Questions
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
