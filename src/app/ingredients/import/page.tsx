"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Upload, Carrot } from "lucide-react";
import { toast } from "sonner";
import { batchImportIngredients } from "@/lib/actions/ingredients";
import { INGREDIENT_CATEGORIES, STORAGE_METHODS, INGREDIENT_EMOJIS } from "@/lib/constants";
import { AiPromptSection } from "@/components/kitchen/AiPromptSection";
import { PageHeader } from "@/components/layout/PageHeader";

const CATEGORIES = INGREDIENT_CATEGORIES;

export default function ImportIngredientsPage() {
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
          item.icon = trimmed.replace(/图标[：:]\s*/, "") || "🥬";
        } else if (trimmed.startsWith("分类：") || trimmed.startsWith("分类:")) {
          const cat = trimmed.replace(/分类[：:]\s*/, "");
          item.category = (CATEGORIES as readonly string[]).includes(cat) ? cat : "叶菜类";
        } else if (trimmed.startsWith("默认单位：") || trimmed.startsWith("默认单位:")) {
          item.defaultUnit = trimmed.replace(/默认单位[：:]\s*/, "") || "个";
        } else if (trimmed.startsWith("处理方式：") || trimmed.startsWith("处理方式:")) {
          const raw = trimmed.replace(/处理方式[：:]\s*/, "");
          item.preparationMethods = JSON.stringify(raw.split(/[,，、]/).map((s: string) => s.trim()).filter(Boolean));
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

    if (items.length === 0) { toast.error("未能解析到食材，请检查格式"); return; }
    setParsed(items);
    toast.success(`解析到 ${items.length} 个食材`);
  }

  async function handleImport() {
    if (!parsed || parsed.length === 0) return;
    setLoading(true);
    try {
      const result = await batchImportIngredients(parsed);
      toast.success(`已导入 ${result.imported} 个食材${result.skipped > 0 ? `，跳过 ${result.skipped} 个` : ""}`);
      router.push("/ingredients");
    } catch { toast.error("导入失败"); }
    finally { setLoading(false); }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        icon={<Link href="/ingredients"><Button variant="ghost" size="icon" className="h-9 w-9"><ArrowLeft className="h-5 w-5" /></Button></Link>}
        title="导入食材"
        description="粘贴格式化文本，批量导入食材"
      />

      <Card>
        <CardHeader><CardTitle className="text-lg">粘贴食材文本</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground space-y-1 mb-2">
            <p>每行一个字段，空行分隔不同食材：</p>
            <code className="text-xs block bg-muted p-2 rounded whitespace-pre">
              名称：五花肉{"\n"}
              图标：🥩{"\n"}
              分类：畜肉类{"\n"}
              默认单位：g{"\n"}
              处理方式：清洗、去皮、切片、焯水、腌制{"\n"}
              保存方式：冷藏（保鲜层 0~4℃）{"\n"}
              保存时长：7天{"\n"}
              备注：选肥瘦相间的{"\n\n"}
              名称：鸡蛋{"\n"}
              图标：🥚{"\n"}
              分类：蛋奶类{"\n"}
              默认单位：个{"\n"}
              保存方式：阴凉通风处（常温）{"\n"}
              保存时长：30天{"\n\n"}
              名称：青菜{"\n"}
              图标：🥬{"\n"}
              分类：叶菜类{"\n"}
              默认单位：把{"\n"}
              处理方式：清洗、切段、沥干/挤干水分{"\n"}
              保存方式：冷藏（保鲜层 0~4℃）{"\n"}
              保存时长：3天
            </code>
          </div>
          <Textarea
            value={text}
            onChange={(e) => { setText(e.target.value); setParsed(null); }}
            placeholder="在此粘贴食材文本..."
            className="min-h-[300px] font-mono text-sm"
          />
          <div className="flex gap-2">
            <Button onClick={parseText} variant="outline" className="flex-1">
              <Upload className="h-4 w-4 mr-2" />解析预览
            </Button>
          </div>
        </CardContent>
      </Card>

      {parsed && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">解析结果（{parsed.length} 个食材）</CardTitle>
            <Button onClick={handleImport} disabled={loading}>
              {loading ? "导入中..." : "确认导入"}
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {parsed.map((item, idx) => (
              <div key={idx} className="border rounded-lg p-3 text-sm space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-lg">{item.icon || "🥬"}</span>
                  <span className="font-medium">{item.name}</span>
                  <span className="text-xs bg-muted px-2 py-0.5 rounded">{item.category}</span>
                  <span className="text-xs text-muted-foreground">默认单位: {item.defaultUnit}</span>
                </div>
                {item.preparationMethods && (
                  <div className="text-muted-foreground">
                    处理方式: {JSON.parse(item.preparationMethods).join(" → ")}
                  </div>
                )}
                {item.storageMethod && <div className="text-muted-foreground">保存: {item.storageMethod}{item.storageDuration && ` · ${item.storageDuration}${item.storageDurationUnit || "天"}`}</div>}
                {item.notes && <div className="text-muted-foreground">备注: {item.notes}</div>}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <AiPromptSection title="AI 食材生成提示词" prompt={`
请根据以下格式生成食材列表数据。

格式规范（每行一个字段，空行分隔不同食材）：
\`\`\`
名称：<食材名>
图标：<单个emoji，可选：${INGREDIENT_EMOJIS.join(" ")}>
分类：<必须是以下之一：${INGREDIENT_CATEGORIES.join("、")}>
默认单位：<个/g/ml/根/把/颗/块/片/只/条>
处理方式：<多个用、分隔，如：清洗、切片、焯水、腌制>
保存方式：<必须是以下之一：${STORAGE_METHODS.join("、")}>
保存时长：<数字+天/月，如：7天>
备注：<可选>
\`\`\`

示例：
\`\`\`
名称：猪里脊
图标：🥩
分类：畜肉类
默认单位：g
处理方式：清洗、去筋膜/去肥油、切片、切丝、腌制、上浆/挂糊
保存方式：冷藏（保鲜层 0~4℃）
保存时长：3天

名称：鸡蛋
图标：🥚
分类：蛋奶类
默认单位：个
保存方式：阴凉通风处（常温）
保存时长：30天
\`\`\`

请生成10种常见中式烹饪食材。`.trim()} />
    </div>
  );
}
