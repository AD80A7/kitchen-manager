"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Pencil, Trash2, Star, Upload } from "lucide-react";
import { deleteRecipe, toggleFavorite } from "@/lib/actions/recipes";
import { toast } from "sonner";

type IngredientRef = { ingredient: { id: string; name: string }; quantity: number; unit: string };
type StepRef = { stepOrder: number; description: string };
type RecipeItem = {
  id: string; name: string; category: string; difficulty: number;
  totalTimeMinutes: number; servings: number; isFavorite: boolean;
  ingredients: IngredientRef[]; steps: StepRef[];
};

const CATEGORIES = ["全部", "红烧", "凉拌", "汤羹", "清炒", "蒸", "炖", "煎炸", "主食", "甜品"];

const DIFFICULTY_MAP: Record<number, string> = { 1: "超简单", 2: "简单", 3: "中等", 4: "较难", 5: "复杂" };
const DIFFICULTY_COLORS: Record<number, string> = {
  1: "bg-green-100 text-green-800", 2: "bg-lime-100 text-lime-800",
  3: "bg-yellow-100 text-yellow-800", 4: "bg-orange-100 text-orange-800",
  5: "bg-red-100 text-red-800",
};

const CATEGORY_COLORS: Record<string, string> = {
  红烧: "bg-red-100 text-red-800", 凉拌: "bg-green-100 text-green-800",
  汤羹: "bg-blue-100 text-blue-800", 清炒: "bg-emerald-100 text-emerald-800",
  蒸: "bg-cyan-100 text-cyan-800", 炖: "bg-amber-100 text-amber-800",
  煎炸: "bg-orange-100 text-orange-800", 主食: "bg-purple-100 text-purple-800",
  甜品: "bg-pink-100 text-pink-800",
};

type Props = { recipes: RecipeItem[] };

export function RecipeListClient({ recipes }: Props) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("全部");
  const [deleteId, setDeleteId] = useState<string | null>(null);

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">菜谱管理</h1>
          <p className="text-muted-foreground">管理你的菜谱库</p>
        </div>
        <div className="flex gap-2">
          <Link href="/recipes/import">
            <Button variant="outline"><Upload className="h-4 w-4 mr-2" />导入菜谱</Button>
          </Link>
          <Link href="/recipes/new">
            <Button><Plus className="h-4 w-4 mr-2" />新增菜谱</Button>
          </Link>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="搜索菜名..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8"></TableHead>
                  <TableHead>菜名</TableHead>
                  <TableHead>分类</TableHead>
                  <TableHead>难度</TableHead>
                  <TableHead className="text-center">耗时</TableHead>
                  <TableHead className="text-center">份量</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <button onClick={() => handleToggleFavorite(r.id, r.isFavorite)} className="hover:scale-110 transition-transform">
                        <Star className={`h-4 w-4 ${r.isFavorite ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                      </button>
                    </TableCell>
                    <TableCell>
                      <Link href={`/recipes/${r.id}`} className="font-medium hover:underline">
                        {r.name}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={CATEGORY_COLORS[r.category]}>{r.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={DIFFICULTY_COLORS[r.difficulty]}>{DIFFICULTY_MAP[r.difficulty]}</Badge>
                    </TableCell>
                    <TableCell className="text-center">{r.totalTimeMinutes}分钟</TableCell>
                    <TableCell className="text-center">{r.servings}人份</TableCell>
                    <TableCell className="text-right">
                      <Link href={`/recipes/${r.id}/edit`}>
                        <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
                      </Link>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteId(r.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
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
