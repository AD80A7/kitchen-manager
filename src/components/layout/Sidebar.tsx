"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Home,
  CookingPot,
  FlaskRoundIcon as Flask,
  Carrot,
  BookOpen,
  CalendarDays,
  ShoppingCart,
  Star,
  ChefHat,
} from "lucide-react";

const navItems = [
  { href: "/", label: "首页", icon: Home },
  { href: "/kitchenware", label: "厨房用品", icon: CookingPot },
  { href: "/seasonings", label: "调料管理", icon: Flask },
  { href: "/ingredients", label: "食材管理", icon: Carrot },
  { href: "/recipes", label: "菜谱管理", icon: BookOpen },
  { href: "/menu-plan", label: "菜单安排", icon: CalendarDays },
  { href: "/shopping-list", label: "采购清单", icon: ShoppingCart },
  { href: "/feedbacks", label: "点评记录", icon: Star },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-56 border-r bg-sidebar md:flex md:flex-col">
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <ChefHat className="h-6 w-6 text-primary" />
        <span className="font-semibold text-lg">厨房管家</span>
      </div>
      <nav className="flex-1 overflow-auto py-4 px-3">
        <div className="flex flex-col gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                "hover:bg-accent hover:text-accent-foreground",
                pathname === item.href
                  ? "bg-accent text-accent-foreground font-medium"
                  : "text-muted-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
      <div className="border-t p-4 text-xs text-muted-foreground">
        厨房管理系统 v1.0
      </div>
    </aside>
  );
}

export function MobileNav() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t bg-background md:hidden">
      <nav className="flex items-center justify-around px-2 py-1">
        {navItems.slice(0, 5).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] transition-colors",
              pathname === item.href
                ? "text-primary font-medium"
                : "text-muted-foreground"
            )}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
