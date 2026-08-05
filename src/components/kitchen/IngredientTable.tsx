"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Pencil, Trash2 } from "lucide-react";
import { deleteIngredient } from "@/lib/actions/ingredients";
import { INGREDIENT_CATEGORY_COLORS } from "@/lib/constants";
import { toast } from "sonner";
import { useState } from "react";

type IngredientItem = {
  id: string; name: string; icon: string; category: string;
  preparationMethods: string | null;
  defaultUnit: string; notes: string | null;
  storageMethod: string | null; storageDuration: number | null; storageDurationUnit: string | null;
};

type Props = { items: IngredientItem[]; onEdit: (item: IngredientItem) => void };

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
      <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">图标</TableHead>
            <TableHead>名称</TableHead>
            <TableHead>分类</TableHead>
            <TableHead className="hidden md:table-cell">处理方式</TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="text-xl">{item.icon}</TableCell>
              <TableCell className="font-medium">{item.name}</TableCell>
              <TableCell><Badge variant="secondary" className={INGREDIENT_CATEGORY_COLORS[item.category] || ""}>{item.category}</Badge></TableCell>
              <TableCell className="hidden md:table-cell">
                <div className="flex flex-wrap gap-1 max-w-[300px]">
                  {item.preparationMethods
                    ? (JSON.parse(item.preparationMethods) as string[]).slice(0, 4).map((m) => (
                        <Badge key={m} variant="outline" className="text-xs">{m}</Badge>
                      ))
                    : <span className="text-muted-foreground text-sm">-</span>}
                  {item.preparationMethods && (JSON.parse(item.preparationMethods) as string[]).length > 4 && (
                    <span className="text-xs text-muted-foreground">+{(JSON.parse(item.preparationMethods) as string[]).length - 4}</span>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="icon" onClick={() => onEdit(item)}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => setDeleteId(item.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </div>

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
