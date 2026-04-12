import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

// TODO: Fetch questions from API
const mockQuestions = [
  {
    id: "1",
    question: "3 × 4 = ?",
    difficulty: 1,
    topic: "Multiplication",
    createdAt: "2026-04-11",
  },
  {
    id: "2",
    question: "5 + 3 = ?",
    difficulty: 1,
    topic: "Addition",
    createdAt: "2026-04-11",
  },
];

export default function QuestionsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Questions</h1>
        <Link href="/admin/questions/new">
          <Button>New Question</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Questions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {mockQuestions.map((q) => (
              <div
                key={q.id}
                className="flex items-center justify-between p-4 border-b last:border-0"
              >
                <div>
                  <p className="font-medium">{q.question}</p>
                  <p className="text-sm text-muted-foreground">
                    {q.topic} • Difficulty {q.difficulty}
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
        </CardContent>
      </Card>
    </div>
  );
}
