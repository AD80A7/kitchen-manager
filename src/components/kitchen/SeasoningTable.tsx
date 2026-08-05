"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Pencil, Trash2 } from "lucide-react";
import { deleteSeasoning } from "@/lib/actions/seasonings";
import { SEASONING_CATEGORY_COLORS } from "@/lib/constants";
import { toast } from "sonner";
import { useState } from "react";

type SeasoningItem = {
  id: string; name: string; icon: string; category: string;
  functionDescription: string | null; source: string | null; brand: string | null;
  remainingQuantity: number; unit: string; notes: string | null;
  storageMethod: string | null; storageDuration: number | null; storageDurationUnit: string | null;
};

type Props = { items: SeasoningItem[]; onEdit: (item: SeasoningItem) => void };

export function SeasoningTable({ items, onEdit }: Props) {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  async function handleDelete() {
    if (!deleteId) return;
    try { await deleteSeasoning(deleteId); toast.success("已删除"); }
    catch { toast.error("删除失败"); }
    finally { setDeleteId(null); }
  }

  if (items.length === 0) {
    return <div className="text-center py-12 text-muted-foreground">还没有添加任何调料</div>;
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
            <TableHead>功能</TableHead>
            <TableHead className="hidden md:table-cell">品牌/来源</TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="text-xl">{item.icon}</TableCell>
              <TableCell className="font-medium">{item.name}</TableCell>
              <TableCell><Badge variant="secondary" className={SEASONING_CATEGORY_COLORS[item.category] || ""}>{item.category}</Badge></TableCell>
              <TableCell className="max-w-[200px] truncate text-muted-foreground text-sm">
                {item.functionDescription || "-"}
              </TableCell>
              <TableCell className="hidden md:table-cell text-muted-foreground text-sm">
                {[item.brand, item.source].filter(Boolean).join(" / ") || "-"}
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
