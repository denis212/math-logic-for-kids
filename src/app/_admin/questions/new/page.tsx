"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Save, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BilingualInput } from "@/components/admin/bilingual-input";
import { StepEditor, Step } from "@/components/admin/step-editor";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import type { BilingualQuestion } from "@/lib/ai/types";

export default function NewQuestionPage() {
  const router = useRouter();

  const [topics, setTopics] = useState<
    Array<{ id: string; title: string | null }>
  >([]);
  const [selectedTopicId, setSelectedTopicId] = useState<string>("");
  const [questionText, setQuestionText] = useState({ en: "", id: "" });
  const [answer, setAnswer] = useState("");
  const [steps, setSteps] = useState<Step[]>([
    {
      explanation: { en: "", id: "" },
      narration: { en: "", id: "" },
    },
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const lang = localStorage.getItem("math_kids_lang") || "en";
        const res = await fetch(`/api/topics?lang=${lang}`);
        const data = await res.json();
        setTopics(data);
      } catch (err) {
        console.error("Failed to fetch topics:", err);
      }
    };

    fetchTopics();
  }, []);

  const handleAutoTranslate = async () => {
    if (!selectedTopicId) {
      alert("Please select a topic first");
      return;
    }

    setIsGenerating(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic:
            topics.find((t) => t.id === selectedTopicId)?.title || "mathematics",
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to generate translation");
      }

      const data: BilingualQuestion = await res.json();

      // Populate form with AI-generated content
      setQuestionText({ en: data.question.en, id: data.question.id });
      setAnswer(data.answer);
      setSteps(
        data.steps.map((step) => ({
          explanation: { en: step.explanation.en, id: step.explanation.id },
          narration: { en: step.narration.en, id: step.narration.id },
        }))
      );
    } catch (err) {
      alert(
        `Failed to generate: ${err instanceof Error ? err.message : "Unknown error"}`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!selectedTopicId || !questionText.en || !answer) {
      alert("Please fill in required fields (topic, question text, answer)");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId: selectedTopicId,
          questionText: { en: questionText.en, id: questionText.id },
          answer,
          steps: steps.map((step, index) => ({
            orderIndex: index,
            explanation: step.explanation,
            narration: step.narration,
          })),
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to save question");
      }

      alert("Question saved successfully!");
      router.push("/admin/questions");
    } catch (err) {
      alert(
        `Failed to save: ${err instanceof Error ? err.message : "Unknown error"}`
      );
    } finally {
      setIsSaving(false);
    }
  };

  const addStep = () => {
    setSteps([
      ...steps,
      {
        explanation: { en: "", id: "" },
        narration: { en: "", id: "" },
      },
    ]);
  };

  const updateStep = (index: number, updatedStep: Step) => {
    const newSteps = [...steps];
    newSteps[index] = updatedStep;
    setSteps(newSteps);
  };

  const removeStep = (index: number) => {
    const newSteps = steps.filter((_, i) => i !== index);
    setSteps(newSteps);
  };

  const moveStepUp = (index: number) => {
    if (index === 0) return;
    const newSteps = [...steps];
    [newSteps[index - 1], newSteps[index]] = [newSteps[index], newSteps[index - 1]];
    setSteps(newSteps);
  };

  const moveStepDown = (index: number) => {
    if (index === steps.length - 1) return;
    const newSteps = [...steps];
    [newSteps[index + 1], newSteps[index]] = [newSteps[index], newSteps[index + 1]];
    setSteps(newSteps);
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Create New Question</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Topic Selection */}
          <div className="space-y-2">
            <Label htmlFor="topic">Topic *</Label>
            <select
              id="topic"
              value={selectedTopicId}
              onChange={(e) => setSelectedTopicId(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Select a topic...</option>
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.title || "Untitled Topic"}
                </option>
              ))}
            </select>
          </div>

          {/* Question Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Question Text</Label>
              <Button
                onClick={handleAutoTranslate}
                variant="outline"
                size="sm"
                disabled={isGenerating || !selectedTopicId}
              >
                {isGenerating ? "Generating..." : "✨ Generate Bilingual Question"}
              </Button>
            </div>
            <BilingualInput
              id="question-text"
              label=""
              enValue={questionText.en}
              idValue={questionText.id}
              onEnChange={(value) => setQuestionText({ ...questionText, en: value })}
              onIdChange={(value) => setQuestionText({ ...questionText, id: value })}
              placeholderEn="Enter question in English..."
              placeholderId="Enter question in Bahasa Indonesia..."
              rows={3}
            />
          </div>

          {/* Answer Section */}
          <div className="space-y-2">
            <Label htmlFor="answer">Answer (same for both languages) *</Label>
            <Input
              id="answer"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Enter numeric answer..."
            />
          </div>

          {/* Steps Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Steps</h3>
              <Button onClick={addStep} variant="outline" size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Step
              </Button>
            </div>

            {steps.length === 0 ? (
              <p className="text-muted-foreground italic">No steps yet. Add at least one step.</p>
            ) : (
              <div className="space-y-4">
                {steps.map((step, index) => (
                  <StepEditor
                    key={index}
                    step={step}
                    order={index + 1}
                    onUpdate={(updated) => updateStep(index, updated)}
                    onRemove={() => removeStep(index)}
                    onMoveUp={() => moveStepUp(index)}
                    onMoveDown={() => moveStepDown(index)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={() => router.back()} disabled={isSaving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Saving..." : "Save Question"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
