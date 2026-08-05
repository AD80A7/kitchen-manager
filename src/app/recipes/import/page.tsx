"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Upload, BookOpen } from "lucide-react";
import { toast } from "sonner";
import { directImportRecipe } from "@/lib/actions/recipes";
import { getAllIngredientNames } from "@/lib/actions/ingredients";
import { getAllSeasoningNames } from "@/lib/actions/seasonings";
import { AiPromptSection } from "@/components/kitchen/AiPromptSection";
import { RECIPE_CATEGORIES, normalizeRecipeTag } from "@/lib/constants";
import { PageHeader } from "@/components/layout/PageHeader";

export default function ImportRecipePage() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [ingNames, setIngNames] = useState<string[]>([]);
  const [seaNames, setSeaNames] = useState<string[]>([]);

  useEffect(() => {
    getAllIngredientNames().then(setIngNames);
    getAllSeasoningNames().then(setSeaNames);
  }, []);

  function parseOneRecipe(block: string): any | null {
    const lines = block.split("\n");
    const result: any = { ingredients: [], seasonings: [], steps: [], tips: "" };
    let inSteps = false;
    let currentPhase = "烹饪过程";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      if (trimmed.startsWith("菜名：") || trimmed.startsWith("菜名:"))
        result.name = trimmed.replace(/菜名[：:]\s*/, "");
      else if (trimmed.startsWith("分类：") || trimmed.startsWith("分类:"))
        result.category = trimmed.replace(/分类[：:]\s*/, "");
      else if (trimmed.startsWith("难度：") || trimmed.startsWith("难度:"))
        result.difficulty = parseInt(trimmed.replace(/难度[：:]\s*/, "")) || 3;
      else if (trimmed.startsWith("耗时：") || trimmed.startsWith("耗时:"))
        result.totalTimeMinutes = parseInt(trimmed.replace(/耗时[：:]\s*/, "")) || 30;
      else if (trimmed.startsWith("份量：") || trimmed.startsWith("份量:"))
        result.servings = parseInt(trimmed.replace(/份量[：:]\s*/, "")) || 2;
      else if (trimmed.startsWith("标签：") || trimmed.startsWith("标签:")) {
        const raw = trimmed.replace(/标签[：:]\s*/, "");
        // 按顿号/逗号/斜杠拆分（不含空格，标签内可能有 emoji + 空格），归一化为标准 emoji 标签
        const parts = raw.split(/[,，、/]+/).map((s: string) => s.trim()).filter(Boolean);
        const tags = parts.map((p: string) => normalizeRecipeTag(p)).filter((t): t is string => !!t);
        result.tags = tags.join("、");
      }
      else if (trimmed.startsWith("简介：") || trimmed.startsWith("简介:"))
        result.description = trimmed.replace(/简介[：:]\s*/, "");
      else if (trimmed.startsWith("食材：") || trimmed.startsWith("食材:")) {
        const raw = trimmed.replace(/食材[：:]\s*/, "");
        result.ingredients = raw.split(/[,，]/).map((s: string) => s.trim()).filter(Boolean)
          .map((part: string) => {
            const m = part.match(/^(.+?)\s+(\d+\.?\d*)\s*(.+)$/);
            if (m) return { name: m[1], quantity: parseFloat(m[2]), unit: m[3] };
            const nm = part.match(/^(.+?)\s+(少许|适量)$/);
            if (nm) return { name: nm[1], quantity: 0, unit: nm[2] };
            return { name: part, quantity: 0, unit: "个" };
          });
      }
      else if (trimmed.startsWith("调料：") || trimmed.startsWith("调料:")) {
        const raw = trimmed.replace(/调料[：:]\s*/, "");
        result.seasonings = raw.split(/[,，]/).map((s: string) => s.trim()).filter(Boolean)
          .map((part: string) => {
            const m = part.match(/^(.+?)\s+(\d+\.?\d*)\s*(.+)$/);
            if (m) return { name: m[1], quantity: parseFloat(m[2]), unit: m[3] };
            const nm = part.match(/^(.+?)\s+(少许|适量)$/);
            if (nm) return { name: nm[1], quantity: 0, unit: nm[2] };
            return { name: part, quantity: 0, unit: "勺" };
          });
      }
      else if (trimmed.startsWith("步骤：") || trimmed.startsWith("步骤:")) { inSteps = true; currentPhase = "烹饪过程"; }
      else if (trimmed === "食材预处理：" || trimmed === "食材预处理:" || trimmed === "食材预处理") currentPhase = "食材预处理";
      else if (trimmed === "调料预调：" || trimmed === "调料预调:" || trimmed === "调料预调") currentPhase = "调料预调";
      else if (trimmed === "烹饪过程：" || trimmed === "烹饪过程:" || trimmed === "烹饪过程") currentPhase = "烹饪过程";
      else if (trimmed === "出锅收尾：" || trimmed === "出锅收尾:" || trimmed === "出锅收尾") currentPhase = "出锅收尾";
      else if (trimmed.startsWith("小贴士：") || trimmed.startsWith("小贴士:")) { result.tips = trimmed.replace(/小贴士[：:]\s*/, ""); inSteps = false; }
      else if (inSteps) {
        const m = trimmed.match(/^(\d+)[.、．]\s*(.+)/);
        if (m) {
          const dm = m[2].match(/^(.+?)（(\d+)分钟）$/);
          if (dm) result.steps.push({ phase: currentPhase, description: dm[1], durationMinutes: parseInt(dm[2]) });
          else result.steps.push({ phase: currentPhase, description: m[2], durationMinutes: 0 });
        }
      }
    }
    return result.name ? result : null;
  }

  function parseText() {
    if (!text.trim()) { toast.error("请粘贴内容"); return; }
    const blocks = text.split(/\n\s*(?:---+|===+)\s*\n/).filter(b => b.trim());
    const results = blocks.map(parseOneRecipe).filter(Boolean);
    if (results.length === 0) { toast.error("未能解析到菜谱"); return; }
    setParsed(results);
    toast.success(`解析到 ${results.length} 道菜谱`);
  }

  async function handleImportAll() {
    if (!parsed?.length) return;
    const unknownIngs = new Set<string>();
    const unknownSeas = new Set<string>();
    for (const r of parsed) {
      for (const ing of r.ingredients) if (ing.name && !ingNames.includes(ing.name)) unknownIngs.add(ing.name);
      for (const sea of r.seasonings) if (sea.name && !seaNames.includes(sea.name)) unknownSeas.add(sea.name);
    }
    if (unknownIngs.size > 0 || unknownSeas.size > 0) {
      const msgs: string[] = [];
      if (unknownIngs.size > 0) msgs.push(`未知食材：${[...unknownIngs].join("、")}（将自动创建）`);
      if (unknownSeas.size > 0) msgs.push(`未知调料：${[...unknownSeas].join("、")}（将自动创建）`);
      if (!confirm(`${msgs.join("\n")}\n\n建议先在食材/调料管理中补全这些条目。\n确定继续导入吗？`)) return;
    }
    setLoading(true);
    try {
      for (const r of parsed) await directImportRecipe(r);
      toast.success(`已导入 ${parsed.length} 道菜谱`);
      router.push("/recipes");
    } catch { toast.error("导入失败"); }
    finally { setLoading(false); }
  }

  const promptText = `请严格按照以下格式生成菜谱，多道菜用一行「---」分隔。

⚠️ 约束：
- 食材名称必须和系统已有食材完全一致（一字不差）${ingNames.length > 0 ? `，已有食材：${ingNames.join("、")}` : "（食材库为空）"}
- 调料名称必须和系统已有调料完全一致（一字不差）${seaNames.length > 0 ? `，已有调料：${seaNames.join("、")}` : "（调料库为空）"}
- ⚠️ 严格校验分类：食材只能出现在「食材：」行，调料只能出现在「调料：」行，逐条检查绝不能混。食材是食材类（肉/菜/蛋/豆/主食等），调料是调料类（酱油/醋/油/香料/粉末等）。若某名称是调料（如生抽、老抽、料酒、冰糖、八角），必须放「调料：」；若是食材（如五花肉、青菜、鸡蛋、鱼），必须放「食材：」。绝不能把调料写进食材、也不能把食材写进调料
- 用量必须明确数字+单位（500 g、2 勺、3 g），严禁「少许」「适量」
- 不在列表中的食材/调料，必须先在菜谱正文里正常引用，然后在所有菜谱结束后（--- 分隔线之后）按「食材导入格式」或「调料导入格式」附上新增条目，见下方「新增食材/调料格式」
- 分类只能从这 8 个中选一个：${RECIPE_CATEGORIES.join("、")}
- 标签从这 4 类中选择：辣度组（🫑 不辣/🌶️ 微辣/🌶️🌶️ 中辣/🌶️🌶️🌶️ 辣/🌶️🌶️🌶️🌶️ 很辣）单选一个；🔥 热门、👍 推荐、⭐ 招牌按需勾选，可多选。标签必须带 emoji，用顿号「、」分隔

格式：
\`\`\`
菜名：<名称>
分类：<荤菜/素菜/荤素搭配/汤羹/主食/凉菜/小吃点心/饮品>
难度：<1-5>
耗时：<数字>分钟
份量：<数字>人份
标签：<🌶️🌶️ 中辣、🔥 热门、⭐ 招牌>（辣度单选，热门/推荐/招牌可多选，必须带 emoji）
简介：<一句话>
食材：<名称 数字 单位，多组逗号分隔>
调料：<名称 数字 单位，多组逗号分隔>
步骤：
食材预处理：
1. <描述>（<数字>分钟）
调料预调：
1. <描述>
烹饪过程：
1. <描述>（<数字>分钟）
出锅收尾：
1. <描述>（<数字>分钟）
小贴士：<可选>
\`\`\`

示例（2道菜用---分隔，可直接导入）：
\`\`\`
菜名：红烧肉
分类：荤菜
难度：3
耗时：90分钟
份量：4人份
标签：🌶️🌶️ 中辣、🔥 热门、⭐ 招牌
简介：肥而不腻的经典下饭菜
食材：五花肉 500 g，葱 3 根，姜 1 块，八角 2 个
调料：生抽 2 勺，老抽 1 勺，冰糖 20 g，料酒 1 勺，盐 3 g
步骤：
食材预处理：
1. 五花肉切块（3分钟）
2. 冷水焯水去浮沫（5分钟）
3. 葱切段姜切片
调料预调：
1. 生抽老抽混合
烹饪过程：
1. 热锅少油下冰糖炒糖色（3分钟）
2. 下五花肉翻炒上色（2分钟）
3. 加葱姜八角炒香倒调料加水（1分钟）
4. 大火烧开转小火炖40分钟（40分钟）
出锅收尾：
1. 大火收汁至浓稠（5分钟）
小贴士：焯水加料酒去腥

---

菜名：清炒时蔬
分类：素菜
难度：1
耗时：10分钟
份量：2人份
标签：🫑 不辣、👍 推荐
食材：青菜 300 g，蒜 3 瓣
调料：盐 2 g，生抽 1 勺
步骤：
食材预处理：
1. 青菜洗净沥干切段（2分钟）
2. 蒜切片
烹饪过程：
1. 热锅凉油下蒜片爆香（1分钟）
2. 下青菜大火快炒（2分钟）
3. 加盐生抽炒匀（1分钟）
出锅收尾：
1. 关火装盘
\`\`\`

新增食材/调料格式（不在列表中的条目，在全部菜谱结束后附上，空行分隔）：
\`\`\`
名称：<食材名>
图标：<emoji>
分类：<畜肉类/禽肉类/水产类/蛋奶类/叶菜类/根茎类/茄果类/瓜类/豆类（鲜）/豆制品/干货菌菇/主食谷物/香辛辅料/水果类>
默认单位：<g/个/根/把/颗>
处理方式：<清洗、去皮、切片、焯水、腌制...>

名称：<调料名>
图标：<emoji>
分类：<基础调味类/增香提味类/上色调色类/去腥增香类（干香料）/去腥增香类（粉末）/辅助加工类>
品牌：<可选>
来源：<可选>
功能说明：<一句话>
单位：<瓶/袋/罐/g/ml>
\`\`\`

请生成3道中式家常菜。`;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        icon={<Link href="/recipes"><Button variant="ghost" size="icon" className="h-9 w-9"><ArrowLeft className="h-5 w-5" /></Button></Link>}
        title="导入菜谱"
        description="粘贴格式化文本，自动解析菜谱信息"
      />

      <Card>
        <CardHeader><CardTitle className="text-lg">粘贴菜谱文本</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground space-y-1 mb-2">
            <p>支持格式（多道菜谱用 <code className="bg-muted px-1 rounded">---</code> 分隔）：</p>
            <code className="text-xs block bg-muted p-2 rounded">
              菜名：红烧肉<br/>
              分类：荤菜<br/>
              难度：3<br/>
              耗时：90分钟<br/>
              份量：4人份<br/>
              标签：🌶️🌶️ 中辣、🔥 热门、⭐ 招牌<br/>
              食材：五花肉 500 g，葱 2 根<br/>
              调料：生抽 2 勺，老抽 1 勺<br/>
              步骤：<br/>
              食材预处理：<br/>
              1. 五花肉切块焯水（5分钟）<br/>
              调料预调：<br/>
              1. 生抽老抽混合<br/>
              烹饪过程：<br/>
              1. 炒糖色上色（3分钟）<br/>
              出锅收尾：<br/>
              1. 大火收汁（5分钟）<br/>
              小贴士：撒葱花装盘
            </code>
          </div>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="在此粘贴菜谱文本..." className="min-h-[300px] font-mono text-sm" />
          <Button onClick={parseText} className="w-full"><Upload className="h-4 w-4 mr-2" />解析菜谱</Button>
        </CardContent>
      </Card>

      {parsed && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">解析结果（{parsed.length} 道菜谱）</CardTitle>
            <div className="flex gap-2">
              <Button onClick={handleImportAll} disabled={loading}>{loading ? "导入中..." : `全部导入（${parsed.length}道）`}</Button>
              <Button variant="outline" onClick={() => { setParsed(null); setText(""); }}>重新粘贴</Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {parsed.map((recipe, ri) => (
              <details key={ri} className="border rounded-lg">
                <summary className="p-3 cursor-pointer hover:bg-muted/50 font-medium text-sm">
                  {ri + 1}. {recipe.name}
                  <span className="text-muted-foreground font-normal ml-2">
                    {recipe.category} · {recipe.difficulty}/5 · {recipe.totalTimeMinutes}分钟 · {recipe.steps.length}步
                  </span>
                </summary>
                <div className="px-4 pb-4 space-y-3 text-sm border-t pt-3">
                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-muted-foreground">
                    <span>分类: {recipe.category || "未识别"}</span>
                    <span>难度: {recipe.difficulty}/5</span>
                    <span>耗时: {recipe.totalTimeMinutes}分钟</span>
                    <span>份量: {recipe.servings}人份</span>
                  </div>
                  {recipe.ingredients.length > 0 && (
                    <div><Label>食材</Label>
                      <ul className="list-disc list-inside text-muted-foreground">
                        {recipe.ingredients.map((i: any, idx: number) => (
                          <li key={idx}>{i.name} {i.quantity} {i.unit}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {recipe.seasonings.length > 0 && (
                    <div><Label>调料</Label>
                      <ul className="list-disc list-inside text-muted-foreground">
                        {recipe.seasonings.map((s: any, idx: number) => (
                          <li key={idx}>{s.name} {s.quantity} {s.unit}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div>
                    <Label>步骤（{recipe.steps.length}步）</Label>
                    {["食材预处理", "调料预调", "烹饪过程", "出锅收尾"].map((phase) => {
                      const phaseSteps = recipe.steps.filter((s: any) => s.phase === phase);
                      if (phaseSteps.length === 0) return null;
                      return (
                        <div key={phase} className="mt-1">
                          <span className="text-xs font-medium text-muted-foreground">{phase}：</span>
                          {phaseSteps.map((s: any, idx: number) => (
                            <span key={idx} className="text-muted-foreground">{idx > 0 ? " → " : ""}{s.description}{s.durationMinutes > 0 ? `（${s.durationMinutes}分钟）` : ""}</span>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </details>
            ))}
          </CardContent>
        </Card>
      )}

      <AiPromptSection title="AI 菜谱生成提示词" prompt={promptText} />
    </div>
  );
}
