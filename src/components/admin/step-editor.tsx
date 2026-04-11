"use client";

import { Trash2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { BilingualInput } from "./bilingual-input";

export interface Step {
  explanation: { en: string; id: string };
  narration: { en: string; id: string };
}

interface StepEditorProps {
  step: Step;
  order: number;
  onUpdate: (step: Step) => void;
  onRemove: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export function StepEditor({ step, order, onUpdate, onRemove, onMoveUp, onMoveDown }: StepEditorProps) {
  return (
    <Card className="border-muted">
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex flex-col items-center gap-1 min-w-8">
              <span className="text-xs text-muted-foreground">Step</span>
              <span className="text-lg font-bold">{order}</span>
            </div>
            <GripVertical className="h-5 w-5 text-muted-foreground cursor-move" />
          </div>
          <div className="flex gap-1">
            {onMoveUp && (
              <Button variant="outline" size="icon" onClick={onMoveUp}>
                ↑
              </Button>
            )}
            {onMoveDown && (
              <Button variant="outline" size="icon" onClick={onMoveDown}>
                ↓
              </Button>
            )}
            <Button variant="destructive" size="icon" onClick={onRemove}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <BilingualInput
          id={`step-${order}-explanation`}
          label="Explanation"
          enValue={step.explanation.en}
          idValue={step.explanation.id}
          onEnChange={(value) => onUpdate({ ...step, explanation: { ...step.explanation, en: value } })}
          onIdChange={(value) => onUpdate({ ...step, explanation: { ...step.explanation, id: value } })}
          placeholderEn="Enter step explanation in English..."
          placeholderId="Enter step explanation in Bahasa Indonesia..."
          rows={4}
        />

        <BilingualInput
          id={`step-${order}-narration`}
          label="Narration (for audio)"
          enValue={step.narration.en}
          idValue={step.narration.id}
          onEnChange={(value) => onUpdate({ ...step, narration: { ...step.narration, en: value } })}
          onIdChange={(value) => onUpdate({ ...step, narration: { ...step.narration, id: value } })}
          placeholderEn="Enter narration text in English..."
          placeholderId="Enter narration text in Bahasa Indonesia..."
          rows={2}
        />
      </CardContent>
    </Card>
  );
}
