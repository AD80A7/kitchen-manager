"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Upload, Search, X, FlaskRound } from "lucide-react";
import { SeasoningTable } from "@/components/kitchen/SeasoningTable";
import { SeasoningForm } from "@/components/kitchen/SeasoningForm";
import { ExportButton } from "@/components/ui/export-button";
import { exportSeasonings } from "@/lib/export-utils";
import { SEASONING_CATEGORIES } from "@/lib/constants";
import { PageHeader } from "@/components/layout/PageHeader";

type SeasoningItem = {
  id: string; name: string; icon: string; category: string;
  functionDescription: string | null; source: string | null; brand: string | null;
  remainingQuantity: number; unit: string; notes: string | null;
  storageMethod: string | null; storageDuration: number | null; storageDurationUnit: string | null;
};

type Props = { items: SeasoningItem[] };

const FILTER_CATEGORIES = ["全部", ...SEASONING_CATEGORIES];

export function SeasoningsClient({ items }: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<SeasoningItem | null>(null);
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
        icon={<FlaskRound className="h-6 w-6 text-amber-500" />}
        title="调料管理"
        description={`共 ${filtered.length}/${items.length} 种调料`}
        actions={
          <>
            <ExportButton text={exportSeasonings(items as any)} filename="调料列表.txt" label="导出" size="sm" />
            <Link href="/seasonings/import">
              <Button variant="outline" size="sm"><Upload className="h-4 w-4 mr-2" />导入调料</Button>
            </Link>
            <Button onClick={() => { setEditItem(null); setFormOpen(true); }}>
              <Plus className="h-4 w-4 mr-2" />添加调料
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
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            {FILTER_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card><CardContent className="pt-6"><SeasoningTable items={filtered} onEdit={(item) => { setEditItem(item); setFormOpen(true); }} /></CardContent></Card>
      <SeasoningForm key={editItem?.id || "new"} open={formOpen} onOpenChange={(o) => { setFormOpen(o); if (!o) setEditItem(null); }} editItem={editItem as any} />
    </>
  );
}
