import { getDb } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Clock, Users, Signal, Pencil } from "lucide-react";
import { DIFFICULTY_MAP } from "@/lib/constants";
import { RecipeExportButton } from "@/components/kitchen/RecipeExportButton";
import { PageHeader } from "@/components/layout/PageHeader";

export const dynamic = "force-dynamic";

export default async function RecipeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const db = getDb();
  const { id } = await params;
  const recipe = await db.recipe.findUnique({
    where: { id },
    include: {
      ingredients: { include: { ingredient: true } },
      steps: { orderBy: { stepOrder: "asc" } },
      seasonings: { include: { seasoning: true } },
      feedbacks: { orderBy: { createdAt: "desc" }, take: 5 },
    },
  });

  if (!recipe) notFound();

  const totalStepTime = recipe.steps.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        icon={<Link href="/recipes"><Button variant="ghost" size="icon" className="h-9 w-9"><ArrowLeft className="h-5 w-5" /></Button></Link>}
        title={recipe.name}
        description={recipe.description || undefined}
        actions={
          <>
            <Link href={`/recipes/${recipe.id}/edit`}>
              <Button variant="outline"><Pencil className="h-4 w-4 mr-2" />编辑</Button>
            </Link>
            <RecipeExportButton recipe={recipe as any} />
          </>
        }
      />

      {/* Image */}
      {recipe.imageUrl && (
        <div className="rounded-lg overflow-hidden max-h-80">
          <img src={recipe.imageUrl} alt={recipe.name} className="w-full h-80 object-cover" />
        </div>
      )}

      {/* Meta */}
      <div className="flex flex-wrap gap-4">
        <Badge variant="secondary" className="text-sm px-3 py-1">{recipe.category}</Badge>
        <div className="flex items-center gap-1 text-sm text-muted-foreground"><Signal className="h-4 w-4" />{DIFFICULTY_MAP[recipe.difficulty]}</div>
        <div className="flex items-center gap-1 text-sm text-muted-foreground"><Clock className="h-4 w-4" />{recipe.totalTimeMinutes} 分钟</div>
        <div className="flex items-center gap-1 text-sm text-muted-foreground"><Users className="h-4 w-4" />{recipe.servings} 人份</div>
      </div>

      {/* Tags */}
      {recipe.tags && (
        <div className="flex flex-wrap gap-1.5">
          {(JSON.parse(recipe.tags) as string[]).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
          ))}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Ingredients */}
        <Card>
          <CardHeader><CardTitle className="text-lg">食材清单</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {recipe.ingredients.map((ri) => (
                <li key={ri.id} className="flex justify-between text-sm">
                  <span>{ri.ingredient.name}{ri.notes ? `（${ri.notes}）` : ""}</span>
                  <span className="text-muted-foreground">{ri.quantity} {ri.unit}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Seasonings */}
        <Card>
          <CardHeader><CardTitle className="text-lg">调料</CardTitle></CardHeader>
          <CardContent>
            {recipe.seasonings.length === 0 ? (
              <p className="text-sm text-muted-foreground">无</p>
            ) : (
              <ul className="space-y-2">
                {recipe.seasonings.map((rs) => (
                  <li key={rs.id} className="flex justify-between text-sm">
                    <span>{rs.seasoning.icon} {rs.seasoning.name}</span>
                    <span className="text-muted-foreground">{rs.quantity} {rs.unit}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Steps */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">步骤（合计约 {totalStepTime} 分钟）</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {["食材预处理", "调料预调", "烹饪过程", "出锅收尾"].map((phase) => {
            const phaseSteps = recipe.steps.filter((s) => s.phase === phase).sort((a, b) => a.stepOrder - b.stepOrder);
            if (phaseSteps.length === 0) return null;
            const phaseIcons: Record<string, string> = { "食材预处理": "🥬", "调料预调": "🧂", "烹饪过程": "🍳", "出锅收尾": "🍽️" };
            const phaseTime = phaseSteps.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
            return (
              <div key={phase}>
                <div className="flex items-center gap-2 mb-2 text-sm font-medium text-muted-foreground">
                  <span>{phaseIcons[phase]}</span> {phase}
                  {phaseTime > 0 && <span className="text-xs">（约{phaseTime}分钟）</span>}
                </div>
                <div className="space-y-3 pl-1">
                  {phaseSteps.map((step) => (
                    <div key={step.id} className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                        {step.stepOrder}
                      </div>
                      <div className="flex-1 space-y-1">
                        <p>{step.description}</p>
                        <div className="flex gap-4 text-xs text-muted-foreground">
                          {step.durationMinutes ? <span>⏱ {step.durationMinutes}分钟</span> : null}
                          {step.tips ? <span>💡 {step.tips}</span> : null}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Feedbacks */}
      {recipe.feedbacks.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-lg">最近点评</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recipe.feedbacks.map((fb) => (
                <div key={fb.id} className="text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-yellow-500">{"★".repeat(fb.rating)}{"☆".repeat(5 - fb.rating)}</span>
                    <span className="text-muted-foreground">第{fb.usageCount}次做</span>
                  </div>
                  {fb.reviewText && <p className="text-muted-foreground mt-1">{fb.reviewText}</p>}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
