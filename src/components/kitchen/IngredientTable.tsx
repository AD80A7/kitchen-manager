"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Pencil, Trash2 } from "lucide-react";
import { deleteIngredient } from "@/lib/actions/ingredients";
import { toast } from "sonner";
import { useState } from "react";

type IngredientItem = {
  id: string; name: string; category: string;
  preparationMethods: string | null; storageInfo: string | null;
  defaultUnit: string; notes: string | null;
};

type Props = { items: IngredientItem[]; onEdit: (item: IngredientItem) => void };

const CATEGORY_COLORS: Record<string, string> = {
  蔬菜: "bg-green-100 text-green-800",
  肉类: "bg-red-100 text-red-800",
  海鲜: "bg-cyan-100 text-cyan-800",
  豆制品: "bg-yellow-100 text-yellow-800",
  蛋奶: "bg-orange-100 text-orange-800",
  主食: "bg-amber-100 text-amber-800",
  干货: "bg-stone-100 text-stone-800",
  水果: "bg-pink-100 text-pink-800",
};

export function IngredientTable({ items, onEdit }: Props) {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  async function handleDelete() {
    if (!deleteId) return;
    try { await deleteIngredient(deleteId); toast.success("已删除"); }
    catch { toast.error("删除失败"); }
    finally { setDeleteId(null); }
  }

  if (items.length === 0) {
    return <div className="text-center py-12 text-muted-foreground">还没有添加任何食材</div>;
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>名称</TableHead>
            <TableHead>分类</TableHead>
            <TableHead>处理方式</TableHead>
            <TableHead>保存方式</TableHead>
            <TableHead>默认单位</TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.name}</TableCell>
              <TableCell><Badge variant="secondary" className={CATEGORY_COLORS[item.category]}>{item.category}</Badge></TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {item.preparationMethods
                    ? (JSON.parse(item.preparationMethods) as string[]).map((m) => (
                        <Badge key={m} variant="outline" className="text-xs">{m}</Badge>
                      ))
                    : <span className="text-muted-foreground text-sm">-</span>}
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground text-sm">{item.storageInfo || "-"}</TableCell>
              <TableCell>{item.defaultUnit}</TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="icon" onClick={() => onEdit(item)}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => setDeleteId(item.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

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
    </>
  );
}
