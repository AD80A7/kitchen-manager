"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Upload, Search, X, CookingPot } from "lucide-react";
import { KitchenwareTable } from "@/components/kitchen/KitchenwareTable";
import { KitchenwareForm } from "@/components/kitchen/KitchenwareForm";
import { ExportButton } from "@/components/ui/export-button";
import { exportKitchenware } from "@/lib/export-utils";
import { KITCHENWARE_CATEGORIES } from "@/lib/constants";
import { PageHeader } from "@/components/layout/PageHeader";

type KitchenwareItem = {
  id: string;
  name: string;
  icon: string;
  category: string;
  description: string | null;
  usageInstructions: string | null;
  remainingQuantity: number;
  unit: string;
  notes: string | null;
};

type Props = { items: KitchenwareItem[] };

const FILTER_CATEGORIES = ["全部", ...KITCHENWARE_CATEGORIES];

export function KitchenwareClient({ items }: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<KitchenwareItem | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("全部");

  const filtered = items.filter((item) => {
    if (categoryFilter !== "全部" && item.category !== categoryFilter) return false;
    if (search && !item.name.includes(search)) return false;
    return true;
  });

  function handleEdit(item: KitchenwareItem) {
    setEditItem(item);
    setFormOpen(true);
  }

  return (
    <>
      <PageHeader
        icon={<CookingPot className="h-6 w-6 text-orange-500" />}
        title="厨房用品"
        description={`共 ${filtered.length}/${items.length} 件用品`}
        actions={
          <>
            <ExportButton text={exportKitchenware(items as any)} filename="厨房用品列表.txt" label="导出" size="sm" />
            <Link href="/kitchenware/import">
              <Button variant="outline" size="sm"><Upload className="h-4 w-4 mr-2" />导入用品</Button>
            </Link>
            <Button size="sm" onClick={() => { setEditItem(null); setFormOpen(true); }}>
              <Plus className="h-4 w-4 mr-2" />添加用品
            </Button>
          </>
        }
      />

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9 pr-9" placeholder="搜索名称..." value={search} onChange={(e) => setSearch(e.target.value)} />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent className="max-h-64">
            {FILTER_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="pt-6">
          <KitchenwareTable items={filtered} onEdit={handleEdit} />
        </CardContent>
      </Card>

      <KitchenwareForm key={editItem?.id || "new"} open={formOpen} onOpenChange={(open) => { setFormOpen(open); if (!open) setEditItem(null); }} editItem={editItem as any} />
    </>
  );
}
