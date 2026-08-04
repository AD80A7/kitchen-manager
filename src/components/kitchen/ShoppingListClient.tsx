"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { getAggregatedShoppingItems, createShoppingList, deleteShoppingList, toggleShoppingItem } from "@/lib/actions/shopping-lists";
import { toast } from "sonner";
import { Plus, ShoppingCart, Trash2, Printer, CheckCheck } from "lucide-react";

type Plan = { id: string; name: string; recipeIds: string; mealType: string };
type ShoppingItem = { id: string; ingredientId: string | null; seasoningId: string | null; name: string; quantity: number; unit: string; purchased: boolean; notes: string | null };
type ShoppingList = { id: string; name: string; sourcePlanIds: string; createdAt: string; items: ShoppingItem[] };

type Props = { plans: Plan[]; lists: ShoppingList[] };

export function ShoppingListClient({ plans, lists }: Props) {
  const [selectedPlanIds, setSelectedPlanIds] = useState<string[]>([]);
  const [aggregated, setAggregated] = useState<{ ingredients: any[]; seasonings: any[] } | null>(null);
  const [listName, setListName] = useState("");
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  async function handleGenerate() {
    if (selectedPlanIds.length === 0) { toast.error("请至少选择一个菜单计划"); return; }
    if (!listName.trim()) { toast.error("请输入清单名称"); return; }
    setLoading(true);
    try {
      const items = await getAggregatedShoppingItems(selectedPlanIds);

      const allItems = [
        ...items.ingredients.map((i) => ({ name: i.name, quantity: i.quantity, unit: i.unit })),
        ...items.seasonings.map((s) => ({ name: s.name, quantity: s.quantity, unit: s.unit })),
      ];

      await createShoppingList({
        name: listName,
        sourcePlanIds: JSON.stringify(selectedPlanIds),
        items: allItems,
      });
      toast.success("采购清单已生成");
      setAggregated(null);
      setListName("");
      setSelectedPlanIds([]);
    } catch (e) { toast.error("生成失败"); }
    finally { setLoading(false); }
  }

  async function handlePreview() {
    if (selectedPlanIds.length === 0) { toast.error("请至少选择一个菜单计划"); return; }
    const items = await getAggregatedShoppingItems(selectedPlanIds);
    setAggregated(items);
  }

  async function handleDelete() {
    if (!deleteId) return;
    try { await deleteShoppingList(deleteId); toast.success("已删除"); }
    catch { toast.error("删除失败"); }
    finally { setDeleteId(null); }
  }

  async function handleTogglePurchased(id: string, purchased: boolean) {
    try { await toggleShoppingItem(id, purchased); }
    catch { toast.error("操作失败"); }
  }

  function handlePrint() { window.print(); }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">采购清单</h1>
          <p className="text-muted-foreground">从菜单自动生成采购清单，支持合并多次购买</p>
        </div>
        <Button variant="outline" onClick={handlePrint}><Printer className="h-4 w-4 mr-2" />打印</Button>
      </div>

      {/* Generate */}
      <Card>
        <CardHeader><CardTitle className="text-lg">生成采购清单</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>选择菜单计划（可多选，会合并同类项）</Label>
            <div className="border rounded-lg p-3 mt-2 space-y-1 max-h-48 overflow-y-auto">
              {plans.length === 0 ? (
                <p className="text-sm text-muted-foreground">还没有菜单计划，先去「菜单安排」创建</p>
              ) : (
                plans.map((plan) => {
                  const recipeCount = (() => { try { return JSON.parse(plan.recipeIds).length; } catch { return 0; } })();
                  return (
                    <label key={plan.id} className="flex items-center gap-3 p-1.5 hover:bg-accent rounded cursor-pointer">
                      <Checkbox
                        checked={selectedPlanIds.includes(plan.id)}
                        onCheckedChange={() => {
                          setSelectedPlanIds((prev) =>
                            prev.includes(plan.id) ? prev.filter((x) => x !== plan.id) : [...prev, plan.id]
                          );
                        }}
                      />
                      <span className="flex-1 text-sm">{plan.name}</span>
                      <span className="text-xs text-muted-foreground">{plan.mealType} · {recipeCount}道菜</span>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Label htmlFor="listName">清单名称</Label>
              <Input id="listName" value={listName} onChange={(e) => setListName(e.target.value)} placeholder="如：周末采购" />
            </div>
            <Button variant="outline" onClick={handlePreview}>预览合并</Button>
            <Button onClick={handleGenerate} disabled={loading}>
              <ShoppingCart className="h-4 w-4 mr-2" />生成清单
            </Button>
          </div>

          {aggregated && (
            <div className="border rounded-lg p-4 space-y-3">
              <h3 className="font-medium">合并预览</h3>
              {aggregated.ingredients.length > 0 && (
                <div>
                  <Label>食材</Label>
                  <ul className="list-disc list-inside text-sm">
                    {aggregated.ingredients.map((i, idx) => (
                      <li key={idx}>{i.name} {i.quantity} {i.unit}</li>
                    ))}
                  </ul>
                </div>
              )}
              {aggregated.seasonings.length > 0 && (
                <div>
                  <Label>调料</Label>
                  <ul className="list-disc list-inside text-sm">
                    {aggregated.seasonings.map((s, idx) => (
                      <li key={idx}>{s.name} {s.quantity} {s.unit}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Existing lists */}
      <Card>
        <CardHeader><CardTitle className="text-lg">已有采购清单</CardTitle></CardHeader>
        <CardContent>
          {lists.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">还没有创建采购清单</p>
          ) : (
            <div className="space-y-6">
              {lists.map((list) => {
                const purchasedCount = list.items.filter((i) => i.purchased).length;
                return (
                  <Card key={list.id} className="border">
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-semibold">{list.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            共{list.items.length}项 · 已购{purchasedCount}项
                          </p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteId(list.id)}>
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>

                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-10"></TableHead>
                            <TableHead>物品</TableHead>
                            <TableHead className="text-center">数量</TableHead>
                            <TableHead>单位</TableHead>
                            <TableHead>备注</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {list.items.map((item) => (
                            <TableRow key={item.id} className={item.purchased ? "opacity-50" : ""}>
                              <TableCell>
                                <Checkbox
                                  checked={item.purchased}
                                  onCheckedChange={() => handleTogglePurchased(item.id, item.purchased)}
                                />
                              </TableCell>
                              <TableCell className={item.purchased ? "line-through" : ""}>{item.name}</TableCell>
                              <TableCell className="text-center">{item.quantity}</TableCell>
                              <TableCell>{item.unit}</TableCell>
                              <TableCell className="text-muted-foreground">{item.notes || "-"}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>删除后无法恢复</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
