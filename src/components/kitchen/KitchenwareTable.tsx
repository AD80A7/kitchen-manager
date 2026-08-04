"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Pencil, Trash2 } from "lucide-react";
import { deleteKitchenware } from "@/lib/actions/kitchenware";
import { toast } from "sonner";
import { useState } from "react";

type KitchenwareItem = {
  id: string;
  name: string;
  category: string;
  description: string | null;
  usageInstructions: string | null;
  remainingQuantity: number;
  unit: string;
  notes: string | null;
};

type Props = {
  items: KitchenwareItem[];
  onEdit: (item: KitchenwareItem) => void;
};

const CATEGORY_COLORS: Record<string, string> = {
  锅: "bg-orange-100 text-orange-800",
  碗: "bg-blue-100 text-blue-800",
  刀具: "bg-red-100 text-red-800",
  砧板: "bg-yellow-100 text-yellow-800",
  电器: "bg-purple-100 text-purple-800",
  其他: "bg-gray-100 text-gray-800",
};

export function KitchenwareTable({ items, onEdit }: Props) {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteKitchenware(deleteId);
      toast.success("已删除");
    } catch {
      toast.error("删除失败");
    } finally {
      setDeleteId(null);
    }
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        还没有添加任何厨房用品，点击上方按钮开始添加
      </div>
    );
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>名称</TableHead>
            <TableHead>分类</TableHead>
            <TableHead>用途</TableHead>
            <TableHead className="text-center">余量</TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.name}</TableCell>
              <TableCell>
                <Badge variant="secondary" className={CATEGORY_COLORS[item.category] || ""}>
                  {item.category}
                </Badge>
              </TableCell>
              <TableCell className="max-w-[200px] truncate text-muted-foreground">
                {item.description || "-"}
              </TableCell>
              <TableCell className="text-center">
                <span className={item.remainingQuantity === 0 ? "text-red-500 font-bold" : ""}>
                  {item.remainingQuantity}
                </span>
                {" "}{item.unit}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="icon" onClick={() => onEdit(item)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setDeleteId(item.id)}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>删除后无法恢复，确定要删除吗？</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
