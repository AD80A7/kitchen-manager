"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { createSeasoningCombo, updateSeasoningCombo } from "@/lib/actions/seasoning-combos";
import { toast } from "sonner";
import { X } from "lucide-react";

const CATEGORIES = ["酸辣", "红烧", "凉拌", "清炒", "煲汤", "卤味", "咖喱", "烧烤", "糖醋", "鱼香"];

type SeasoningItem = { id: string; name: string; icon: string; category: string };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  seasonings: SeasoningItem[];
  editItem?: { id: string; name: string; category: string; description: string | null; seasoningIds: string } | null;
};

export function SeasoningComboForm({ open, onOpenChange, seasonings, editItem }: Props) {
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(
    editItem?.seasoningIds ? JSON.parse(editItem.seasoningIds) : []
  );
  const isEdit = !!editItem;

  function toggle(id: string) {
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (selectedIds.length === 0) { toast.error("请至少选择一个调料"); return; }
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      category: formData.get("category") as string,
      description: (formData.get("description") as string) || undefined,
      seasoningIds: JSON.stringify(selectedIds),
    };
    try {
      if (isEdit && editItem) { await updateSeasoningCombo(editItem.id, data); toast.success("已更新"); }
      else { await createSeasoningCombo(data); toast.success("已添加"); }
      onOpenChange(false);
    } catch { toast.error("操作失败"); }
    finally { setLoading(false); }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{isEdit ? "编辑调料组合" : "添加调料组合"}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="name">组合名称 *</Label>
            <Input id="name" name="name" required defaultValue={editItem?.name} placeholder="如：酸辣汁" />
          </div>

          <div className="grid gap-2">
            <Label>分类 *</Label>
            <Select name="category" required defaultValue={editItem?.category || CATEGORIES[0]}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label>包含的调料（点击选择）</Label>
            <div className="flex flex-wrap gap-1.5 border rounded-lg p-3 max-h-40 overflow-y-auto">
              {seasonings.map((s) => (
                <Badge
                  key={s.id}
                  variant={selectedIds.includes(s.id) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => toggle(s.id)}
                >
                  {s.icon} {s.name}
                  {selectedIds.includes(s.id) && <X className="h-3 w-3 ml-1" />}
                </Badge>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">已选 {selectedIds.length} 个调料</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">说明</Label>
            <Textarea id="description" name="description" defaultValue={editItem?.description || ""} placeholder="这个组合的用途..." rows={2} />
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
