import { getDb } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CookingPot, FlaskRoundIcon as Flask, BookOpen, Star, Carrot, Plus, Upload, CalendarDays, ShoppingCart, MessageSquarePlus, ChefHat, ArrowRight } from "lucide-react";
import { RECIPE_CATEGORIES, RECIPE_CATEGORY_COLORS } from "@/lib/constants";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = getDb();
  const [kitchenwareCount, seasoningCount, ingredientCount, recipeCount, feedbackCount, planCount, shoppingListCount, categoryAgg, recipes] = await Promise.all([
    db.kitchenware.count(),
    db.seasoning.count(),
    db.ingredient.count(),
    db.recipe.count(),
    db.feedback.count(),
    db.menuPlan.count(),
    db.shoppingList.count(),
    // 全量菜谱分类分布（按分类分组计数）
    db.recipe.groupBy({ by: ["category"], _count: { _all: true } }),
    db.recipe.findMany({ select: { id: true, name: true, category: true, totalTimeMinutes: true, difficulty: true, tags: true }, orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  // 分类菜谱统计（基于全部菜谱，按 8 个分类顺序展示，0 的分类也显示「暂无」）
  const countByCategory = new Map(categoryAgg.map((c) => [c.category, c._count._all]));
  const categoryCounts = RECIPE_CATEGORIES.map((c) => ({
    category: c,
    count: countByCategory.get(c) || 0,
  }));

  const today = new Date();
  const weekday = ["日", "一", "二", "三", "四", "五", "六"][today.getDay()];

  const stats = [
    { title: "厨房用品", value: kitchenwareCount, icon: CookingPot, href: "/kitchenware", desc: "锅碗瓢盆", color: "text-orange-500 bg-orange-50" },
    { title: "调料", value: seasoningCount, icon: Flask, href: "/seasonings", desc: "调味必备", color: "text-amber-500 bg-amber-50" },
    { title: "食材", value: ingredientCount, icon: Carrot, href: "/ingredients", desc: "生鲜食材", color: "text-green-500 bg-green-50" },
    { title: "菜谱", value: recipeCount, icon: BookOpen, href: "/recipes", desc: "美食库", color: "text-red-500 bg-red-50" },
    { title: "点评", value: feedbackCount, icon: Star, href: "/feedbacks", desc: "做菜记录", color: "text-yellow-500 bg-yellow-50" },
    { title: "菜单计划", value: planCount, icon: CalendarDays, href: "/menu-plan", desc: "本周安排", color: "text-blue-500 bg-blue-50" },
    { title: "采购清单", value: shoppingListCount, icon: ShoppingCart, href: "/shopping-list", desc: "一键采购", color: "text-purple-500 bg-purple-50" },
  ];

  const quickActions = [
    { label: "新增菜谱", href: "/recipes/new", icon: Plus, color: "bg-red-500" },
    { label: "导入菜谱", href: "/recipes/import", icon: Upload, color: "bg-orange-500" },
    { label: "安排菜单", href: "/menu-plan", icon: CalendarDays, color: "bg-blue-500" },
    { label: "生成采购清单", href: "/shopping-list", icon: ShoppingCart, color: "bg-purple-500" },
    { label: "记录点评", href: "/feedbacks", icon: MessageSquarePlus, color: "bg-green-500" },
    { label: "管理食材", href: "/ingredients", icon: Carrot, color: "bg-emerald-500" },
  ];

  return (
    <div className="space-y-6">
      {/* 顶部问候 */}
      <div className="rounded-xl bg-gradient-to-r from-orange-50 via-amber-50 to-yellow-50 border p-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ChefHat className="h-7 w-7 text-orange-500" />
            欢迎回来 👨‍🍳
          </h1>
          <p className="text-muted-foreground mt-1">
            {today.getMonth() + 1}月{today.getDate()}日 · 星期{weekday} · 厨房已有 {recipeCount} 道菜谱，今天想做点什么？
          </p>
        </div>
        <Link href="/menu-plan">
          <div className="bg-primary text-primary-foreground px-4 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-primary/90 transition-colors">
            <CalendarDays className="h-4 w-4" />安排今日菜单
          </div>
        </Link>
      </div>

      {/* 快捷操作 */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">快捷操作</h2>
          <span className="text-xs text-muted-foreground">常用功能一键直达</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map((action) => (
            <Link key={action.label} href={action.href}>
              <div className="group rounded-xl border bg-card p-4 flex flex-col items-center gap-2 hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer">
                <div className={`${action.color} text-white rounded-full p-2.5 group-hover:scale-110 transition-transform`}>
                  <action.icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-medium">{action.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* 数据总览 */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">数据总览</h2>
          <span className="text-xs text-muted-foreground">厨房数据一屏掌握</span>
        </div>
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-7">
          {stats.map((stat) => (
            <Link key={stat.title} href={stat.href}>
              <div className="rounded-xl border bg-card p-3 flex items-center gap-3 hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer h-full">
                <div className={`${stat.color} rounded-lg p-2 flex-shrink-0`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xl font-bold leading-tight">{stat.value}</div>
                  <div className="text-xs text-muted-foreground truncate">{stat.title}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* 菜品分类浏览 + 最新菜谱 */}
      <div className="grid gap-4 lg:grid-cols-5">
        {/* 分类浏览 */}
        <Card className="lg:col-span-2">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold">菜品分类</h2>
              <Link href="/recipes" className="text-xs text-muted-foreground hover:text-primary flex items-center gap-0.5">
                全部 <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {categoryCounts.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">还没有菜谱，快去添加吧</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {categoryCounts.map(({ category, count }) => (
                  <Link key={category} href={`/recipes?category=${category}`}>
                    <div className="flex items-center justify-between rounded-lg border p-2.5 hover:bg-accent transition-colors">
                      <Badge variant="secondary" className={RECIPE_CATEGORY_COLORS[category]}>{category}</Badge>
                      <span className={`text-sm font-medium ${count > 0 ? "" : "text-muted-foreground"}`}>
                        {count > 0 ? count : "暂无"}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 最新菜谱 */}
        <Card className="lg:col-span-3">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold">最新菜谱</h2>
              <Link href="/recipes" className="text-xs text-muted-foreground hover:text-primary flex items-center gap-0.5">
                查看全部 <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {recipes.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">还没有添加菜谱，从第一道菜开始吧</p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {recipes.map((r) => (
                  <Link key={r.id} href={`/recipes/${r.id}`}>
                    <div className="flex items-center justify-between rounded-lg border p-3 hover:bg-accent hover:shadow-sm transition-all">
                      <div className="min-w-0">
                        <div className="font-medium text-sm truncate">{r.name}</div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge variant="secondary" className={RECIPE_CATEGORY_COLORS[r.category]}>{r.category}</Badge>
                          <span className="text-xs text-muted-foreground">⏱ {r.totalTimeMinutes}分钟</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-0.5 flex-shrink-0">
                        {(() => { try { return r.tags ? JSON.parse(r.tags) : []; } catch { return []; } })().slice(0, 2).map((t: string) => (
                          <Badge key={t} variant="outline" className="text-[10px] px-1 py-0">{t}</Badge>
                        ))}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 预留扩展区：后续可在此扩展更多首页模块 */}
      <div className="rounded-xl border border-dashed p-4 flex items-center justify-center gap-2 text-xs text-muted-foreground opacity-70">
        <Plus className="h-3.5 w-3.5" />
        更多功能即将上线（后续可扩展：每周统计、购物偏好、节气菜谱推荐等）
      </div>
    </div>
  );
}
