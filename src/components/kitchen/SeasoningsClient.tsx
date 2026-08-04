"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { SeasoningTable } from "@/components/kitchen/SeasoningTable";
import { SeasoningForm } from "@/components/kitchen/SeasoningForm";

type SeasoningItem = {
  id: string;
  name: string;
  icon: string;
  category: string;
  functionDescription: string | null;
  source: string | null;
  brand: string | null;
  spicinessLevel: number | null;
  remainingQuantity: number;
  unit: string;
  notes: string | null;
};

export function SeasoningsClient({ items }: { items: SeasoningItem[] }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<SeasoningItem | null>(null);

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">调料管理</h1>
          <p className="text-muted-foreground">管理瓶瓶罐罐：图标、品牌来源、辣度、功能说明</p>
        </div>
        <Button onClick={() => { setEditItem(null); setFormOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" />添加调料
        </Button>
      </div>
      <Card><CardContent className="pt-6"><SeasoningTable items={items} onEdit={(item) => { setEditItem(item); setFormOpen(true); }} /></CardContent></Card>
      <SeasoningForm open={formOpen} onOpenChange={(o) => { setFormOpen(o); if (!o) setEditItem(null); }} editItem={editItem as any} />
    </>
  );
}
