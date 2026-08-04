"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { KitchenwareTable } from "@/components/kitchen/KitchenwareTable";
import { KitchenwareForm } from "@/components/kitchen/KitchenwareForm";

type KitchenwareItem = {
  id: string;
  name: string;
  category: string;
  description: string | null;
  usageInstructions: string | null;
  remainingQuantity: number;
  unit: string;
  notes: string | null;
};

type Props = {
  items: KitchenwareItem[];
};

export function KitchenwareClient({ items }: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<KitchenwareItem | null>(null);

  function handleEdit(item: KitchenwareItem) {
    setEditItem(item);
    setFormOpen(true);
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">厨房用品</h1>
          <p className="text-muted-foreground">管理锅碗瓢盆、刀具电器等厨房用品：说明、用途、余量</p>
        </div>
        <Button
          onClick={() => {
            setEditItem(null);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          添加用品
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <KitchenwareTable items={items} onEdit={handleEdit} />
        </CardContent>
      </Card>

      <KitchenwareForm
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditItem(null);
        }}
        editItem={editItem as any}
      />
    </>
  );
}
