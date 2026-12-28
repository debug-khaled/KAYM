import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Product } from "@workspace/api-client-react";
import { Store, Tag } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { t } = useLanguage();
  return (
    <Link href={`/product/${product.id}`} className="block h-full transition-transform hover:-translate-y-1">
      <Card className="h-full overflow-hidden border-border/50 hover:border-primary/50 transition-colors bg-card hover-elevate">
        <CardContent className="p-0 flex flex-col h-full">
          <div className="relative aspect-video bg-muted/30 p-6 flex items-center justify-center">
            {product.imageUrl ? (
              <img 
                src={product.imageUrl} 
                alt={product.name} 
                className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal"
              />
            ) : (
              <div className="text-muted-foreground/30 flex flex-col items-center">
                <Tag className="h-12 w-12 mb-2" />
                <span className="text-xs uppercase tracking-widest font-mono">{t('product.noImage')}</span>
              </div>
            )}
            <div className="absolute top-3 end-3">
              <Badge variant="secondary" className="bg-background/80 backdrop-blur font-mono">
                {product.category}
              </Badge>
            </div>
          </div>
          
          <div className="p-5 flex flex-col flex-1">
            <div className="text-xs font-mono text-primary mb-1 uppercase tracking-wider">{product.brand}</div>
            <h3 className="font-semibold text-lg leading-tight mb-2 line-clamp-2">{product.name}</h3>
            
            <div className="mt-auto pt-4 flex items-end justify-between">
              <div>
                <div className="text-xs text-muted-foreground mb-1">{t('product.lowestPrice')}</div>
                <div className="font-mono text-xl font-bold text-foreground">
                  {product.lowestPriceUsd ? `$${product.lowestPriceUsd.toFixed(2)}` : t('product.outOfStock')}
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-md">
                <Store className="h-3 w-3" />
                <span>{product.storeCount} {t('product.stores')}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <Card className="h-full overflow-hidden border-border/50">
      <CardContent className="p-0 flex flex-col h-full">
        <div className="aspect-video bg-muted/50 animate-pulse" />
        <div className="p-5 flex flex-col flex-1 gap-3">
          <div className="h-3 w-16 bg-muted rounded animate-pulse" />
          <div className="h-5 w-full bg-muted rounded animate-pulse" />
          <div className="h-5 w-2/3 bg-muted rounded animate-pulse" />
          <div className="mt-auto pt-4 flex justify-between">
            <div className="h-8 w-24 bg-muted rounded animate-pulse" />
            <div className="h-6 w-20 bg-muted rounded animate-pulse" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
