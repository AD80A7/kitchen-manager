"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { createRecipe, updateRecipe } from "@/lib/actions/recipes";
import { RECIPE_CATEGORIES, RECIPE_TAG_GROUPS } from "@/lib/constants";
import { toast } from "sonner";
import { Plus, Trash2, GripVertical, ArrowLeft, Wand2, Camera, ChevronsUpDown, X, BookOpen } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import Link from "next/link";

const UNITS = ["个", "g", "ml", "根", "把", "颗", "块", "片", "只", "条", "勺", "小勺", "大勺", "适量"];

const STEP_PHASES = [
  { key: "食材预处理", label: "食材预处理", icon: "🥬", desc: "清洗、切配、腌制等准备" },
  { key: "调料预调", label: "调料预调", icon: "🧂", desc: "酱汁调配、腌料准备" },
  { key: "烹饪过程", label: "烹饪过程", icon: "🍳", desc: "开火操作步骤" },
  { key: "出锅收尾", label: "出锅收尾", icon: "🍽️", desc: "装盘、点缀、备注" },
];

type IngredientOption = { id: string; name: string; defaultUnit: string; preparationMethods: string | null };
type SeasoningOption = { id: string; name: string; icon: string; unit: string };

type Props = {
  ingredients: IngredientOption[];
  seasonings: SeasoningOption[];
  editRecipe?: {
    id: string; name: string; category: string; description: string | null;
    difficulty: number; totalTimeMinutes: number; servings: number; isFavorite: boolean;
    imageUrl: string | null;
    tags: string | null;
    ingredients: { ingredientId: string; quantity: number; unit: string; notes: string | null }[];
    steps: { stepOrder: number; phase: string; description: string; durationMinutes: number | null; tips: string | null }[];
    seasonings: { seasoningId: string; quantity: number; unit: string }[];
  } | null;
};

