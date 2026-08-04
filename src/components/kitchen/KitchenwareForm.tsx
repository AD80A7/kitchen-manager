"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createKitchenware, updateKitchenware, type KitchenwareData } from "@/lib/actions/kitchenware";
import { toast } from "sonner";

const CATEGORIES = ["锅", "碗", "刀具", "砧板", "电器", "其他"];
const UNITS = ["个", "把", "台", "套", "只", "件"];

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editItem?: {
    id: string;
    name: string;
    category: string;
    description: string | null;
    usageInstructions: string | null;
    remainingQuantity: number;
    unit: string;
    notes: string | null;
  } | null;
};

export function KitchenwareForm({ open, onOpenChange, editItem }: Props) {
  const [loading, setLoading] = useState(false);
  const isEdit = !!editItem;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data: KitchenwareData = {
      name: formData.get("name") as string,
      category: formData.get("category") as string,
      description: (formData.get("description") as string) || undefined,
      usageInstructions: (formData.get("usageInstructions") as string) || undefined,
      remainingQuantity: parseInt(formData.get("remainingQuantity") as string) || 1,
      unit: formData.get("unit") as string,
      notes: (formData.get("notes") as string) || undefined,
    };

    try {
      if (isEdit && editItem) {
        await updateKitchenware(editItem.id, data);
        toast.success("已更新");
      } else {
        await createKitchenware(data);
        toast.success("已添加");
      }
      onOpenChange(false);
    } catch {
      toast.error("操作失败，请重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "编辑厨房用品" : "添加厨房用品"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">名称 *</Label>
            <Input id="name" name="name" required defaultValue={editItem?.name} placeholder="如：炒锅" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="category">分类 *</Label>
              <Select name="category" required defaultValue={editItem?.category || "锅"}>
                <SelectTrigger>
                  <SelectValue placeholder="选择分类" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="unit">单位</Label>
              <Select name="unit" defaultValue={editItem?.unit || "个"}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {UNITS.map((u) => (
                    <SelectItem key={u} value={u}>{u}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="remainingQuantity">余量</Label>
            <Input id="remainingQuantity" name="remainingQuantity" type="number" min={0} defaultValue={editItem?.remainingQuantity ?? 1} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">用途说明</Label>
            <Textarea id="description" name="description" defaultValue={editItem?.description || ""} placeholder="这个用品用来做什么..." rows={2} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="usageInstructions">使用方法</Label>
            <Textarea id="usageInstructions" name="usageInstructions" defaultValue={editItem?.usageInstructions || ""} placeholder="如何使用、注意事项..." rows={2} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="notes">备注</Label>
            <Input id="notes" name="notes" defaultValue={editItem?.notes || ""} placeholder="其他信息" />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
            <Button type="submit" disabled={loading}>{loading ? "保存中..." : "保存"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
