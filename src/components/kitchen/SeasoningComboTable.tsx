"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Pencil, Trash2 } from "lucide-react";
import { deleteSeasoningCombo } from "@/lib/actions/seasoning-combos";
import { toast } from "sonner";
import { useState } from "react";

type SeasoningInfo = { id: string; name: string; icon: string };
type ComboItem = { id: string; name: string; category: string; description: string | null; seasoningIds: string };

type Props = { items: ComboItem[]; seasoningsMap: Map<string, SeasoningInfo>; onEdit: (item: ComboItem) => void };

const CATEGORY_COLORS: Record<string, string> = {
  酸辣: "bg-orange-100 text-orange-800",
  红烧: "bg-red-100 text-red-800",
  凉拌: "bg-green-100 text-green-800",
  清炒: "bg-emerald-100 text-emerald-800",
  煲汤: "bg-blue-100 text-blue-800",
  卤味: "bg-amber-100 text-amber-800",
  咖喱: "bg-yellow-100 text-yellow-800",
  烧烤: "bg-rose-100 text-rose-800",
  糖醋: "bg-pink-100 text-pink-800",
  鱼香: "bg-purple-100 text-purple-800",
};

export function SeasoningComboTable({ items, seasoningsMap, onEdit }: Props) {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  async function handleDelete() {
    if (!deleteId) return;
    try { await deleteSeasoningCombo(deleteId); toast.success("已删除"); }
    catch { toast.error("删除失败"); }
    finally { setDeleteId(null); }
  }

  if (items.length === 0) {
    return <div className="text-center py-12 text-muted-foreground">还没有添加任何调料组合</div>;
  }

  function getSeasoningNames(ids: string) {
    try {
      return (JSON.parse(ids) as string[])
        .map((id) => seasoningsMap.get(id)?.name)
        .filter(Boolean);
    } catch { return []; }
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>名称</TableHead>
            <TableHead>分类</TableHead>
            <TableHead>包含调料</TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const names = getSeasoningNames(item.seasoningIds);
            return (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.name}</TableCell>
                <TableCell><Badge variant="secondary" className={CATEGORY_COLORS[item.category]}>{item.category}</Badge></TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {names.length > 0 ? names.map((n) => (
                      <Badge key={n} variant="outline" className="text-xs">{n}</Badge>
                    )) : <span className="text-muted-foreground text-sm">-</span>}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => onEdit(item)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteId(item.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                </TableCell>
              </TableRow>
            );
          })}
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
