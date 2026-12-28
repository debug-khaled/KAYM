import { useGetPriceSummary, useGetTrendingProducts, getGetPriceSummaryQueryKey, getGetTrendingProductsQueryKey } from "@workspace/api-client-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Activity, Globe, Database, Tag, ArrowRight, TrendingDown } from "lucide-react";
import { useState } from "react";
import { useLocation, Link } from "wouter";
import { ProductCard, ProductCardSkeleton } from "@/components/ProductCard";
import { useLanguage } from "@/contexts/LanguageContext";

export function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [, setLocation] = useLocation();
  const { t, lang } = useLanguage();

  const { data: summary, isLoading: isSummaryLoading } = useGetPriceSummary({
    query: { queryKey: getGetPriceSummaryQueryKey() }
  });

  const { data: trending, isLoading: isTrendingLoading } = useGetTrendingProducts(
    { limit: 8 },
    { query: { queryKey: getGetTrendingProductsQueryKey({ limit: 8 }) } }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="py-20 md:py-32 flex flex-col items-center text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 border border-primary/20">
          <Activity className="h-4 w-4" />
          <span>Live market data across global retailers</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-display font-extrabold tracking-tight mb-6">
          {t('home.tagline')} <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-500">PC Hardware</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-10 max-w-2xl">
          {t('home.subtitle')}
        </p>

        <form onSubmit={handleSearch} className="w-full max-w-2xl relative flex items-center">
          <div className="absolute start-4 z-10 text-muted-foreground">
            <Search className="h-6 w-6" />
          </div>
          <Input 
            className="w-full h-16 ps-14 pe-32 text-lg rounded-2xl bg-card border-2 border-primary/20 focus-visible:border-primary shadow-lg shadow-primary/5"
            placeholder={t('home.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Button type="submit" size="lg" className="absolute end-2 h-12 rounded-xl px-6">
            {t('home.searchBtn')}
          </Button>
        </form>
      </section>

      {/* Stats Terminal */}
      <section className="mb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard 
            title={t('home.statsProducts')} 
            value={isSummaryLoading ? "---" : summary?.totalProducts.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US') || "0"} 
            icon={Database} 
            lang={lang}
          />
          <StatCard 
            title={t('home.statsStores')} 
            value={isSummaryLoading ? "---" : summary?.totalStores.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US') || "0"} 
            icon={Globe} 
            lang={lang}
          />
          <StatCard 
            title={t('home.statsDeals')} 
            value={isSummaryLoading ? "---" : summary?.topDealsCount.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US') || "0"} 
            icon={Tag} 
            highlight
            lang={lang}
          />
          <StatCard 
            title={t('home.statsRegions')} 
            value={isSummaryLoading ? "---" : summary?.totalRegions.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US') || "0"} 
            icon={Activity} 
            lang={lang}
          />
        </div>
      </section>

      {/* Trending Products */}
      <section className="mb-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-display font-bold flex items-center gap-3">
            <TrendingDown className="h-8 w-8 text-primary" />
            {t('home.trending')}
          </h2>
          <Button variant="outline" asChild>
            <Link href="/search">{t('home.viewAll')} <ArrowRight className="ms-2 h-4 w-4 rtl:rotate-180" /></Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isTrendingLoading
            ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : trending?.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>
      </section>
    </MainLayout>
  );
}

function StatCard({ title, value, icon: Icon, highlight = false, lang }: { title: string, value: string | number, icon: any, highlight?: boolean, lang?: string }) {
  return (
    <div className={`p-6 rounded-2xl border ${highlight ? 'border-primary/50 bg-primary/5' : 'border-border bg-card'} flex flex-col relative overflow-hidden group`}>
      <Icon className={`h-8 w-8 mb-4 ${highlight ? 'text-primary' : 'text-muted-foreground group-hover:text-primary transition-colors'}`} />
      <div className="text-sm text-muted-foreground font-medium mb-1">{title}</div>
      <div className={`text-3xl font-mono font-bold tracking-tight ${highlight ? 'text-primary' : 'text-foreground'}`}>
        {value}
      </div>
      <div className="absolute -end-4 -bottom-4 opacity-5 pointer-events-none transform group-hover:scale-110 transition-transform">
        <Icon className="h-32 w-32" />
      </div>
    </div>
  );
}
