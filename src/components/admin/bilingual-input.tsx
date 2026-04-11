"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export function BilingualInput({
  id,
  label,
  enValue,
  idValue,
  onEnChange,
  onIdChange,
  placeholderEn = "",
  placeholderId = "",
  rows = 3,
}: {
  id: string;
  label: string;
  enValue: string;
  idValue: string;
  onEnChange: (value: string) => void;
  onIdChange: (value: string) => void;
  placeholderEn?: string;
  placeholderId?: string;
  rows?: number;
}) {
  const [activeTab, setActiveTab] = useState<"en" | "id">("en");

  return (
    <div className="space-y-2">
      <Label htmlFor={`${id}-en`}>{label}</Label>
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "en" | "id")}>
        <TabsList>
          <TabsTrigger value="en">English</TabsTrigger>
          <TabsTrigger value="id">Bahasa Indonesia</TabsTrigger>
        </TabsList>

        <TabsContent value="en" className="space-y-2">
          <Textarea
            id={`${id}-en`}
            value={enValue}
            onChange={(e) => onEnChange(e.target.value)}
            placeholder={placeholderEn}
            rows={rows}
          />
        </TabsContent>

        <TabsContent value="id" className="space-y-2">
          <Textarea
            id={`${id}-id`}
            value={idValue}
            onChange={(e) => onIdChange(e.target.value)}
            placeholder={placeholderId}
            rows={rows}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
