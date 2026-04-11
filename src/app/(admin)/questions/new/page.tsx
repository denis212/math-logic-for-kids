"use client";

import { useState } from "react";
import { ArrowLeft, Save, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BilingualInput } from "@/components/admin/bilingual-input";
import { StepEditor, Step } from "@/components/admin/step-editor";
import { AutoTranslateButton } from "@/components/admin/auto-translate-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";

export default function NewQuestionPage() {
  const router = useRouter();

  const [questionText, setQuestionText] = useState({ en: "", id: "" });
  const [answer, setAnswer] = useState("");
  const [steps, setSteps] = useState<Step[]>([
    {
      explanation: { en: "", id: "" },
      narration: { en: "", id: "" },
    },
  ]);

  const handleAutoTranslate = async () => {
    // TODO: Call AI translation API
    alert("Auto-translate feature will translate English to natural Bahasa Indonesia");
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
          {/* Question Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Question Text</Label>
              <AutoTranslateButton
                onTranslate={handleAutoTranslate}
                className="ml-4"
              />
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
            <Label htmlFor="answer">Answer (same for both languages)</Label>
            <Input
              id="answer"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Enter the numeric answer..."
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
            <Button variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button onClick={() => alert("Save functionality to be implemented")}>
              <Save className="mr-2 h-4 w-4" />
              Save Question
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
