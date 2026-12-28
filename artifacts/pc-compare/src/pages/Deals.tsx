import { MainLayout } from "@/components/layout/MainLayout";
import { useGetDeals, getGetDealsQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Tag, ExternalLink, Clock, Store } from "lucide-react";
import type { Deal } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function Deals() {
  const { t } = useLanguage();
  const { data: deals, isLoading, isError } = useGetDeals({ limit: 50 }, { query: { queryKey: getGetDealsQueryKey({ limit: 50 }) } });

  return (
    <MainLayout>
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center justify-center p-3 rounded-full bg-emerald-500/10 text-emerald-500 mb-4">
          <Tag className="h-8 w-8" />
        </div>
        <h1 className="text-4xl font-display font-bold mb-4">{t('deals.title')}</h1>
        <p className="text-lg text-muted-foreground">
          {t('deals.subtitle')}
        </p>
      </div>

      {isError ? (
        <div className="p-12 text-center border border-destructive/20 rounded-xl bg-destructive/5 text-destructive">
          {t('common.error')}
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="h-48 animate-pulse bg-muted/50 border-border/50" />
          ))}
        </div>
      ) : deals?.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground">{t('search.noResults')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {deals?.map(deal => (
            <DealCard key={deal.id} deal={deal} t={t} />
          ))}
        </div>
      )}
    </MainLayout>
  );
}

function DealCard({ deal, t }: { deal: Deal, t: (key: string) => string }) {
  return (
    <Card className="overflow-hidden border-emerald-500/20 bg-card hover:border-emerald-500/50 transition-colors relative flex flex-col hover-elevate">
      <div className="absolute top-0 end-0 bg-emerald-500 text-white font-bold px-4 py-1 rounded-bl-xl rtl:rounded-br-xl rtl:rounded-bl-none z-10 shadow-lg">
        {deal.discountPercent}% {t('deals.off')}
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="outline" className="bg-background">
            <Store className="h-3 w-3 me-1" />
            {deal.storeName}
          </Badge>
          <span className="text-xs text-muted-foreground uppercase">{deal.storeCountry}</span>
        </div>
        
        <Link href={`/product/${deal.product.id}`} className="hover:text-primary transition-colors">
          <h3 className="font-semibold text-lg leading-tight mb-2 line-clamp-2">{deal.product.name}</h3>
        </Link>
        
        <div className="mt-auto pt-4 flex items-end justify-between">
          <div>
            <div className="text-xs text-muted-foreground line-through mb-1">
              ${deal.originalPriceUsd.toFixed(2)}
            </div>
            <div className="font-mono text-3xl font-bold text-emerald-500">
              ${deal.salePriceUsd.toFixed(2)}
            </div>
          </div>
          
          <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-white" asChild>
            <a href={deal.productUrl} target="_blank" rel="noreferrer">
              {t('deals.buyNow')} <ExternalLink className="ms-2 h-3 w-3 rtl:-scale-x-100" />
            </a>
          </Button>
        </div>
        
        {deal.expiresAt && (
          <div className="mt-4 pt-3 border-t border-border/50 flex items-center text-xs text-muted-foreground">
            <Clock className="h-3 w-3 me-1" />
            {t('deals.expires')} {new Date(deal.expiresAt).toLocaleDateString()}
          </div>
        )}
      </div>
    </Card>
  );
}
