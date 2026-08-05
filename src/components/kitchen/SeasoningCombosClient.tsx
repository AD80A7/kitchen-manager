"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Layers } from "lucide-react";
import { SeasoningComboTable } from "@/components/kitchen/SeasoningComboTable";
import { SeasoningComboForm } from "@/components/kitchen/SeasoningComboForm";
import { PageHeader } from "@/components/layout/PageHeader";

type SeasoningInfo = { id: string; name: string; icon: string; category: string };
type ComboItem = { id: string; name: string; category: string; description: string | null; seasoningIds: string };

type Props = { combos: ComboItem[]; seasonings: SeasoningInfo[] };

export function SeasoningCombosClient({ combos, seasonings }: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<ComboItem | null>(null);

  const seasoningsMap = new Map(seasonings.map((s) => [s.id, { id: s.id, name: s.name, icon: s.icon }]));

  return (
    <>
      <PageHeader
        icon={<Layers className="h-6 w-6 text-blue-500" />}
        title="调料组合"
        description={`共 ${combos.length} 个组合 · 点击名称展开详情`}
        actions={
          <Button onClick={() => { setEditItem(null); setFormOpen(true); }}>
            <Plus className="h-4 w-4 mr-2" />添加组合
          </Button>
        }
      />
      <Card><CardContent className="pt-6"><SeasoningComboTable items={combos} seasoningsMap={seasoningsMap} onEdit={(item) => { setEditItem(item); setFormOpen(true); }} /></CardContent></Card>
      <SeasoningComboForm key={editItem?.id || "new"} open={formOpen} onOpenChange={(o) => { setFormOpen(o); if (!o) setEditItem(null); }} seasonings={seasonings} editItem={editItem as any} />
    </>
  );
}
