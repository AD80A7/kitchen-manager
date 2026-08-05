"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { getAggregatedShoppingItems, createShoppingList, deleteShoppingList, toggleShoppingItem } from "@/lib/actions/shopping-lists";
import { toast } from "sonner";
import { Plus, Trash2, Printer, ChevronDown, ChevronRight, Search, X, ShoppingCart } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";

type Plan = { id: string; name: string; recipeIds: string; mealType: string; date: string; completed: boolean };
type ShoppingItem = { id: string; ingredientId: string | null; seasoningId: string | null; name: string; quantity: number; unit: string; purchased: boolean; notes: string | null };
type ShoppingList = { id: string; name: string; sourcePlanIds: string; createdAt: string; items: ShoppingItem[] };
type AggIngredient = { name: string; quantity: number; unit: string; recipes: string[] };

type Props = { plans: Plan[]; lists: ShoppingList[] };

const MEAL_TYPES = ["早餐", "午餐", "晚餐"];

export function ShoppingListClient({ plans, lists }: Props) {
  const [selectedPlanIds, setSelectedPlanIds] = useState<string[]>([]);
  const [aggregated, setAggregated] = useState<{ ingredients: AggIngredient[] } | null>(null);
  const [listName, setListName] = useState("");
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // 选择区筛选
  const [mealFilter, setMealFilter] = useState("全部");
  const [statusFilter, setStatusFilter] = useState("全部");
  const [search, setSearch] = useState("");

  // 已有清单展开
  const [expandedListId, setExpandedListId] = useState<string | null>(null);

  const filteredPlans = plans.filter((p) => {
    if (mealFilter !== "全部" && p.mealType !== mealFilter) return false;
    if (statusFilter === "已完成" && !p.completed) return false;
    if (statusFilter === "未完成" && p.completed) return false;
    if (search && !p.name.includes(search)) return false;
    return true;
  });

  async function handleGenerate() {
    if (selectedPlanIds.length === 0) { toast.error("请至少选择一个菜单计划"); return; }
    if (!listName.trim()) { toast.error("请输入清单名称"); return; }
    setLoading(true);
    try {
      const items = await getAggregatedShoppingItems(selectedPlanIds);

      // 只生成食材，忽略调料；把菜谱名记入备注
      const allItems = items.ingredients.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        unit: i.unit,
        notes: i.recipes.join("、"),
      }));

      await createShoppingList({
        name: listName,
        sourcePlanIds: JSON.stringify(selectedPlanIds),
        items: allItems,
      });
      toast.success("采购清单已生成（仅食材）");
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
      <PageHeader
        icon={<ShoppingCart className="h-6 w-6 text-purple-500" />}
        title="采购清单"
        description={`共 ${lists.length} 个清单 · 自动汇总食材（不含调料）`}
        actions={
          <Button variant="outline" onClick={handlePrint}><Printer className="h-4 w-4 mr-2" />打印</Button>
        }
      />

      {/* 生成采购清单 */}
      <Card>
        <CardHeader><CardTitle className="text-lg">生成采购清单</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {/* 筛选器 */}
          <div className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input className="pl-9 pr-9 h-8 text-xs" placeholder="搜索计划名称..." value={search} onChange={(e) => setSearch(e.target.value)} />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-xs text-muted-foreground whitespace-nowrap">餐别</Label>
              <Select value={mealFilter} onValueChange={setMealFilter}>
                <SelectTrigger className="w-24 h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部</SelectItem>
                  {MEAL_TYPES.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-xs text-muted-foreground whitespace-nowrap">状态</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-24 h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部</SelectItem>
                  <SelectItem value="未完成">未完成</SelectItem>
                  <SelectItem value="已完成">已完成</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <span className="text-xs text-muted-foreground ml-auto">匹配 {filteredPlans.length} 个</span>
          </div>

          {/* 计划列表表格 */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>选择菜单计划（可多选，合并同类食材）</Label>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setSelectedPlanIds(filteredPlans.map((p) => p.id))}>全选当前</Button>
                <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setSelectedPlanIds([])}>清空</Button>
              </div>
            </div>
            {filteredPlans.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">没有匹配的菜单计划，先去「菜单安排」创建</p>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-8"></TableHead>
                      <TableHead>计划名称</TableHead>
                      <TableHead>餐别</TableHead>
                      <TableHead className="text-center">菜数</TableHead>
                      <TableHead className="text-center">状态</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPlans.map((plan) => {
                      const recipeCount = (() => { try { return JSON.parse(plan.recipeIds).length; } catch { return 0; } })();
                      return (
                        <TableRow key={plan.id} className={`cursor-pointer ${selectedPlanIds.includes(plan.id) ? "bg-accent" : ""}`} onClick={() => {
                          setSelectedPlanIds((prev) => prev.includes(plan.id) ? prev.filter((x) => x !== plan.id) : [...prev, plan.id]);
                        }}>
                          <TableCell>
                            <Checkbox
                              checked={selectedPlanIds.includes(plan.id)}
                              onCheckedChange={() => {
                                setSelectedPlanIds((prev) => prev.includes(plan.id) ? prev.filter((x) => x !== plan.id) : [...prev, plan.id]);
                              }}
                              onClick={(e) => e.stopPropagation()}
                            />
                          </TableCell>
                          <TableCell className="font-medium">{plan.name}</TableCell>
                          <TableCell><Badge variant="secondary" className="text-xs">{plan.mealType}</Badge></TableCell>
                          <TableCell className="text-center">{recipeCount}道</TableCell>
                          <TableCell className="text-center">
                            {plan.completed ? <Badge variant="outline" className="text-xs text-green-600">已完成</Badge> : <Badge variant="outline" className="text-xs text-muted-foreground">未完成</Badge>}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>

          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Label htmlFor="listName">清单名称</Label>
              <Input id="listName" value={listName} onChange={(e) => setListName(e.target.value)} placeholder="如：周末采购" />
            </div>
            <Button variant="outline" onClick={handlePreview}>预览合并</Button>
            <Button onClick={handleGenerate} disabled={loading}>
              <Plus className="h-4 w-4 mr-2" />生成清单
            </Button>
          </div>

          {aggregated && (
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-muted/40 px-4 py-2.5 flex items-center justify-between">
                <h3 className="font-medium text-sm">合并预览（仅食材 · 共{aggregated.ingredients.length}种）</h3>
                <span className="text-xs text-muted-foreground">同种食材已合并，用量为合计</span>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>食材</TableHead>
                    <TableHead className="text-center">合计用量</TableHead>
                    <TableHead className="hidden md:table-cell">对应菜谱</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {aggregated.ingredients.length === 0 ? (
                    <TableRow><TableCell colSpan={3} className="text-center py-6 text-muted-foreground">所选计划没有食材</TableCell></TableRow>
                  ) : (
                    aggregated.ingredients.map((i, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="font-medium">{i.name}</TableCell>
                        <TableCell className="text-center">{i.quantity} {i.unit}</TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="flex flex-wrap gap-1">
                            {i.recipes.map((r) => <Badge key={r} variant="outline" className="text-[10px] px-1.5 py-0">{r}</Badge>)}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 已有采购清单 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">已有采购清单</CardTitle>
            <span className="text-sm text-muted-foreground">共 {lists.length} 个</span>
          </div>
        </CardHeader>
        <CardContent>
          {lists.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">还没有创建采购清单</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-8"></TableHead>
                    <TableHead>清单名称</TableHead>
                    <TableHead className="text-center">食材项</TableHead>
                    <TableHead className="text-center">已购</TableHead>
                    <TableHead className="hidden md:table-cell">创建时间</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lists.map((list) => {
                    const purchasedCount = list.items.filter((i) => i.purchased).length;
                    const allDone = list.items.length > 0 && purchasedCount === list.items.length;
                    return (
                      <React.Fragment key={list.id}>
                        <TableRow className="cursor-pointer" onClick={() => setExpandedListId(expandedListId === list.id ? null : list.id)}>
                          <TableCell>
                            {expandedListId === list.id ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                          </TableCell>
                          <TableCell>
                            <span className="font-medium">{list.name}</span>
                            {allDone && <Badge className="ml-2 text-[10px] bg-green-100 text-green-700 hover:bg-green-100">已全部购买</Badge>}
                          </TableCell>
                          <TableCell className="text-center">{list.items.length}项</TableCell>
                          <TableCell className="text-center">
                            <span className={allDone ? "text-green-600 font-medium" : "text-muted-foreground"}>{purchasedCount} / {list.items.length}</span>
                          </TableCell>
                          <TableCell className="hidden md:table-cell text-xs text-muted-foreground">{new Date(list.createdAt).toLocaleString("zh-CN")}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setDeleteId(list.id); }}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </TableCell>
                        </TableRow>
                        {expandedListId === list.id && (
                          <TableRow key={`${list.id}-detail`} className="bg-muted/30">
                            <TableCell colSpan={6} className="p-0">
                              <div className="overflow-x-auto">
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead className="w-10"></TableHead>
                                      <TableHead>食材</TableHead>
                                      <TableHead className="text-center">数量</TableHead>
                                      <TableHead>单位</TableHead>
                                      <TableHead className="hidden md:table-cell">对应菜谱</TableHead>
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
                                        <TableCell className="hidden md:table-cell">
                                          {item.notes ? (
                                            <div className="flex flex-wrap gap-1">
                                              {item.notes.split(/[、,，]/).filter(Boolean).map((n) => <Badge key={n} variant="outline" className="text-[10px] px-1.5 py-0">{n}</Badge>)}
                                            </div>
                                          ) : <span className="text-muted-foreground">-</span>}
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                    {list.items.length === 0 && (
                                      <TableRow><TableCell colSpan={5} className="text-center py-4 text-muted-foreground">无食材项</TableCell></TableRow>
                                    )}
                                  </TableBody>
                                </Table>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    );
                  })}
                </TableBody>
              </Table>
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
