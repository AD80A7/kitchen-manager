"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createRecipe, updateRecipe } from "@/lib/actions/recipes";
import { toast } from "sonner";
import { Plus, Trash2, GripVertical, ArrowLeft } from "lucide-react";
import Link from "next/link";

const CATEGORIES = ["红烧", "凉拌", "汤羹", "清炒", "蒸", "炖", "煎炸", "主食", "甜品"];
const UNITS = ["个", "g", "ml", "根", "把", "颗", "块", "片", "只", "条", "勺", "小勺", "大勺", "适量"];

type IngredientOption = { id: string; name: string; defaultUnit: string };
type SeasoningOption = { id: string; name: string; icon: string; unit: string };

type Props = {
  ingredients: IngredientOption[];
  seasonings: SeasoningOption[];
  editRecipe?: {
    id: string; name: string; category: string; description: string | null;
    difficulty: number; totalTimeMinutes: number; servings: number; isFavorite: boolean;
    ingredients: { ingredientId: string; quantity: number; unit: string; notes: string | null }[];
    steps: { stepOrder: number; description: string; durationMinutes: number | null; tips: string | null }[];
    seasonings: { seasoningId: string; quantity: number; unit: string }[];
  } | null;
};

export function RecipeForm({ ingredients: ingOptions, seasonings: seaOptions, editRecipe }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [difficulty, setDifficulty] = useState(editRecipe?.difficulty || 3);
  const [category, setCategory] = useState(editRecipe?.category || "清炒");

  const [recipeIngredients, setRecipeIngredients] = useState<
    { ingredientId: string; quantity: number; unit: string; notes: string }[]
  >(editRecipe?.ingredients.map((i) => ({ ...i, notes: i.notes || "" })) || [{ ingredientId: "", quantity: 0, unit: "个", notes: "" }]);

  const [recipeSteps, setRecipeSteps] = useState<
    { stepOrder: number; description: string; durationMinutes: number; tips: string }[]
  >(editRecipe?.steps.map((s) => ({ ...s, durationMinutes: s.durationMinutes || 0, tips: s.tips || "" })) || [{ stepOrder: 1, description: "", durationMinutes: 0, tips: "" }]);

  const [recipeSeasonings, setRecipeSeasonings] = useState<
    { seasoningId: string; quantity: number; unit: string }[]
  >(editRecipe?.seasonings || [{ seasoningId: "", quantity: 0, unit: "勺" }]);

  function addIngredient() {
    setRecipeIngredients([...recipeIngredients, { ingredientId: "", quantity: 0, unit: "个", notes: "" }]);
  }

  function removeIngredient(index: number) {
    if (recipeIngredients.length <= 1) return;
    setRecipeIngredients(recipeIngredients.filter((_, i) => i !== index));
  }

  function addStep() {
    setRecipeSteps([...recipeSteps, { stepOrder: recipeSteps.length + 1, description: "", durationMinutes: 0, tips: "" }]);
  }

  function removeStep(index: number) {
    if (recipeSteps.length <= 1) return;
    setRecipeSteps(recipeSteps.filter((_, i) => i !== index).map((s, i) => ({ ...s, stepOrder: i + 1 })));
  }

  function addSeasoning() {
    setRecipeSeasonings([...recipeSeasonings, { seasoningId: "", quantity: 0, unit: "勺" }]);
  }

  function removeSeasoning(index: number) {
    if (recipeSeasonings.length <= 1) return;
    setRecipeSeasonings(recipeSeasonings.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const data = {
      name: formData.get("name") as string,
      category,
      description: (formData.get("description") as string) || undefined,
      difficulty,
      totalTimeMinutes: parseInt(formData.get("totalTimeMinutes") as string) || 30,
      servings: parseInt(formData.get("servings") as string) || 2,
      isFavorite: editRecipe?.isFavorite || false,
    };

    const validIngredients = recipeIngredients.filter((i) => i.ingredientId);
    const validSteps = recipeSteps.filter((s) => s.description.trim()).map((s, i) => ({ ...s, stepOrder: i + 1 }));
    const validSeasonings = recipeSeasonings.filter((s) => s.seasoningId);

    if (!data.name.trim()) { toast.error("请输入菜名"); return; }
    if (validIngredients.length === 0) { toast.error("请至少选择一种食材"); return; }
    if (validSteps.length === 0) { toast.error("请至少填写一个步骤"); return; }

    setLoading(true);
    try {
      if (editRecipe) {
        await updateRecipe(editRecipe.id, data, validIngredients, validSteps, validSeasonings);
        toast.success("已更新");
        router.push(`/recipes/${editRecipe.id}`);
      } else {
        const recipe = await createRecipe(data, validIngredients, validSteps, validSeasonings);
        toast.success("已创建");
        router.push(`/recipes/${recipe.id}`);
      }
    } catch { toast.error("操作失败"); setLoading(false); }
  }

  const isEdit = !!editRecipe;

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex items-center gap-4 mb-6">
        <Link href={isEdit ? `/recipes/${editRecipe.id}` : "/recipes"}>
          <Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{isEdit ? "编辑菜谱" : "新增菜谱"}</h1>
          <p className="text-muted-foreground">{isEdit ? editRecipe.name : "创建一道新的菜谱"}</p>
        </div>
        <Button type="submit" disabled={loading}>{loading ? "保存中..." : "保存"}</Button>
      </div>

      <div className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader><CardTitle className="text-lg">基本信息</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="name">菜名 *</Label>
              <Input id="name" name="name" required defaultValue={editRecipe?.name} placeholder="菜名" />
            </div>
            <div className="grid gap-2">
              <Label>分类</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>难度（{difficulty}）</Label>
              <Slider value={[difficulty]} onValueChange={([v]) => setDifficulty(v)} min={1} max={5} step={1} />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>超简单</span><span>复杂</span>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="totalTimeMinutes">总耗时（分钟）</Label>
              <Input id="totalTimeMinutes" name="totalTimeMinutes" type="number" min={1} defaultValue={editRecipe?.totalTimeMinutes || 30} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="servings">份量（几人份）</Label>
              <Input id="servings" name="servings" type="number" min={1} defaultValue={editRecipe?.servings || 2} />
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="description">简介</Label>
              <Textarea id="description" name="description" defaultValue={editRecipe?.description || ""} placeholder="简单描述这道菜..." rows={2} />
            </div>
          </CardContent>
        </Card>

        {/* Ingredients */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">食材清单</CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={addIngredient}><Plus className="h-3 w-3 mr-1" />添加食材</Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {recipeIngredients.map((ing, idx) => (
              <div key={idx} className="flex gap-2 items-start">
                <Select
                  value={ing.ingredientId}
                  onValueChange={(v) => { const copy = [...recipeIngredients]; copy[idx].ingredientId = v; copy[idx].unit = ingOptions.find((o) => o.id === v)?.defaultUnit || "个"; setRecipeIngredients(copy); }}
                >
                  <SelectTrigger className="w-40"><SelectValue placeholder="选择食材" /></SelectTrigger>
                  <SelectContent>
                    {ingOptions.map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Input
                  className="w-20" type="number" min={0} step={0.1} placeholder="用量"
                  value={ing.quantity || ""} onChange={(e) => { const copy = [...recipeIngredients]; copy[idx].quantity = parseFloat(e.target.value) || 0; setRecipeIngredients(copy); }}
                />
                <Select value={ing.unit} onValueChange={(v) => { const copy = [...recipeIngredients]; copy[idx].unit = v; setRecipeIngredients(copy); }}>
                  <SelectTrigger className="w-20"><SelectValue /></SelectTrigger>
                  <SelectContent>{UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
                </Select>
                <Input className="flex-1" placeholder="备注（如切丝）" value={ing.notes} onChange={(e) => { const copy = [...recipeIngredients]; copy[idx].notes = e.target.value; setRecipeIngredients(copy); }} />
                <Button type="button" variant="ghost" size="icon" onClick={() => removeIngredient(idx)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Seasonings */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">调料</CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={addSeasoning}><Plus className="h-3 w-3 mr-1" />添加调料</Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {recipeSeasonings.map((sea, idx) => (
              <div key={idx} className="flex gap-2 items-start">
                <Select value={sea.seasoningId} onValueChange={(v) => { const copy = [...recipeSeasonings]; copy[idx].seasoningId = v; setRecipeSeasonings(copy); }}>
                  <SelectTrigger className="w-40"><SelectValue placeholder="选择调料" /></SelectTrigger>
                  <SelectContent>
                    {seaOptions.map((o) => <SelectItem key={o.id} value={o.id}>{o.icon} {o.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Input className="w-20" type="number" min={0} step={0.1} placeholder="用量" value={sea.quantity || ""} onChange={(e) => { const copy = [...recipeSeasonings]; copy[idx].quantity = parseFloat(e.target.value) || 0; setRecipeSeasonings(copy); }} />
                <Select value={sea.unit} onValueChange={(v) => { const copy = [...recipeSeasonings]; copy[idx].unit = v; setRecipeSeasonings(copy); }}>
                  <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["勺", "小勺", "大勺", "g", "ml", "适量", "少许"].map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button type="button" variant="ghost" size="icon" onClick={() => removeSeasoning(idx)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Steps */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">步骤</CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={addStep}><Plus className="h-3 w-3 mr-1" />添加步骤</Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {recipeSteps.map((step, idx) => (
              <div key={idx} className="flex gap-2 items-start">
                <div className="flex items-center gap-1 pt-2 min-w-[40px]">
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium w-6 text-center">{idx + 1}</span>
                </div>
                <div className="flex-1 space-y-1">
                  <Input
                    placeholder={`第${idx + 1}步描述...`}
                    value={step.description} onChange={(e) => { const copy = [...recipeSteps]; copy[idx].description = e.target.value; setRecipeSteps(copy); }}
                  />
                  <div className="flex gap-2">
                    <Input className="w-24" type="number" min={0} placeholder="耗时(分)" value={step.durationMinutes || ""} onChange={(e) => { const copy = [...recipeSteps]; copy[idx].durationMinutes = parseInt(e.target.value) || 0; setRecipeSteps(copy); }} />
                    <Input className="flex-1" placeholder="小贴士" value={step.tips} onChange={(e) => { const copy = [...recipeSteps]; copy[idx].tips = e.target.value; setRecipeSteps(copy); }} />
                  </div>
                </div>
                <Button type="button" variant="ghost" size="icon" className="mt-2" onClick={() => removeStep(idx)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
