"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Pencil, Trash2, Star, Upload, ChevronDown, ChevronRight, X, Eye, BookOpen } from "lucide-react";
import { deleteRecipe, toggleFavorite } from "@/lib/actions/recipes";
import { RECIPE_FILTER_CATEGORIES, RECIPE_CATEGORY_COLORS, DIFFICULTY_MAP, DIFFICULTY_COLORS } from "@/lib/constants";
import { PageHeader } from "@/components/layout/PageHeader";
import { toast } from "sonner";

type IngredientRef = { ingredient: { id: string; name: string }; quantity: number; unit: string };
type StepRef = { stepOrder: number; description: string };
type RecipeItem = {
  id: string; name: string; category: string; difficulty: number;
  totalTimeMinutes: number; servings: number; isFavorite: boolean;
  ingredients: IngredientRef[]; steps: StepRef[]; imageUrl: string | null; tags: string | null;
};

type Props = { recipes: RecipeItem[]; initialCategory?: string };

export function RecipeListClient({ recipes, initialCategory }: Props) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(initialCategory || "全部");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = recipes.filter((r) => {
    if (categoryFilter !== "全部" && r.category !== categoryFilter) return false;
    if (search && !r.name.includes(search)) return false;
    return true;
  });

  async function handleDelete() {
    if (!deleteId) return;
    try { await deleteRecipe(deleteId); toast.success("已删除"); }
    catch { toast.error("删除失败"); }
    finally { setDeleteId(null); }
  }

  async function handleToggleFavorite(id: string, current: boolean) {
    try {
      await toggleFavorite(id, current);
      toast.success(current ? "已取消收藏" : "已收藏");
    } catch { toast.error("操作失败"); }
  }

  return (
    <>
      <PageHeader
        icon={<BookOpen className="h-6 w-6 text-red-500" />}
        title="菜谱管理"
        description={`共 ${recipes.length} 道菜谱 · 点击名称展开详情`}
        actions={
          <>
            <Link href="/recipes/import">
              <Button variant="outline" size="sm"><Upload className="h-4 w-4 mr-2" /><span className="hidden sm:inline">导入菜谱</span></Button>
            </Link>
            <Link href="/recipes/new">
              <Button size="sm"><Plus className="h-4 w-4 mr-2" /><span className="hidden sm:inline">新增菜谱</span></Button>
            </Link>
          </>
        }
      />

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9 pr-9" placeholder="搜索菜名..." value={search} onChange={(e) => setSearch(e.target.value)} />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
          <SelectContent>
            {RECIPE_FILTER_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="pt-6">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {recipes.length === 0 ? "还没有添加菜谱" : "没有匹配的菜谱"}
            </div>
          ) : (
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8"></TableHead>
                  <TableHead className="w-8"></TableHead>
                  <TableHead>菜名</TableHead>
                  <TableHead>分类</TableHead>
                  <TableHead className="text-center">耗时</TableHead>
                  <TableHead className="hidden md:table-cell">标签</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((r) => (
                  <React.Fragment key={r.id}>
                    <TableRow key={r.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setExpandedId(expandedId === r.id ? null : r.id)}>
                      <TableCell>
                        {expandedId === r.id ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      </TableCell>
                      <TableCell>
                        <button onClick={(e) => { e.stopPropagation(); handleToggleFavorite(r.id, r.isFavorite); }} className="hover:scale-110 transition-transform">
                          <Star className={`h-4 w-4 ${r.isFavorite ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                        </button>
                      </TableCell>
                      <TableCell>
                        <Link href={`/recipes/${r.id}`} className="font-medium hover:underline" onClick={(e) => e.stopPropagation()}>
                          {r.name}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={RECIPE_CATEGORY_COLORS[r.category]}>{r.category}</Badge>
                      </TableCell>
                      <TableCell className="text-center">{r.totalTimeMinutes}分钟</TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="flex flex-wrap gap-0.5">
                          {r.tags ? (JSON.parse(r.tags) as string[]).map((t) => (
                            <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                          )) : <span className="text-muted-foreground text-xs">-</span>}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/recipes/${r.id}`} onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                        </Link>
                        <Link href={`/recipes/${r.id}/edit`} onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
                        </Link>
                        <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setDeleteId(r.id); }}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </TableCell>
                    </TableRow>
                    {expandedId === r.id && (
                      <TableRow key={`${r.id}-detail`} className="bg-muted/30">
                        <TableCell colSpan={6} className="p-4">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                            <div>
                              <span className="font-medium text-muted-foreground">难度：</span>
                              <Badge variant="secondary" className={DIFFICULTY_COLORS[r.difficulty]}>{DIFFICULTY_MAP[r.difficulty]}</Badge>
                            </div>
                            <div><span className="font-medium text-muted-foreground">耗时：</span>{r.totalTimeMinutes}分钟</div>
                            <div><span className="font-medium text-muted-foreground">份量：</span>{r.servings}人份</div>
                            <div><span className="font-medium text-muted-foreground">步骤：</span>{r.steps.length}步</div>
                            {r.ingredients.length > 0 && (
                              <div className="col-span-2 md:col-span-4 mt-1">
                                <span className="font-medium text-muted-foreground">食材：</span>
                                {r.ingredients.map((ing, i) => (
                                  <span key={i} className="mr-2">{ing.ingredient.name} {ing.quantity}{ing.unit}{i < r.ingredients.length - 1 ? "、" : ""}</span>
                                ))}
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>删除菜谱后无法恢复</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
