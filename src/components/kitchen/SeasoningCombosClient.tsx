"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { SeasoningComboTable } from "@/components/kitchen/SeasoningComboTable";
import { SeasoningComboForm } from "@/components/kitchen/SeasoningComboForm";

type SeasoningInfo = { id: string; name: string; icon: string; category: string };
type ComboItem = { id: string; name: string; category: string; description: string | null; seasoningIds: string };

type Props = { combos: ComboItem[]; seasonings: SeasoningInfo[] };

export function SeasoningCombosClient({ combos, seasonings }: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<ComboItem | null>(null);

  const seasoningsMap = new Map(seasonings.map((s) => [s.id, { id: s.id, name: s.name, icon: s.icon }]));

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">调料组合</h1>
          <p className="text-muted-foreground">管理常用调料组合：酸辣、红烧、凉拌等</p>
        </div>
        <Button onClick={() => { setEditItem(null); setFormOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" />添加组合
        </Button>
      </div>
      <Card><CardContent className="pt-6"><SeasoningComboTable items={combos} seasoningsMap={seasoningsMap} onEdit={(item) => { setEditItem(item); setFormOpen(true); }} /></CardContent></Card>
      <SeasoningComboForm open={formOpen} onOpenChange={(o) => { setFormOpen(o); if (!o) setEditItem(null); }} seasonings={seasonings} editItem={editItem as any} />
    </>
  );
}
