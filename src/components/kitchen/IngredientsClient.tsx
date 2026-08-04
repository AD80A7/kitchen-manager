"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { IngredientTable } from "@/components/kitchen/IngredientTable";
import { IngredientForm } from "@/components/kitchen/IngredientForm";

type IngredientItem = {
  id: string;
  name: string;
  category: string;
  preparationMethods: string | null;
  storageInfo: string | null;
  defaultUnit: string;
  notes: string | null;
};

export function IngredientsClient({ items }: { items: IngredientItem[] }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<IngredientItem | null>(null);

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">食材管理</h1>
          <p className="text-muted-foreground">管理食材种类、处理方式（可多选）、保存方法</p>
        </div>
        <Button onClick={() => { setEditItem(null); setFormOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" />添加食材
        </Button>
      </div>
      <Card><CardContent className="pt-6"><IngredientTable items={items} onEdit={(item) => { setEditItem(item); setFormOpen(true); }} /></CardContent></Card>
      <IngredientForm open={formOpen} onOpenChange={(o) => { setFormOpen(o); if (!o) setEditItem(null); }} editItem={editItem as any} />
    </>
  );
}
