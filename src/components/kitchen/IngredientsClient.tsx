"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Upload, Search, X, Carrot } from "lucide-react";
import { IngredientTable } from "@/components/kitchen/IngredientTable";
import { IngredientForm } from "@/components/kitchen/IngredientForm";
import { ExportButton } from "@/components/ui/export-button";
import { exportIngredients } from "@/lib/export-utils";
import { INGREDIENT_CATEGORIES } from "@/lib/constants";
import { PageHeader } from "@/components/layout/PageHeader";

type IngredientItem = {
  id: string;
  name: string;
  icon: string;
  category: string;
  preparationMethods: string | null;
  defaultUnit: string;
  notes: string | null;
  storageMethod: string | null;
  storageDuration: number | null;
  storageDurationUnit: string | null;
};

type Props = { items: IngredientItem[] };

const FILTER_CATEGORIES = ["全部", ...INGREDIENT_CATEGORIES];

export function IngredientsClient({ items }: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<IngredientItem | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("全部");

  const filtered = items.filter((item) => {
    if (categoryFilter !== "全部" && item.category !== categoryFilter) return false;
    if (search && !item.name.includes(search)) return false;
    return true;
  });

  return (
    <>
      <PageHeader
        icon={<Carrot className="h-6 w-6 text-green-500" />}
        title="食材管理"
        description={`共 ${filtered.length}/${items.length} 种食材`}
        actions={
          <>
            <ExportButton text={exportIngredients(items as any)} filename="食材列表.txt" label="导出" size="sm" />
            <Link href="/ingredients/import">
              <Button variant="outline" size="sm"><Upload className="h-4 w-4 mr-2" />导入食材</Button>
            </Link>
            <Button size="sm" onClick={() => { setEditItem(null); setFormOpen(true); }}>
              <Plus className="h-4 w-4 mr-2" />添加食材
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

      <Card><CardContent className="pt-6"><IngredientTable items={filtered} onEdit={(item) => { setEditItem(item); setFormOpen(true); }} /></CardContent></Card>
      <IngredientForm key={editItem?.id || "new"} open={formOpen} onOpenChange={(o) => { setFormOpen(o); if (!o) setEditItem(null); }} editItem={editItem as any} />
    </>
  );
}