export function RecipeForm({ ingredients: ingOptions, seasonings: seaOptions, editRecipe }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [difficulty, setDifficulty] = useState(editRecipe?.difficulty || 3);
  const [category, setCategory] = useState(editRecipe?.category || "荤菜");
  const [recipeTags, setRecipeTags] = useState<string[]>(
    editRecipe?.tags ? JSON.parse(editRecipe.tags) : []
  );
  const [imageUrl, setImageUrl] = useState<string>(editRecipe?.imageUrl || "");
  const [ingOpen, setIngOpen] = useState<Record<number, boolean>>({});
  const [seaOpen, setSeaOpen] = useState<Record<number, boolean>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("图片不能超过 2MB"); return; }
    const reader = new FileReader();
    reader.onload = () => setImageUrl(reader.result as string);
    reader.readAsDataURL(file);
  }

  const [recipeIngredients, setRecipeIngredients] = useState<
    { ingredientId: string; quantity: number; unit: string; notes: string }[]
  >(editRecipe?.ingredients.map(({ ingredientId, quantity, unit, notes }) => ({ ingredientId, quantity, unit, notes: notes || "" }))
    || [{ ingredientId: "", quantity: 0, unit: "个", notes: "" }]);

  const [recipeSteps, setRecipeSteps] = useState<
    { stepOrder: number; phase: string; description: string; durationMinutes: number; tips: string }[]
  >(editRecipe?.steps.map(({ stepOrder, phase, description, durationMinutes, tips }) => ({ stepOrder, phase: phase || "烹饪过程", description, durationMinutes: durationMinutes || 0, tips: tips || "" }))
    || STEP_PHASES.flatMap((p) => [{ stepOrder: 1, phase: p.key, description: "", durationMinutes: 0, tips: "" }]));

  const [recipeSeasonings, setRecipeSeasonings] = useState<
    { seasoningId: string; quantity: number; unit: string }[]
  >(editRecipe?.seasonings.map(({ seasoningId, quantity, unit }) => ({ seasoningId, quantity, unit }))
    || [{ seasoningId: "", quantity: 0, unit: "勺" }]);

  function addIngredient() {
    setRecipeIngredients([...recipeIngredients, { ingredientId: "", quantity: 0, unit: "个", notes: "" }]);
  }

  function removeIngredient(index: number) {
    if (recipeIngredients.length <= 1) return;
    setRecipeIngredients(recipeIngredients.filter((_, i) => i !== index));
  }

  function addStep(phase: string) {
    const phaseSteps = recipeSteps.filter((s) => s.phase === phase);
    const nextOrder = phaseSteps.length > 0 ? Math.max(...phaseSteps.map((s) => s.stepOrder)) + 1 : 1;
    setRecipeSteps([...recipeSteps, { stepOrder: nextOrder, phase, description: "", durationMinutes: 0, tips: "" }]);
  }

  function generateStepsFromIngredients() {
    const methods = new Set<string>();
    recipeIngredients.forEach((ing) => {
      if (!ing.ingredientId) return;
      const opt = ingOptions.find((o) => o.id === ing.ingredientId);
      if (opt?.preparationMethods) {
        try { (JSON.parse(opt.preparationMethods) as string[]).forEach((m) => methods.add(m)); } catch {}
      }
    });
    if (methods.size === 0) { toast.error("所选食材没有处理方式"); return; }
    const otherSteps = recipeSteps.filter((s) => s.phase !== "食材预处理");
    const newSteps = Array.from(methods).map((desc, i) => ({
      stepOrder: i + 1, phase: "食材预处理", description: desc, durationMinutes: 0, tips: "",
    }));
    setRecipeSteps([...otherSteps, ...newSteps].sort((a, b) => {
      const pa = STEP_PHASES.findIndex((p) => p.key === a.phase);
      const pb = STEP_PHASES.findIndex((p) => p.key === b.phase);
      return pa - pb || a.stepOrder - b.stepOrder;
    }));
    toast.success(`已在「食材预处理」生成 ${newSteps.length} 个步骤`);
  }

  function removeStep(stepOrder: number, phase: string) {
    const remaining = recipeSteps.filter((s) => !(s.stepOrder === stepOrder && s.phase === phase));
    const phaseSteps = remaining.filter((s) => s.phase === phase);
    const reindexed = remaining.map((s) => s.phase === phase ? { ...s, stepOrder: phaseSteps.indexOf(s) + 1 } : s);
    if (phaseSteps.length === 0) reindexed.push({ stepOrder: 1, phase, description: "", durationMinutes: 0, tips: "" });
    setRecipeSteps(reindexed);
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
      imageUrl: imageUrl || undefined,
      tags: recipeTags.length > 0 ? JSON.stringify(recipeTags) : undefined,
    };

    const validIngredients = recipeIngredients.filter((i) => i.ingredientId);
    const validSteps = recipeSteps.filter((s) => s.description.trim());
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
      <PageHeader
        className="mb-6"
        icon={<Link href="/recipes"><Button variant="ghost" size="icon" className="h-9 w-9"><ArrowLeft className="h-5 w-5" /></Button></Link>}
        title={isEdit ? "编辑菜谱" : "新增菜谱"}
        description={isEdit ? editRecipe.name : "创建一道新的菜谱"}
        actions={<Button type="submit" disabled={loading}>{loading ? "保存中..." : "保存"}</Button>}
      />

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
                  {RECIPE_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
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
              <Label>标签</Label>
              <div className="space-y-2">
                {RECIPE_TAG_GROUPS.map((group) => (
                  <div key={group.key} className="flex items-start gap-2">
                    <span className="w-12 text-sm text-muted-foreground pt-1 flex items-center gap-1">{group.icon} {group.label}</span>
                    <div className="flex flex-wrap gap-1.5">
                      {group.options.map((tag) => {
                        const selected = recipeTags.includes(tag);
                        const isSingle = group.single;
                        return (
                          <Badge
                            key={tag}
                            variant={selected ? "default" : "outline"}
                            className="cursor-pointer text-xs"
                            onClick={() => {
                              if (isSingle) {
                                // 辣度组内单选：先移除同组其它，再切换当前
                                const groupOptions = group.options as readonly string[];
                                setRecipeTags((prev) => {
                                  const others = prev.filter((t) => !groupOptions.includes(t));
                                  return selected ? others : [...others, tag];
                                });
                              } else {
                                setRecipeTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]);
                              }
                            }}
                          >
                            {selected && <X className="h-3 w-3 mr-1" />}{tag}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="description">简介</Label>
              <Textarea id="description" name="description" defaultValue={editRecipe?.description || ""} placeholder="简单描述这道菜..." rows={2} />
            </div>
            <div className="grid gap-2">
              <Label>成品照片</Label>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              {imageUrl ? (
                <div className="relative group rounded-lg overflow-hidden border w-40 h-40">
                  <img src={imageUrl} alt="成品" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImageUrl("")}
                    className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <Button type="button" variant="outline" className="w-40 h-40 border-dashed" onClick={() => fileInputRef.current?.click()}>
                  <Camera className="h-8 w-8 text-muted-foreground" />
                </Button>
              )}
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
              <div key={idx} className="flex flex-wrap gap-2 items-start">
                <Popover open={ingOpen[idx]} onOpenChange={(o) => setIngOpen((p) => ({ ...p, [idx]: o }))}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" role="combobox" className="w-40 justify-between font-normal">
                      <span className="truncate">{ing.ingredientId ? ingOptions.find((o) => o.id === ing.ingredientId)?.name : "选择食材"}</span>
                      <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-56 p-0" align="start">
                    <Command>
                      <CommandInput placeholder="搜索食材..." />
                      <CommandList>
                        <CommandEmpty>无匹配</CommandEmpty>
                        <CommandGroup>
                          {ingOptions.map((o) => (
                            <CommandItem key={o.id} value={o.name} onSelect={() => {
                              const copy = [...recipeIngredients];
                              copy[idx].ingredientId = o.id;
                              copy[idx].unit = o.defaultUnit || "个";
                              copy[idx].notes = copy[idx].notes || (o.preparationMethods ? (JSON.parse(o.preparationMethods) as string[]).join("、") : "");
                              setRecipeIngredients(copy);
                              setIngOpen((p) => ({ ...p, [idx]: false }));
                            }}>
                              {o.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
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
              <div key={idx} className="flex flex-wrap gap-2 items-start">
                <Popover open={seaOpen[idx]} onOpenChange={(o) => setSeaOpen((p) => ({ ...p, [idx]: o }))}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" role="combobox" className="w-40 justify-between font-normal">
                      <span className="truncate">{sea.seasoningId ? seaOptions.find((o) => o.id === sea.seasoningId)?.icon + " " + seaOptions.find((o) => o.id === sea.seasoningId)?.name : "选择调料"}</span>
                      <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-56 p-0" align="start">
                    <Command>
                      <CommandInput placeholder="搜索调料..." />
                      <CommandList>
                        <CommandEmpty>无匹配</CommandEmpty>
                        <CommandGroup>
                          {seaOptions.map((o) => (
                            <CommandItem key={o.id} value={o.name} onSelect={() => {
                              const copy = [...recipeSeasonings];
                              copy[idx].seasoningId = o.id;
                              copy[idx].unit = o.unit || "勺";
                              setRecipeSeasonings(copy);
                              setSeaOpen((p) => ({ ...p, [idx]: false }));
                            }}>
                              {o.icon} {o.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                <Input className="w-20" type="number" min={0} step={0.1} placeholder="用量" value={sea.quantity || ""} onChange={(e) => { const copy = [...recipeSeasonings]; copy[idx].quantity = parseFloat(e.target.value) || 0; setRecipeSeasonings(copy); }} />
                <Select value={sea.unit} onValueChange={(v) => { const copy = [...recipeSeasonings]; copy[idx].unit = v; setRecipeSeasonings(copy); }}>
                  <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["勺", "小勺", "大勺", "g", "ml", "适量", "少许", "块", "片"].map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button type="button" variant="ghost" size="icon" onClick={() => removeSeasoning(idx)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Steps: 4 phases */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">步骤</CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={generateStepsFromIngredients}><Wand2 className="h-3 w-3 mr-1" />从食材生成</Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {STEP_PHASES.map((phase) => {
              const phaseSteps = recipeSteps.filter((s) => s.phase === phase.key).sort((a, b) => a.stepOrder - b.stepOrder);
              return (
                <div key={phase.key} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-medium flex items-center gap-1.5">
                        <span>{phase.icon}</span> {phase.label}
                      </h3>
                      <p className="text-xs text-muted-foreground">{phase.desc}</p>
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={() => addStep(phase.key)}>
                      <Plus className="h-3 w-3 mr-1" />添加
                    </Button>
                  </div>
                  {phaseSteps.filter((s) => s.description.trim()).length === 0 && phaseSteps.length <= 1 && !phaseSteps[0]?.description.trim() ? (
                    <p className="text-sm text-muted-foreground py-2">此阶段暂无步骤</p>
                  ) : (
                    <div className="space-y-3">
                      {phaseSteps.map((step) => (
                        <div key={`${phase.key}-${step.stepOrder}`} className="flex flex-wrap gap-2 items-start">
                          <div className="flex items-center gap-1 pt-2 min-w-[36px]">
                            <GripVertical className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium w-5 text-center">{step.stepOrder}</span>
                          </div>
                          <div className="flex-1 space-y-1">
                            <Input
                              placeholder={`${phase.label} ${step.stepOrder}...`}
                              value={step.description}
                              onChange={(e) => {
                                const copy = recipeSteps.map((s) =>
                                  s.phase === phase.key && s.stepOrder === step.stepOrder ? { ...s, description: e.target.value } : s
                                );
                                setRecipeSteps(copy);
                              }}
                            />
                            <div className="flex gap-2 items-center">
                              <Input className="w-20" type="number" min={0} placeholder="耗时" value={step.durationMinutes || ""}
                                onChange={(e) => {
                                  const copy = recipeSteps.map((s) =>
                                    s.phase === phase.key && s.stepOrder === step.stepOrder ? { ...s, durationMinutes: parseInt(e.target.value) || 0 } : s
                                  );
                                  setRecipeSteps(copy);
                                }}
                              />
                              <span className="text-xs text-muted-foreground whitespace-nowrap">分钟</span>
                              <Input className="flex-1" placeholder={phase.key === "出锅收尾" ? "装盘方式、备注、小贴士..." : "小贴士"} value={step.tips}
                                onChange={(e) => {
                                  const copy = recipeSteps.map((s) =>
                                    s.phase === phase.key && s.stepOrder === step.stepOrder ? { ...s, tips: e.target.value } : s
                                  );
                                  setRecipeSteps(copy);
                                }}
                              />
                            </div>
                          </div>
                          <Button type="button" variant="ghost" size="icon" className="mt-2"
                            onClick={() => removeStep(step.stepOrder, phase.key)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
