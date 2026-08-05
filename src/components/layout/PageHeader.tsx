import { ReactNode } from "react";

/**
 * 统一页面头部：渐变横幅 + 图标 + 标题 + 描述 + 右侧操作区
 * 与首页欢迎横幅风格一致，保证全站头部统一
 */
type Props = {
  icon: ReactNode;
  title: string;
  description?: ReactNode;
  gradient?: string;
  actions?: ReactNode;
  className?: string;
};

export function PageHeader({ icon, title, description, gradient, actions, className }: Props) {
  return (
    <div className={`rounded-xl border p-5 flex items-center justify-between flex-wrap gap-4 ${gradient || "bg-gradient-to-r from-orange-50 via-amber-50 to-yellow-50"} ${className || ""}`}>
      <div className="flex items-center gap-3 min-w-0">
        <div className="rounded-lg bg-white/70 border p-2 flex-shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {description && <p className="text-muted-foreground text-sm mt-0.5">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex gap-2 flex-wrap flex-shrink-0">{actions}</div>}
    </div>
  );
}
