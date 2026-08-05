"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Upload, CookingPot } from "lucide-react";
import { toast } from "sonner";
import { batchImportKitchenware } from "@/lib/actions/kitchenware";
import { KITCHENWARE_CATEGORIES } from "@/lib/constants";
import { PageHeader } from "@/components/layout/PageHeader";

export default function ImportKitchenwarePage() {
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
          item.icon = trimmed.replace(/图标[：:]\s*/, "") || "🔧";
        } else if (trimmed.startsWith("分类：") || trimmed.startsWith("分类:")) {
          const cat = trimmed.replace(/分类[：:]\s*/, "");
          item.category = (KITCHENWARE_CATEGORIES as readonly string[]).includes(cat) ? cat : "辅助工具类（烹饪操作）";
        } else if (trimmed.startsWith("单位：") || trimmed.startsWith("单位:")) {
          item.unit = trimmed.replace(/单位[：:]\s*/, "") || "个";
        } else if (trimmed.startsWith("个数：") || trimmed.startsWith("个数:")) {
          item.remainingQuantity = parseInt(trimmed.replace(/个数[：:]\s*/, "")) || 1;
        } else if (trimmed.startsWith("用途：") || trimmed.startsWith("用途:")) {
          item.description = trimmed.replace(/用途[：:]\s*/, "");
        } else if (trimmed.startsWith("备注：") || trimmed.startsWith("备注:")) {
          item.notes = trimmed.replace(/备注[：:]\s*/, "");
        }
      }

      if (item.name) items.push(item);
    }

    if (items.length === 0) { toast.error("未能解析到厨房用品，请检查格式"); return; }
    setParsed(items);
    toast.success(`解析到 ${items.length} 个用品`);
  }

  async function handleImport() {
    if (!parsed || parsed.length === 0) return;
    setLoading(true);
    try {
      const result = await batchImportKitchenware(parsed);
      toast.success(`已导入 ${result.imported} 个用品${result.skipped > 0 ? `，跳过 ${result.skipped} 个` : ""}`);
      router.push("/kitchenware");
    } catch { toast.error("导入失败"); }
    finally { setLoading(false); }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        icon={<Link href="/kitchenware"><Button variant="ghost" size="icon" className="h-9 w-9"><ArrowLeft className="h-5 w-5" /></Button></Link>}
        title="导入厨房用品"
        description="粘贴格式化文本，批量导入厨房用品"
      />

      <Card>
        <CardHeader><CardTitle className="text-lg">粘贴用品文本</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground space-y-1 mb-2">
            <p>每行一个字段，空行分隔不同用品：</p>
            <code className="text-xs block bg-muted p-2 rounded whitespace-pre">
              名称：炒锅{"\n"}
              图标：🍳{"\n"}
              分类：锅具类{"\n"}
              单位：个{"\n"}
              个数：1{"\n"}
              用途：日常炒菜用不粘锅{"\n"}
              备注：32cm口径{"\n\n"}
              名称：菜刀{"\n"}
              图标：🔪{"\n"}
              分类：刀具类{"\n"}
              单位：把{"\n"}
              个数：2{"\n"}
              用途：切菜切肉{"\n\n"}
              名称：砧板{"\n"}
              图标：🪣{"\n"}
              分类：砧板/案板类{"\n"}
              单位：个{"\n"}
              个数：1{"\n"}
              用途：切菜用木砧板
            </code>
          </div>
          <Textarea
            value={text}
            onChange={(e) => { setText(e.target.value); setParsed(null); }}
            placeholder="在此粘贴用品文本..."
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
            <CardTitle className="text-lg">解析结果（{parsed.length} 个用品）</CardTitle>
            <Button onClick={handleImport} disabled={loading}>
              {loading ? "导入中..." : "确认导入"}
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {parsed.map((item, idx) => (
              <div key={idx} className="border rounded-lg p-3 text-sm space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-lg">{item.icon || "🔧"}</span>
                  <span className="font-medium">{item.name}</span>
                  <span className="text-xs bg-muted px-2 py-0.5 rounded">{item.category}</span>
                  <span className="text-xs text-muted-foreground">
                    {item.remainingQuantity || 1} {item.unit || "个"}
                  </span>
                </div>
                {item.description && <div className="text-muted-foreground">用途: {item.description}</div>}
                {item.notes && <div className="text-muted-foreground">备注: {item.notes}</div>}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
