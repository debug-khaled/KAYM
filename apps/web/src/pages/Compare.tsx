import { MainLayout } from "@/components/layout/MainLayout";
import { useCompareProducts, useSearchProducts, getSearchProductsQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import type { Product, ProductDetail } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { X, Plus, Sparkles, Check, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

export function Compare() {
  const { t } = useLanguage();
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const { data: searchResults } = useSearchProducts(
    { q: searchQuery },
    { query: { enabled: searchQuery.length > 2, queryKey: getSearchProductsQueryKey({ q: searchQuery }) } }
  );

  const compareMutation = useCompareProducts();

  const handleAdd = (product: Product) => {
    if (selectedProducts.length < 4 && !selectedProducts.find(p => p.id === product.id)) {
      setSelectedProducts([...selectedProducts, product]);
      setSearchQuery("");
      setIsSearching(false);
    }
  };

  const handleRemove = (id: number) => {
    setSelectedProducts(selectedProducts.filter(p => p.id !== id));
  };

  const handleCompare = () => {
    if (selectedProducts.length > 1) {
      compareMutation.mutate({ data: { productIds: selectedProducts.map(p => p.id) } });
    }
  };

  return (
    <MainLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2">{t('compare.title')}</h1>
        <p className="text-muted-foreground">Select up to 4 components to compare specs and prices side-by-side.</p>
      </div>

      {/* Selection Area */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {selectedProducts.map((p, i) => (
          <Card key={p.id} className="relative overflow-hidden border-primary/30 bg-primary/5">
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute top-2 end-2 h-6 w-6 rounded-full hover:bg-destructive hover:text-destructive-foreground"
              onClick={() => handleRemove(p.id)}
            >
              <X className="h-4 w-4" />
            </Button>
            <CardContent className="p-4 pt-8">
              <div className="text-xs text-primary mb-1">{p.brand}</div>
              <div className="font-semibold text-sm line-clamp-2" title={p.name}>{p.name}</div>
            </CardContent>
          </Card>
        ))}

        {selectedProducts.length < 4 && (
          <Card className="border-dashed border-2 bg-transparent hover:bg-muted/50 transition-colors relative">
            <CardContent className="p-4 flex flex-col items-center justify-center h-full min-h-[100px]">
              {!isSearching ? (
                <Button variant="ghost" onClick={() => setIsSearching(true)} className="h-full w-full">
                  <Plus className="me-2 h-4 w-4" /> {t('compare.addProduct')}
                </Button>
              ) : (
                <div className="w-full space-y-2">
                  <div className="flex gap-2">
                    <Input 
                      autoFocus
                      placeholder={t('compare.addHint')} 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-8 text-sm"
                    />
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => { setIsSearching(false); setSearchQuery(""); }}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  {searchResults?.products && searchResults.products.length > 0 && (
                    <div className="absolute z-10 top-full start-0 end-0 mt-1 bg-popover border shadow-lg rounded-md overflow-hidden max-h-48 overflow-y-auto">
                      {searchResults.products.map(p => (
                        <button 
                          key={p.id}
                          className="w-full text-start px-3 py-2 text-sm hover:bg-muted border-b last:border-0"
                          onClick={() => handleAdd(p)}
                        >
                          <div className="font-medium truncate">{p.name}</div>
                          <div className="text-xs text-muted-foreground">${p.lowestPriceUsd}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {selectedProducts.length > 1 && !compareMutation.data && (
        <div className="flex justify-center mb-12">
          <Button size="lg" onClick={handleCompare} disabled={compareMutation.isPending} className="w-64">
            {compareMutation.isPending ? t('common.loading') : t('compare.title')}
          </Button>
        </div>
      )}

      {/* Comparison Results */}
      {compareMutation.data && (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* AI Summary */}
          <Card className="border-primary/30 bg-primary/5 relative overflow-hidden">
            <div className="absolute top-0 end-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -me-20 -mt-20 pointer-events-none"></div>
            <CardContent className="p-8">
              <div className="flex items-start gap-4">
                <div className="bg-primary/20 p-3 rounded-xl mt-1">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-bold mb-2">AI Analysis</h3>
                  <div className="prose dark:prose-invert max-w-none text-muted-foreground">
                    {compareMutation.data.aiSummary}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Comparison Table */}
          <div className="rounded-xl border bg-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="w-[200px] border-r rtl:border-l">{t('compare.spec')}</TableHead>
                  {compareMutation.data.products.map(detail => (
                    <TableHead key={detail.product.id} className="align-top p-6 relative">
                      {compareMutation.data.bestValueProductId === detail.product.id && (
                        <div className="absolute top-0 start-0 end-0 h-1 bg-emerald-500"></div>
                      )}
                      <div className="flex flex-col gap-2">
                        {compareMutation.data.bestValueProductId === detail.product.id && (
                          <span className="text-emerald-500 text-xs font-bold uppercase flex items-center gap-1">
                            <Check className="h-3 w-3" /> {t('compare.best')}
                          </span>
                        )}
                        <span className="font-bold text-base">{detail.product.name}</span>
                        <Link href={`/product/${detail.product.id}`} className="text-primary text-sm hover:underline flex items-center">
                          View details <ChevronRight className="h-3 w-3 ms-1 rtl:-scale-x-100" />
                        </Link>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* Price Row */}
                <TableRow>
                  <TableCell className="font-semibold bg-muted/10 border-r rtl:border-l">{t('product.lowestPrice')}</TableCell>
                  {compareMutation.data.products.map(detail => (
                    <TableCell key={detail.product.id} className="font-mono text-lg font-bold">
                      ${detail.product.lowestPriceUsd?.toFixed(2) || 'N/A'}
                    </TableCell>
                  ))}
                </TableRow>
                
                {/* Dynamic Spec Rows */}
                {/* Extract all unique spec keys across selected products */}
                {Array.from(new Set(compareMutation.data.products.flatMap(d => Object.keys(d.product.specs || {})))).map(specKey => (
                  <TableRow key={specKey}>
                    <TableCell className="font-medium text-muted-foreground bg-muted/5 border-r rtl:border-l">{specKey}</TableCell>
                    {compareMutation.data.products.map(detail => (
                      <TableCell key={detail.product.id}>
                        {detail.product.specs[specKey] || '-'}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

    </MainLayout>
  );
}
