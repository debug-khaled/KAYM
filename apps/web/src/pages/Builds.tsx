import { MainLayout } from "@/components/layout/MainLayout";
import { useListBuilds, getListBuildsQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Layers, Cpu } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

export function Builds() {
  const { t } = useLanguage();
  const { data: builds, isLoading } = useListBuilds({}, { query: { queryKey: getListBuildsQueryKey({}) } });

  return (
    <MainLayout>
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-border pb-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-primary font-semibold mb-2 uppercase tracking-widest text-sm">
            <Layers className="h-4 w-4" /> Recommended Configurations
          </div>
          <h1 className="text-4xl font-display font-bold">{t('builds.title')}</h1>
          <p className="text-muted-foreground mt-3 text-lg">
            {t('builds.subtitle')}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-8">
          {[1, 2].map(i => (
            <Card key={i} className="animate-pulse bg-muted/20 border-border/50 h-64" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {builds?.map((build) => (
            <Card key={build.id} className="overflow-hidden border-border/50 hover:border-primary/30 transition-colors">
              <div className="flex flex-col lg:flex-row">
                {/* Build Info */}
                <div className="p-6 lg:w-1/3 bg-card border-r rtl:border-l border-border/50 flex flex-col">
                  <div className="flex gap-2 mb-4">
                    <Badge variant="default" className="bg-primary/20 text-primary hover:bg-primary/30 border-none">
                      {build.useCase === 'gaming' ? t('builds.gaming') : build.useCase === 'workstation' ? t('builds.workstation') : build.useCase}
                    </Badge>
                    <Badge variant="outline">
                      {build.budgetLabel === 'budget' ? t('builds.budget') : build.budgetLabel === 'mid-range' ? t('builds.midRange') : build.budgetLabel === 'high-end' ? t('builds.highEnd') : build.budgetLabel}
                    </Badge>
                  </div>
                  <h2 className="text-2xl font-bold mb-3">{build.name}</h2>
                  <p className="text-sm text-muted-foreground mb-6 flex-1">
                    {build.description}
                  </p>
                  
                  <div className="mt-auto pt-6 border-t border-border/50">
                    <div className="text-sm text-muted-foreground mb-1">{t('builds.totalPrice')} (USD)</div>
                    <div className="text-4xl font-mono font-bold text-foreground">
                      ${build.totalPriceUsd.toFixed(2)}
                    </div>
                  </div>
                </div>

                {/* Component List */}
                <div className="p-0 lg:w-2/3 bg-muted/5">
                  <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-border/50">
                    {build.components.map((comp, idx) => (
                      <div key={idx} className="p-4 flex items-start gap-4 hover:bg-muted/10 transition-colors">
                        <div className="h-10 w-10 shrink-0 bg-background rounded-lg border flex items-center justify-center">
                          <Cpu className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">{comp.role}</div>
                          <Link href={`/product/${comp.product.id}`} className="block hover:underline truncate font-medium text-sm">
                            {comp.product.name}
                          </Link>
                          <div className="text-sm font-mono text-muted-foreground mt-1">
                            ${comp.priceUsd.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </MainLayout>
  );
}
