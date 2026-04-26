"use client";

import { useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";

export default function NewTopicPage() {
  const router = useRouter();

  const [slug, setSlug] = useState("");
  const [gradeLevel, setGradeLevel] = useState("2");
  const [orderIndex, setOrderIndex] = useState("0");
  const [titleEn, setTitleEn] = useState("");
  const [titleId, setTitleId] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [descriptionId, setDescriptionId] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!slug || !titleEn || !titleId) {
      alert("Please fill in required fields (slug, English title, Indonesian title)");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          gradeLevel: parseInt(gradeLevel),
          orderIndex: parseInt(orderIndex),
          titleEn,
          titleId,
          descriptionEn: descriptionEn || null,
          descriptionId: descriptionId || null,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to save topic");
      }

      alert("Topic saved successfully!");
      router.push("/admin/topics");
    } catch (err) {
      alert(
        `Failed to save: ${err instanceof Error ? err.message : "Unknown error"}`
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Create New Topic</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Slug */}
          <div className="space-y-2">
            <Label htmlFor="slug">Slug *</Label>
            <Input
              id="slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
              placeholder="telling-time"
            />
            <p className="text-sm text-muted-foreground">
              URL-friendly identifier (use lowercase, hyphens)
            </p>
          </div>

          {/* Grade Level */}
          <div className="space-y-2">
            <Label htmlFor="gradeLevel">Grade Level</Label>
            <select
              id="gradeLevel"
              value={gradeLevel}
              onChange={(e) => setGradeLevel(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="1">Grade 1</option>
              <option value="2">Grade 2</option>
              <option value="3">Grade 3</option>
              <option value="4">Grade 4</option>
              <option value="5">Grade 5</option>
              <option value="6">Grade 6</option>
            </select>
          </div>

          {/* Order Index */}
          <div className="space-y-2">
            <Label htmlFor="orderIndex">Order Index</Label>
            <Input
              id="orderIndex"
              type="number"
              value={orderIndex}
              onChange={(e) => setOrderIndex(e.target.value)}
              placeholder="0"
            />
            <p className="text-sm text-muted-foreground">
              Controls display order (lower numbers appear first)
            </p>
          </div>

          {/* Title English */}
          <div className="space-y-2">
            <Label htmlFor="titleEn">Title (English) *</Label>
            <Input
              id="titleEn"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder="Telling Time"
            />
          </div>

          {/* Title Indonesian */}
          <div className="space-y-2">
            <Label htmlFor="titleId">Title (Bahasa Indonesia) *</Label>
            <Input
              id="titleId"
              value={titleId}
              onChange={(e) => setTitleId(e.target.value)}
              placeholder="Membaca Jam"
            />
          </div>

          {/* Description English */}
          <div className="space-y-2">
            <Label htmlFor="descriptionEn">Description (English)</Label>
            <textarea
              id="descriptionEn"
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              placeholder="Learn to read analog and digital clocks"
              rows={2}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>

          {/* Description Indonesian */}
          <div className="space-y-2">
            <Label htmlFor="descriptionId">Description (Bahasa Indonesia)</Label>
            <textarea
              id="descriptionId"
              value={descriptionId}
              onChange={(e) => setDescriptionId(e.target.value)}
              placeholder="Belajar membaca jam analog dan digital"
              rows={2}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={() => router.back()} disabled={isSaving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Saving..." : "Save Topic"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
