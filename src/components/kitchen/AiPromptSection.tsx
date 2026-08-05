"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronRight, Copy, Bot } from "lucide-react";
import { toast } from "sonner";

type Props = {
  title: string;
  prompt: string;
};

export function AiPromptSection({ title, prompt }: Props) {
  const [open, setOpen] = useState(true);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(prompt);
      toast.success("已复制 AI 提示词");
    } catch {
      toast.error("复制失败");
    }
  }

  return (
    <Card>
      <div
        role="button"
        tabIndex={0}
        className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors cursor-pointer"
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { setOpen(!open); e.preventDefault(); } }}
      >
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-primary" />
          <span className="font-medium text-sm">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          {open && (
            <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={(e) => { e.stopPropagation(); handleCopy(); }}>
              <Copy className="h-3 w-3 mr-1" />复制
            </Button>
          )}
          {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </div>
      </div>
      {open && (
        <div className="px-4 pb-4">
          <p className="text-xs text-muted-foreground mb-2">
            将下方提示词发给 AI（如 ChatGPT），AI 会返回格式化文本，粘贴到上方即可导入
          </p>
          <pre className="text-xs whitespace-pre-wrap bg-muted p-3 rounded-lg max-h-72 overflow-y-auto border">
            {prompt}
          </pre>
        </div>
      )}
    </Card>
  );
}
