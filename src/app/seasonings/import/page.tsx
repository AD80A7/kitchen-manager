"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Upload, FlaskRound } from "lucide-react";
import { toast } from "sonner";
import { batchImportSeasonings } from "@/lib/actions/seasonings";
import { SEASONING_CATEGORIES, STORAGE_METHODS, SEASONING_EMOJIS } from "@/lib/constants";
import { AiPromptSection } from "@/components/kitchen/AiPromptSection";
import { PageHeader } from "@/components/layout/PageHeader";

export default function ImportSeasoningsPage() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);

  function parseText() {
    if (!text.trim()) { toast.error("请粘贴内容"); return; }

    const blocks = text.split(/\n\s*\n/).filter(b => b.trim());
    const items: any[] = [];

    for (const block of blocks) {
      const lines = block.split("\n");
      const item: any = {};

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        if (trimmed.startsWith("名称：") || trimmed.startsWith("名称:")) {
          item.name = trimmed.replace(/名称[：:]\s*/, "");
        } else if (trimmed.startsWith("图标：") || trimmed.startsWith("图标:")) {
          item.icon = trimmed.replace(/图标[：:]\s*/, "") || "🧂";
        } else if (trimmed.startsWith("分类：") || trimmed.startsWith("分类:")) {
          const cat = trimmed.replace(/分类[：:]\s*/, "");
          item.category = (SEASONING_CATEGORIES as readonly string[]).includes(cat) ? cat : "基础调味类";
        } else if (trimmed.startsWith("品牌：") || trimmed.startsWith("品牌:")) {
          item.brand = trimmed.replace(/品牌[：:]\s*/, "");
        } else if (trimmed.startsWith("来源：") || trimmed.startsWith("来源:")) {
          item.source = trimmed.replace(/来源[：:]\s*/, "");
        } else if (trimmed.startsWith("单位：") || trimmed.startsWith("单位:")) {
          item.unit = trimmed.replace(/单位[：:]\s*/, "") || "瓶";
        } else if (trimmed.startsWith("功能说明：") || trimmed.startsWith("功能说明:")) {
          item.functionDescription = trimmed.replace(/功能说明[：:]\s*/, "");
        } else if (trimmed.startsWith("保存方式：") || trimmed.startsWith("保存方式:")) {
          const sm = trimmed.replace(/保存方式[：:]\s*/, "");
          item.storageMethod = STORAGE_METHODS.find(m => m.includes(sm) || sm.includes(m)) || sm;
        } else if (trimmed.startsWith("保存时长：") || trimmed.startsWith("保存时长:")) {
          const match = trimmed.match(/保存时长[：:]\s*(\d+)\s*(天|月)?/);
          if (match) { item.storageDuration = parseInt(match[1]); item.storageDurationUnit = match[2] || null; }
        } else if (trimmed.startsWith("备注：") || trimmed.startsWith("备注:")) {
          item.notes = trimmed.replace(/备注[：:]\s*/, "");
        }
      }

      if (item.name) items.push(item);
    }

    if (items.length === 0) { toast.error("未能解析到调料，请检查格式"); return; }
    setParsed(items);
    toast.success(`解析到 ${items.length} 个调料`);
  }

  async function handleImport() {
    if (!parsed || parsed.length === 0) return;
    setLoading(true);
    try {
      const result = await batchImportSeasonings(parsed);
      toast.success(`已导入 ${result.imported} 个调料${result.skipped > 0 ? `，跳过 ${result.skipped} 个` : ""}`);
      router.push("/seasonings");
    } catch { toast.error("导入失败"); }
    finally { setLoading(false); }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        icon={<Link href="/seasonings"><Button variant="ghost" size="icon" className="h-9 w-9"><ArrowLeft className="h-5 w-5" /></Button></Link>}
        title="导入调料"
        description="粘贴格式化文本，批量导入调料"
      />

      <Card>
        <CardHeader><CardTitle className="text-lg">粘贴调料文本</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground space-y-1 mb-2">
            <p>每行一个字段，空行分隔不同调料：</p>
            <code className="text-xs block bg-muted p-2 rounded whitespace-pre">
              名称：生抽{"\n"}
              图标：🥫{"\n"}
              分类：基础调味类{"\n"}
              品牌：海天{"\n"}
              来源：超市{"\n"}
              单位：瓶{"\n"}
              保存方式：阴凉通风处（常温）{"\n"}
              保存时长：365天{"\n"}
              功能说明：提鲜调味{"\n\n"}
              名称：老抽{"\n"}
              图标：🍶{"\n"}
              分类：上色调色类{"\n"}
              品牌：海天{"\n"}
              单位：瓶{"\n"}
              保存方式：阴凉通风处（常温）{"\n"}
              保存时长：365天
            </code>
          </div>
          <Textarea
            value={text}
            onChange={(e) => { setText(e.target.value); setParsed(null); }}
            placeholder="在此粘贴调料文本..."
            className="min-h-[300px] font-mono text-sm"
          />
          <Button onClick={parseText} variant="outline" className="w-full">
            <Upload className="h-4 w-4 mr-2" />解析预览
          </Button>
        </CardContent>
      </Card>

      {parsed && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">解析结果（{parsed.length} 个调料）</CardTitle>
            <Button onClick={handleImport} disabled={loading}>
              {loading ? "导入中..." : "确认导入"}
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {parsed.map((item, idx) => (
              <div key={idx} className="border rounded-lg p-3 text-sm space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-lg">{item.icon || "🧂"}</span>
                  <span className="font-medium">{item.name}</span>
                  <span className="text-xs bg-muted px-2 py-0.5 rounded">{item.category}</span>
                  <span className="text-xs text-muted-foreground">{item.unit || "瓶"}</span>
                </div>
                {item.brand && <div className="text-muted-foreground">品牌: {item.brand}</div>}
                {item.source && <div className="text-muted-foreground">来源: {item.source}</div>}
                {item.functionDescription && <div className="text-muted-foreground">功能: {item.functionDescription}</div>}
                {item.storageMethod && <div className="text-muted-foreground">保存: {item.storageMethod}{item.storageDuration && ` · ${item.storageDuration}${item.storageDurationUnit || "天"}`}</div>}
                {item.notes && <div className="text-muted-foreground">备注: {item.notes}</div>}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <AiPromptSection title="AI 调料生成提示词" prompt={`
请根据以下格式生成调料列表数据。

格式规范（每行一个字段，空行分隔不同调料）：
\`\`\`
名称：<调料名>
图标：<单个emoji，可选：${SEASONING_EMOJIS.slice(0, 10).join(" ")}等>
分类：<必须是以下之一：${SEASONING_CATEGORIES.join("、")}>
单位：<瓶/袋/罐/g/ml/勺/小勺/大勺/块/片/少许/适量>
品牌：<可选>
来源：<可选>
功能说明：<可选>
保存方式：<必须是以下之一：${STORAGE_METHODS.join("、")}>
保存时长：<数字+天/月>
\`\`\`

示例：
\`\`\`
名称：生抽
图标：🥫
分类：基础调味类
品牌：海天
来源：超市
单位：瓶
功能说明：提鲜调味，凉拌热炒皆可
保存方式：阴凉通风处（常温）
保存时长：365天

名称：干辣椒
图标：🌶️
分类：去腥增香类（干香料）
单位：袋
功能说明：增香提辣，水煮类必备
保存方式：密封阴凉干燥处（常温）
保存时长：180天
\`\`\`

请生成15种常见中式调料。`.trim()} />
    </div>
  );
}
