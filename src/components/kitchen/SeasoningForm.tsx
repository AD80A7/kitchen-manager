"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { createSeasoning, updateSeasoning, type SeasoningData } from "@/lib/actions/seasonings";
import { toast } from "sonner";
import { Smile } from "lucide-react";

const CATEGORIES = ["酱油", "醋", "辣椒", "香料", "酱料", "油", "其他"];
const UNITS = ["瓶", "袋", "罐", "g", "ml", "勺", "块"];
const EMOJIS = ["🧂", "🧄", "🧅", "🌶️", "🫑", "🥜", "🧈", "🫘", "🍯", "🥫", "🫒", "🥃", "🧉", "🍶", "🫗", "🧊", "🍋", "🫚", "🍾"];

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editItem?: SeasoningData & { id: string } | null;
};

export function SeasoningForm({ open, onOpenChange, editItem }: Props) {
  const [loading, setLoading] = useState(false);
  const [icon, setIcon] = useState(editItem?.icon || "🧂");
  const [spiciness, setSpiciness] = useState(editItem?.spicinessLevel ?? 0);
  const [category, setCategory] = useState(editItem?.category || "其他");
  const isEdit = !!editItem;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data: SeasoningData = {
      name: formData.get("name") as string,
      icon,
      category,
      functionDescription: (formData.get("functionDescription") as string) || undefined,
      source: (formData.get("source") as string) || undefined,
      brand: (formData.get("brand") as string) || undefined,
      spicinessLevel: category === "辣椒" && spiciness > 0 ? spiciness : null,
      remainingQuantity: parseInt(formData.get("remainingQuantity") as string) || 1,
      unit: formData.get("unit") as string || "瓶",
      notes: (formData.get("notes") as string) || undefined,
    };
    try {
      if (isEdit && editItem) {
        await updateSeasoning(editItem.id, data);
        toast.success("已更新");
      } else {
        await createSeasoning(data);
        toast.success("已添加");
      }
      onOpenChange(false);
    } catch {
      toast.error("操作失败");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "编辑调料" : "添加调料"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-2">
            <Label>图标</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-16 h-16 text-2xl">
                  {icon}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64">
                <div className="grid grid-cols-5 gap-1">
                  {EMOJIS.map((emoji) => (
                    <Button
                      key={emoji}
                      variant={icon === emoji ? "default" : "ghost"}
                      className="h-10 w-10 text-xl p-0"
                      onClick={() => setIcon(emoji)}
                    >
                      {emoji}
                    </Button>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
            <input type="hidden" name="icon" value={icon} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="name">名称 *</Label>
            <Input id="name" name="name" required defaultValue={editItem?.name} placeholder="如：生抽" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>分类 *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>单位</Label>
              <Select name="unit" defaultValue={editItem?.unit || "瓶"}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {UNITS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="brand">品牌</Label>
              <Input id="brand" name="brand" defaultValue={editItem?.brand || ""} placeholder="如：海天" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="source">来源</Label>
              <Input id="source" name="source" defaultValue={editItem?.source || ""} placeholder="如：超市/网购" />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="remainingQuantity">余量</Label>
            <Input id="remainingQuantity" name="remainingQuantity" type="number" min={0} defaultValue={editItem?.remainingQuantity ?? 1} />
          </div>

          {category === "辣椒" && (
            <div className="grid gap-2">
              <Label>辣度 ({spiciness > 0 ? spiciness : "不辣"})</Label>
              <Slider value={[spiciness]} onValueChange={([v]) => setSpiciness(v)} min={0} max={5} step={1} />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>不辣</span><span>微辣</span><span>中辣</span><span>辣</span><span>很辣</span><span>变态辣</span>
              </div>
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="functionDescription">功能说明</Label>
            <Textarea id="functionDescription" name="functionDescription" defaultValue={editItem?.functionDescription || ""} placeholder="这个调料的用途..." rows={2} />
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
