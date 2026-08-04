"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { createIngredient, updateIngredient, type IngredientData } from "@/lib/actions/ingredients";
import { toast } from "sonner";
import { X } from "lucide-react";

const CATEGORIES = ["蔬菜", "肉类", "海鲜", "豆制品", "蛋奶", "主食", "干货", "水果"];
const UNITS = ["个", "g", "ml", "根", "把", "颗", "块", "片", "只", "条"];
const PREP_METHODS = ["清洗", "切片", "切丝", "切块", "切段", "切末", "去皮", "去骨", "焯水", "腌制", "泡发", "沥干", "拍碎", "剁碎", "改刀"];

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editItem?: IngredientData & { id: string; preparationMethods: string | null } | null;
};

export function IngredientForm({ open, onOpenChange, editItem }: Props) {
  const [loading, setLoading] = useState(false);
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
    const data: IngredientData = {
      name: formData.get("name") as string,
      category: formData.get("category") as string,
      preparationMethods: JSON.stringify(prepMethods),
      storageInfo: (formData.get("storageInfo") as string) || undefined,
      defaultUnit: formData.get("defaultUnit") as string || "个",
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
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{isEdit ? "编辑食材" : "添加食材"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">名称 *</Label>
            <Input id="name" name="name" required defaultValue={editItem?.name} placeholder="如：五花肉" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>分类 *</Label>
              <Select name="category" required defaultValue={editItem?.category || "蔬菜"}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>默认单位</Label>
              <Select name="defaultUnit" defaultValue={editItem?.defaultUnit || "个"}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label>处理方式（可多选）</Label>
            <div className="flex flex-wrap gap-1.5">
              {PREP_METHODS.map((m) => (
                <Badge
                  key={m}
                  variant={prepMethods.includes(m) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => toggleMethod(m)}
                >
                  {m} {prepMethods.includes(m) && <X className="h-3 w-3 ml-1" />}
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="storageInfo">保存方式</Label>
            <Input id="storageInfo" name="storageInfo" defaultValue={editItem?.storageInfo || ""} placeholder="如：冷藏/常温阴凉处" />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="notes">备注</Label>
            <Input id="notes" name="notes" defaultValue={editItem?.notes || ""} />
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
