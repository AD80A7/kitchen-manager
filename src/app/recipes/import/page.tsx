"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Upload } from "lucide-react";
import { toast } from "sonner";

/**
 * Simple text parser for recipe import
 * Format:
 * 菜名：xxx
 * 分类：xxx
 * 难度：1-5
 * 耗时：分钟
 * 份量：x人份
 * 食材：食材名 用量 单位，食材名 用量 单位
 * 调料：调料名 用量 单位，...
 * 步骤：
 * 1. xxx（x分钟）
 * 2. xxx
 * 小贴士：xxx
 */
export default function ImportRecipePage() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState<any>(null);

  function parseText() {
    if (!text.trim()) { toast.error("请粘贴内容"); return; }

    const lines = text.split("\n");
    const result: any = {
      ingredients: [],
      seasonings: [],
      steps: [],
      tips: "",
    };

    let inSteps = false;

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      if (trimmed.startsWith("菜名：") || trimmed.startsWith("菜名:")) {
        result.name = trimmed.replace(/菜名[：:]\s*/, "");
      } else if (trimmed.startsWith("分类：") || trimmed.startsWith("分类:")) {
        result.category = trimmed.replace(/分类[：:]\s*/, "");
      } else if (trimmed.startsWith("难度：") || trimmed.startsWith("难度:")) {
        result.difficulty = parseInt(trimmed.replace(/难度[：:]\s*/, "")) || 3;
      } else if (trimmed.startsWith("耗时：") || trimmed.startsWith("耗时:")) {
        result.totalTimeMinutes = parseInt(trimmed.replace(/耗时[：:]\s*/, "")) || 30;
      } else if (trimmed.startsWith("份量：") || trimmed.startsWith("份量:")) {
        result.servings = parseInt(trimmed.replace(/份量[：:]\s*/, "")) || 2;
      } else if (trimmed.startsWith("简介：") || trimmed.startsWith("简介:")) {
        result.description = trimmed.replace(/简介[：:]\s*/, "");
      } else if (trimmed.startsWith("食材：") || trimmed.startsWith("食材:")) {
        const raw = trimmed.replace(/食材[：:]\s*/, "");
        result.ingredients = raw.split(/[,，]/).map((s: string) => s.trim()).filter(Boolean)
          .map((part: string) => {
            const match = part.match(/^(.+?)\s+(\d+\.?\d*)\s*(.+)$/);
            if (match) return { name: match[1], quantity: parseFloat(match[2]), unit: match[3] };
            return { name: part, quantity: 0, unit: "个" };
          });
      } else if (trimmed.startsWith("调料：") || trimmed.startsWith("调料:")) {
        const raw = trimmed.replace(/调料[：:]\s*/, "");
        result.seasonings = raw.split(/[,，]/).map((s: string) => s.trim()).filter(Boolean)
          .map((part: string) => {
            const match = part.match(/^(.+?)\s+(\d+\.?\d*)\s*(.+)$/);
            if (match) return { name: match[1], quantity: parseFloat(match[2]), unit: match[3] };
            return { name: part, quantity: 0, unit: "勺" };
          });
      } else if (trimmed.startsWith("步骤：") || trimmed.startsWith("步骤:")) {
        inSteps = true;
      } else if (trimmed.startsWith("小贴士：") || trimmed.startsWith("小贴士:")) {
        result.tips = trimmed.replace(/小贴士[：:]\s*/, "");
        inSteps = false;
      } else if (inSteps) {
        const match = trimmed.match(/^(\d+)[.、．]\s*(.+)/);
        if (match) {
          const descMatch = match[2].match(/^(.+?)（(\d+)分钟）$/);
          if (descMatch) {
            result.steps.push({ description: descMatch[1], durationMinutes: parseInt(descMatch[2]) });
          } else {
            result.steps.push({ description: match[2], durationMinutes: 0 });
          }
        }
      }
    }

    if (!result.name) { toast.error("未能解析到菜名，请检查格式"); return; }
    if (result.steps.length === 0) { toast.error("未能解析到步骤"); return; }

    setParsed(result);
    toast.success("解析成功！请保存到本地文件，然后在新增菜谱页面手动录入");
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/recipes"><Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button></Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">导入菜谱</h1>
          <p className="text-muted-foreground">粘贴格式化文本，自动解析菜谱信息</p>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-lg">粘贴菜谱文本</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground space-y-1 mb-2">
            <p>支持格式（每行一条）：</p>
            <code className="text-xs block bg-muted p-2 rounded">
              菜名：红烧肉<br/>
              分类：红烧<br/>
              难度：3<br/>
              耗时：60分钟<br/>
              份量：4人份<br/>
              简介：经典红烧肉<br/>
              食材：五花肉 500 g，葱 2 根<br/>
              调料：生抽 2 勺，老抽 1 勺<br/>
              步骤：<br/>
              1. 五花肉切块焯水（5分钟）<br/>
              2. 炒糖色上色（3分钟）<br/>
              小贴士：焯水时加入料酒
            </code>
          </div>
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="在此粘贴菜谱文本..."
            className="min-h-[300px] font-mono text-sm"
          />
          <Button onClick={parseText} className="w-full">
            <Upload className="h-4 w-4 mr-2" />解析菜谱
          </Button>
        </CardContent>
      </Card>

      {parsed && (
        <Card>
          <CardHeader><CardTitle className="text-lg">解析结果</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><Label>菜名</Label>: {parsed.name}</div>
              <div><Label>分类</Label>: {parsed.category || "未识别"}</div>
              <div><Label>难度</Label>: {parsed.difficulty}/5</div>
              <div><Label>耗时</Label>: {parsed.totalTimeMinutes}分钟</div>
              <div><Label>份量</Label>: {parsed.servings}人份</div>
            </div>

            {parsed.ingredients.length > 0 && (
              <div>
                <Label>食材</Label>
                <ul className="list-disc list-inside text-sm mt-1">
                  {parsed.ingredients.map((i: any, idx: number) => (
                    <li key={idx}>{i.name} {i.quantity} {i.unit}</li>
                  ))}
                </ul>
              </div>
            )}

            {parsed.seasonings.length > 0 && (
              <div>
                <Label>调料</Label>
                <ul className="list-disc list-inside text-sm mt-1">
                  {parsed.seasonings.map((s: any, idx: number) => (
                    <li key={idx}>{s.name} {s.quantity} {s.unit}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <Label>步骤（{parsed.steps.length}步）</Label>
              <ol className="list-decimal list-inside text-sm mt-1 space-y-1">
                {parsed.steps.map((s: any, idx: number) => (
                  <li key={idx}>{s.description} {s.durationMinutes > 0 ? `（${s.durationMinutes}分钟）` : ""}</li>
                ))}
              </ol>
            </div>

            {parsed.tips && (
              <div>
                <Label>小贴士</Label>
                <p className="text-sm mt-1">{parsed.tips}</p>
              </div>
            )}

            <div className="bg-muted p-3 rounded text-sm">
              <p className="font-medium mb-1">💡 下一步</p>
              <p>解析成功！前往「新增菜谱」页面，根据解析结果手动填入信息。future 版本将支持一键入库。</p>
            </div>

            <Link href="/recipes/new">
              <Button className="w-full">前往新增菜谱</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
