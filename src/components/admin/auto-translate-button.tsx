"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AutoTranslateButton({
  onTranslate,
  className,
}: {
  onTranslate: () => Promise<void>;
  className?: string;
}) {
  const [isTranslating, setIsTranslating] = useState(false);

  const handleClick = async () => {
    setIsTranslating(true);
    try {
      await onTranslate();
    } catch (error) {
      console.error("Translation failed:", error);
      alert("Translation failed. Please try again.");
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <Button
      onClick={handleClick}
      disabled={isTranslating}
      variant="outline"
      className={className}
    >
      {isTranslating ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Translating...
        </>
      ) : (
        <>
          <Sparkles className="mr-2 h-4 w-4" />
          Generate Indonesian Version
        </>
      )}
    </Button>
  );
}
