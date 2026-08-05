"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { createKitchenware, updateKitchenware, type KitchenwareData } from "@/lib/actions/kitchenware";
import { KITCHENWARE_CATEGORIES, KITCHENWARE_UNITS, KITCHENWARE_EMOJIS } from "@/lib/constants";
import { toast } from "sonner";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editItem?: (KitchenwareData & { id: string }) | null;
};

export function KitchenwareForm({ open, onOpenChange, editItem }: Props) {
  const [loading, setLoading] = useState(false);
  const [icon, setIcon] = useState(editItem?.icon || "🔧");
  const isEdit = !!editItem;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data: KitchenwareData = {
      name: formData.get("name") as string,
      icon,
      category: formData.get("category") as string,
      description: (formData.get("description") as string) || undefined,
      usageInstructions: (formData.get("usageInstructions") as string) || undefined,
      remainingQuantity: parseInt(formData.get("remainingQuantity") as string) || 1,
      unit: formData.get("unit") as string,
      notes: (formData.get("notes") as string) || undefined,
    };

    try {
      if (isEdit && editItem) { await updateKitchenware(editItem.id, data); toast.success("已更新"); }
      else { await createKitchenware(data); toast.success("已添加"); }
      onOpenChange(false);
    } catch { toast.error("操作失败"); }
    finally { setLoading(false); }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{isEdit ? "编辑厨房用品" : "添加厨房用品"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label>图标</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-16 h-16 text-2xl">{icon}</Button>
              </PopoverTrigger>
              <PopoverContent className="w-64">
                <div className="grid grid-cols-5 gap-1">
                  {KITCHENWARE_EMOJIS.map((emoji) => (
                    <Button key={emoji} variant={icon === emoji ? "default" : "ghost"} className="h-10 w-10 text-xl p-0" onClick={() => setIcon(emoji)}>{emoji}</Button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
            <input type="hidden" name="icon" value={icon} />
          </div>

          <div className="grid gap-2"><Label htmlFor="name">名称 *</Label><Input id="name" name="name" required defaultValue={editItem?.name} placeholder="如：炒锅" /></div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>分类 *</Label>
              <Select name="category" required defaultValue={editItem?.category || "锅具类"}>
                <SelectTrigger><SelectValue placeholder="选择分类" /></SelectTrigger>
                <SelectContent className="max-h-64">{KITCHENWARE_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="unit">单位</Label>
              <Select name="unit" defaultValue={editItem?.unit || "个"}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{KITCHENWARE_UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2"><Label htmlFor="description">用途说明</Label><Textarea id="description" name="description" defaultValue={editItem?.description || ""} placeholder="这个用品用来做什么..." rows={2} /></div>
          <div className="grid gap-2"><Label htmlFor="notes">备注</Label><Input id="notes" name="notes" defaultValue={editItem?.notes || ""} placeholder="其他信息" /></div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
            <Button type="submit" disabled={loading}>{loading ? "保存中..." : "保存"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
