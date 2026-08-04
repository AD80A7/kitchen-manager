"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { createFeedback, deleteFeedback } from "@/lib/actions/feedbacks";
import { toast } from "sonner";
import { Plus, Trash2, Star } from "lucide-react";

type Recipe = { id: string; name: string };
type FeedbackItem = {
  id: string; recipeId: string; cookDate: string; rating: number;
  reviewText: string | null; usageCount: number; suggestions: string | null;
  recipe: { name: string };
};

type Props = { recipes: Recipe[]; feedbacks: FeedbackItem[] };

export function FeedbacksClient({ recipes, feedbacks }: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [recipeId, setRecipeId] = useState("");
  const [rating, setRating] = useState(3);
  const [usageCount, setUsageCount] = useState(1);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!recipeId) { toast.error("请选择菜谱"); return; }
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    try {
      await createFeedback({
        recipeId,
        cookDate: new Date(),
        rating,
        usageCount,
        reviewText: (formData.get("reviewText") as string) || undefined,
        suggestions: (formData.get("suggestions") as string) || undefined,
      });
      toast.success("点评已记录");
      setFormOpen(false);
      setRecipeId("");
      setRating(3);
      setUsageCount(1);
    } catch { toast.error("操作失败"); }
    finally { setLoading(false); }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try { await deleteFeedback(deleteId); toast.success("已删除"); }
    catch { toast.error("删除失败"); }
    finally { setDeleteId(null); }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">点评记录</h1>
          <p className="text-muted-foreground">记录做菜评分、使用次数、改进建议</p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />记录点评
        </Button>
      </div>

      {feedbacks.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center py-8 text-muted-foreground">还没有任何点评记录，做完菜后记录一下感受吧！</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {feedbacks.map((fb) => (
            <Card key={fb.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{fb.recipe.name}</CardTitle>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteId(fb.id)}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex items-center gap-4">
                  <span className="text-yellow-500">{"★".repeat(fb.rating)}{"☆".repeat(5 - fb.rating)}</span>
                  <Badge variant="secondary">第{fb.usageCount}次做</Badge>
                </div>
                {fb.reviewText && <p className="text-muted-foreground">💬 {fb.reviewText}</p>}
                {fb.suggestions && <p className="text-muted-foreground">💡 建议：{fb.suggestions}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Form */}
      {formOpen && (
        <Card>
          <CardHeader><CardTitle className="text-lg">记录点评</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-2">
                <Label>菜谱 *</Label>
                <Select value={recipeId} onValueChange={setRecipeId}>
                  <SelectTrigger><SelectValue placeholder="选择菜谱" /></SelectTrigger>
                  <SelectContent>
                    {recipes.map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>评分（{rating}分）</Label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" onClick={() => setRating(n)} className="text-2xl transition-colors">
                        <Star className={`h-6 w-6 ${n <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label>第几次做</Label>
                  <Input type="number" min={1} value={usageCount} onChange={(e) => setUsageCount(parseInt(e.target.value) || 1)} />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="reviewText">评价</Label>
                <Textarea id="reviewText" name="reviewText" placeholder="口味如何？有哪些可以改进的地方？" rows={3} />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="suggestions">改进建议</Label>
                <Input id="suggestions" name="suggestions" placeholder="下次可以..." />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>取消</Button>
                <Button type="submit" disabled={loading}>{loading ? "保存中..." : "保存"}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>删除后无法恢复</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
