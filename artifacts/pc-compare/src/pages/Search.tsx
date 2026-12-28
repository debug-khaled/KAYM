import { useSearchProducts, useListCategories, getSearchProductsQueryKey, getListCategoriesQueryKey } from "@workspace/api-client-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Search as SearchIcon, Filter, X } from "lucide-react";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

export function Search() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const { t } = useLanguage();
  
  const initialQ = searchParams.get("q") || "";
  const initialCat = searchParams.get("category") || "";
  
  const [q, setQ] = useState(initialQ);
  const [category, setCategory] = useState(initialCat);
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");

  // Update URL and trigger search
  const applyFilters = () => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    
    setLocation(`/search?${params.toString()}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') applyFilters();
  };

  const clearFilters = () => {
    setQ("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setLocation("/search");
  };

  const { data: categoriesData } = useListCategories({
    query: { queryKey: getListCategoriesQueryKey() }
  });

  const queryParams = {
    q: searchParams.get("q") || undefined,
    category: searchParams.get("category") || undefined,
    minPrice: searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
    maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
  };

  const { data: searchResults, isLoading, isError } = useSearchProducts(
    queryParams,
    { query: { queryKey: getSearchProductsQueryKey(queryParams) } }
  );

  return (
    <MainLayout>
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 shrink-0 space-y-6">
          <div className="sticky top-24 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Filter className="h-5 w-5" /> {t('search.filters')}
              </h2>
              {(q || category || minPrice || maxPrice) && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 px-2 text-xs">
                  <X className="h-3 w-3 me-1" /> {t('search.clearFilters')}
                </Button>
              )}
            </div>

            <Card className="p-4 space-y-4 border-border/50">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('search.searchLabel')}</label>
                <div className="relative">
                  <SearchIcon className="absolute start-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Keywords..." 
                    className="ps-9"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('search.category')}</label>
                <div className="flex flex-col gap-1">
                  <Button 
                    variant={category === "" ? "secondary" : "ghost"} 
                    className="justify-start h-8 text-sm"
                    onClick={() => { setCategory(""); setTimeout(applyFilters, 0); }}
                  >
                    {t('search.allCategories')}
                  </Button>
                  {categoriesData?.map(c => (
                    <Button 
                      key={c.slug}
                      variant={category === c.slug ? "secondary" : "ghost"} 
                      className="justify-start h-8 text-sm"
                      onClick={() => { setCategory(c.slug); setTimeout(applyFilters, 0); }}
                    >
                      {c.name}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Price Range (USD)</label>
                <div className="flex items-center gap-2">
                  <Input 
                    type="number" 
                    placeholder={t('search.minPrice')} 
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                  <span className="text-muted-foreground">-</span>
                  <Input 
                    type="number" 
                    placeholder={t('search.maxPrice')} 
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                </div>
              </div>

              <Button className="w-full" onClick={applyFilters}>{t('search.applyFilters')}</Button>
            </Card>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          <div className="mb-6">
            <h1 className="text-3xl font-display font-bold">
              {q ? `Results for "${q}"` : category ? `${categoriesData?.find(c => c.slug === category)?.name || 'Category'} Products` : t('search.title')}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isLoading ? t('common.loading') : `${searchResults?.total || 0} ${t('search.results')}`}
            </p>
          </div>

          {isError ? (
            <div className="p-12 text-center border border-destructive/20 rounded-xl bg-destructive/5 text-destructive">
              {t('common.error')}
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 9 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : searchResults?.products.length === 0 ? (
            <div className="p-16 text-center border border-dashed rounded-xl bg-muted/10">
              <SearchIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">{t('search.noResults')}</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                {t('search.noResultsHint')}
              </p>
              <Button variant="outline" className="mt-6" onClick={clearFilters}>{t('search.clearFilters')}</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchResults?.products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
