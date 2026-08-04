import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CookingPot, FlaskRoundIcon as Flask, BookOpen, Star, Carrot, ChefHat } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [kitchenwareCount, seasoningCount, ingredientCount, recipeCount, feedbackCount] = await Promise.all([
    db.kitchenware.count(),
    db.seasoning.count(),
    db.ingredient.count(),
    db.recipe.count(),
    db.feedback.count(),
  ]);

  const recentRecipes = await db.recipe.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const lowStockSeasonings = await db.seasoning.findMany({
    where: { remainingQuantity: { lte: 1 } },
    take: 5,
  });

  const stats = [
    { title: "厨房用品", value: kitchenwareCount, icon: CookingPot, href: "/kitchenware" },
    { title: "调料", value: seasoningCount, icon: Flask, href: "/seasonings" },
    { title: "食材", value: ingredientCount, icon: Carrot, href: "/ingredients" },
    { title: "菜谱", value: recipeCount, icon: BookOpen, href: "/recipes" },
    { title: "点评", value: feedbackCount, icon: Star, href: "/feedbacks" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">首页</h1>
        <p className="text-muted-foreground">欢迎回来，看看今天做什么菜？</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => (
          <Link key={stat.title} href={stat.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BookOpen className="h-5 w-5" />最近菜谱
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentRecipes.length === 0 ? (
              <p className="text-sm text-muted-foreground">还没有添加菜谱，去「菜谱管理」添加你的第一道菜吧！</p>
            ) : (
              <ul className="space-y-2">
                {recentRecipes.map((recipe) => (
                  <li key={recipe.id} className="flex items-center justify-between text-sm">
                    <span>{recipe.name}</span>
                    <span className="text-muted-foreground">{recipe.category} · {recipe.totalTimeMinutes}分钟</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Flask className="h-5 w-5" />库存提醒
            </CardTitle>
          </CardHeader>
          <CardContent>
            {lowStockSeasonings.length === 0 ? (
              <p className="text-sm text-muted-foreground">库存充足</p>
            ) : (
              <ul className="space-y-2">
                {lowStockSeasonings.map((s) => (
                  <li key={s.id} className="flex items-center justify-between text-sm">
                    <span>{s.icon} {s.name}</span>
                    <span className="text-red-500 font-medium">余量: {s.remainingQuantity}{s.unit}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
