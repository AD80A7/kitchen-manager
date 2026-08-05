"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { createIngredient, updateIngredient, type IngredientData } from "@/lib/actions/ingredients";
import { INGREDIENT_CATEGORIES, INGREDIENT_UNITS, INGREDIENT_EMOJIS, PREP_GROUPS, STORAGE_METHODS, DURATION_UNITS } from "@/lib/constants";
import { toast } from "sonner";
import { X } from "lucide-react";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editItem?: (IngredientData & { id: string; preparationMethods: string | null }) | null;
};

export function IngredientForm({ open, onOpenChange, editItem }: Props) {
  const [loading, setLoading] = useState(false);
  const [icon, setIcon] = useState(editItem?.icon || "🥬");
  const [prepMethods, setPrepMethods] = useState<string[]>(
    editItem?.preparationMethods ? JSON.parse(editItem.preparationMethods) : []
  );
  const isEdit = !!editItem;

  function toggleMethod(m: string) {
    setPrepMethods((prev) => prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const storageDuration = formData.get("storageDuration") as string;
    const data: IngredientData = {
      name: formData.get("name") as string,
      icon,
      category: formData.get("category") as string,
      preparationMethods: prepMethods.length > 0 ? JSON.stringify(prepMethods) : undefined,
      defaultUnit: formData.get("defaultUnit") as string || "个",
      storageMethod: (formData.get("storageMethod") as string) || undefined,
      storageDuration: storageDuration ? parseInt(storageDuration) : null,
      storageDurationUnit: (formData.get("storageDurationUnit") as string) || undefined,
      notes: (formData.get("notes") as string) || undefined,
    };
    try {
      if (isEdit && editItem) { await updateIngredient(editItem.id, data); toast.success("已更新"); }
      else { await createIngredient(data); toast.success("已添加"); }
      onOpenChange(false);
    } catch { toast.error("操作失败"); }
    finally { setLoading(false); }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{isEdit ? "编辑食材" : "添加食材"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label>图标</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-16 h-16 text-2xl">{icon}</Button>
              </PopoverTrigger>
              <PopoverContent className="w-64">
                <div className="grid grid-cols-5 gap-1">
                  {INGREDIENT_EMOJIS.map((emoji) => (
                    <Button key={emoji} variant={icon === emoji ? "default" : "ghost"} className="h-10 w-10 text-xl p-0" onClick={() => setIcon(emoji)}>{emoji}</Button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
            <input type="hidden" name="icon" value={icon} />
          </div>

          <div className="grid gap-2"><Label htmlFor="name">名称 *</Label><Input id="name" name="name" required defaultValue={editItem?.name} placeholder="如：五花肉" /></div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>分类 *</Label>
              <Select name="category" required defaultValue={editItem?.category || "畜肉类"}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent className="max-h-64">{INGREDIENT_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>默认单位</Label>
              <Select name="defaultUnit" defaultValue={editItem?.defaultUnit || "个"}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{INGREDIENT_UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label>处理方式（按步骤选择，可多选）</Label>
            <div className="border rounded-lg p-3 space-y-3">
              {PREP_GROUPS.map((group) => (
                <div key={group.label}>
                  <Label className="text-xs text-muted-foreground mb-1.5 block">{group.label}</Label>
                  <div className="flex flex-wrap gap-1">
                    {group.methods.map((m) => (
                      <Badge key={m} variant={prepMethods.includes(m) ? "default" : "outline"} className="cursor-pointer text-xs" onClick={() => toggleMethod(m)}>
                        {prepMethods.includes(m) && <X className="h-3 w-3 mr-1" />}{m}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {prepMethods.length > 0 && <div className="text-xs text-muted-foreground mt-1">已选步骤：{prepMethods.join(" → ")}</div>}
          </div>

          <div className="grid gap-2">
            <Label>保存方式</Label>
            <Select name="storageMethod" defaultValue={editItem?.storageMethod || ""}>
              <SelectTrigger><SelectValue placeholder="选择保存方式" /></SelectTrigger>
              <SelectContent>{STORAGE_METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2"><Label htmlFor="storageDuration">保存时长</Label><Input id="storageDuration" name="storageDuration" type="number" min={0} defaultValue={editItem?.storageDuration || ""} placeholder="如：7" /></div>
            <div className="grid gap-2">
              <Label>时长单位</Label>
              <Select name="storageDurationUnit" defaultValue={editItem?.storageDurationUnit || ""}>
                <SelectTrigger><SelectValue placeholder="选择单位" /></SelectTrigger>
                <SelectContent>{DURATION_UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2"><Label htmlFor="notes">备注</Label><Input id="notes" name="notes" defaultValue={editItem?.notes || ""} /></div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
            <Button type="submit" disabled={loading}>{loading ? "保存中..." : "保存"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
