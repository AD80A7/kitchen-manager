"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Pencil, Trash2 } from "lucide-react";
import { deleteSeasoning } from "@/lib/actions/seasonings";
import { toast } from "sonner";
import { useState } from "react";

type SeasoningItem = {
  id: string; name: string; icon: string; category: string;
  functionDescription: string | null; source: string | null; brand: string | null;
  spicinessLevel: number | null; remainingQuantity: number; unit: string; notes: string | null;
};

type Props = { items: SeasoningItem[]; onEdit: (item: SeasoningItem) => void };

const CATEGORY_COLORS: Record<string, string> = {
  酱油: "bg-amber-100 text-amber-800",
  醋: "bg-lime-100 text-lime-800",
  辣椒: "bg-red-100 text-red-800",
  香料: "bg-emerald-100 text-emerald-800",
  酱料: "bg-orange-100 text-orange-800",
  油: "bg-yellow-100 text-yellow-800",
  其他: "bg-gray-100 text-gray-800",
};

export function SeasoningTable({ items, onEdit }: Props) {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteSeasoning(deleteId);
      toast.success("已删除");
    } catch { toast.error("删除失败"); }
    finally { setDeleteId(null); }
  }

  if (items.length === 0) {
    return <div className="text-center py-12 text-muted-foreground">还没有添加任何调料</div>;
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">图标</TableHead>
            <TableHead>名称</TableHead>
            <TableHead>分类</TableHead>
            <TableHead>品牌/来源</TableHead>
            <TableHead className="text-center">辣度</TableHead>
            <TableHead className="text-center">余量</TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="text-xl">{item.icon}</TableCell>
              <TableCell className="font-medium">{item.name}</TableCell>
              <TableCell><Badge variant="secondary" className={CATEGORY_COLORS[item.category]}>{item.category}</Badge></TableCell>
              <TableCell className="text-muted-foreground text-sm">
                {[item.brand, item.source].filter(Boolean).join(" / ") || "-"}
              </TableCell>
              <TableCell className="text-center">
                {item.spicinessLevel ? "🌶️".repeat(item.spicinessLevel) : "-"}
              </TableCell>
              <TableCell className="text-center">
                <span className={item.remainingQuantity === 0 ? "text-red-500 font-bold" : ""}>
                  {item.remainingQuantity}
                </span>{" "}{item.unit}
              </TableCell>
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
