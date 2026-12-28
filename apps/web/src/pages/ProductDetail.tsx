import { useGetProduct, getGetProductQueryKey } from "@workspace/api-client-react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, ExternalLink, MapPin, Store, TrendingDown } from "lucide-react";
import { Link, useParams } from "wouter";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ProductCard } from "@/components/ProductCard";
import { useLanguage } from "@/contexts/LanguageContext";

export function ProductDetail() {
  const params = useParams();
  const id = params.id ? parseInt(params.id, 10) : 0;
  const { t } = useLanguage();

  const { data: detail, isLoading, isError } = useGetProduct(id, {
    query: {
      enabled: !!id,
      queryKey: getGetProductQueryKey(id)
    }
  });

  if (isError) {
    return (
      <MainLayout>
        <div className="py-20 text-center">
          <h2 className="text-2xl font-bold mb-4">{t('common.error')} - {t('common.notFound')}</h2>
          <Button asChild><Link href="/search"><ArrowLeft className="me-2 h-4 w-4 rtl:rotate-180"/> {t('common.goHome')}</Link></Button>
        </div>
      </MainLayout>
    );
  }

  if (isLoading || !detail) {
    return (
      <MainLayout>
        <div className="space-y-8 animate-pulse">
          <div className="h-8 w-32 bg-muted rounded"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="col-span-1 aspect-square bg-muted rounded-xl"></div>
            <div className="col-span-2 space-y-4">
              <div className="h-10 w-2/3 bg-muted rounded"></div>
              <div className="h-6 w-1/3 bg-muted rounded"></div>
              <div className="h-32 w-full bg-muted rounded"></div>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  const { product, listings, priceHistoryUsd, similarProducts } = detail;
  
  // Format history data
  const chartData = priceHistoryUsd.map(p => ({
    date: new Date(p.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    price: p.priceUsd
  }));

  const sortedListings = [...listings].sort((a, b) => a.priceUsd - b.priceUsd);

  return (
    <MainLayout>
      <div className="mb-6">
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/search"><ArrowLeft className="me-2 h-4 w-4 rtl:rotate-180"/> {t('common.goHome')}</Link>
        </Button>
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="font-mono bg-primary/10 text-primary border-primary/20">{product.brand}</Badge>
          <Badge variant="outline">{product.category}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Image & Basic info */}
        <div className="lg:col-span-4">
          <Card className="overflow-hidden border-border/50 sticky top-24">
            <div className="aspect-square bg-muted/20 p-8 flex items-center justify-center relative">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal" />
              ) : (
                <div className="text-muted-foreground font-mono text-sm">{t('product.noImage')}</div>
              )}
            </div>
            <CardContent className="p-6">
              <h1 className="text-2xl font-bold leading-tight mb-4">{product.name}</h1>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                {product.description}
              </p>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-lg bg-primary/5 border border-primary/20">
                  <div className="text-sm font-semibold text-primary">{t('product.lowestPrice')}</div>
                  <div className="text-2xl font-mono font-bold">
                    {product.lowestPriceUsd ? `$${product.lowestPriceUsd.toFixed(2)}` : 'N/A'}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Details & Listings */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Price History Chart */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-primary" />
                Price History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `$${value}`}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      itemStyle={{ color: 'hsl(var(--foreground))' }}
                      formatter={(value: number) => [`$${value.toFixed(2)}`, 'Price']}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="price" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 6, fill: 'hsl(var(--primary))' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Store Listings */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="h-5 w-5 text-primary" />
                {t('product.stores')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>{t('product.store')}</TableHead>
                    <TableHead>{t('product.region')}</TableHead>
                    <TableHead>{t('product.status')}</TableHead>
                    <TableHead className="text-right rtl:text-left">{t('product.price')} (USD)</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedListings.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground h-32">
                        {t('search.noResults')}
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedListings.map((listing, i) => (
                      <TableRow key={listing.id} className={i === 0 ? "bg-primary/5" : ""}>
                        <TableCell className="font-medium">
                          {listing.storeName}
                          {i === 0 && <Badge variant="default" className="ms-2 py-0 h-5 text-[10px]">{t('product.bestPrice')}</Badge>}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center text-muted-foreground text-sm">
                            <MapPin className="h-3 w-3 me-1" />
                            {listing.storeRegion} ({listing.storeCountry})
                          </div>
                        </TableCell>
                        <TableCell>
                          {listing.inStock ? (
                            <span className="text-emerald-500 text-xs font-semibold flex items-center">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 me-2 animate-pulse"></span>
                              {t('product.inStock')}
                            </span>
                          ) : (
                            <span className="text-destructive text-xs font-semibold">{t('product.outOfStock')}</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right rtl:text-left font-mono font-bold text-lg">
                          ${listing.priceUsd.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right rtl:text-left">
                          <Button size="sm" variant={i === 0 ? "default" : "secondary"} asChild>
                            <a href={listing.productUrl} target="_blank" rel="noreferrer">
                              {t('product.buy')} <ExternalLink className="ms-2 h-3 w-3 rtl:-scale-x-100" />
                            </a>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Specs */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>{t('product.specs')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                {Object.entries(product.specs || {}).map(([key, value]) => (
                  <div key={key} className="flex flex-col border-b border-border/50 pb-2">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{key}</span>
                    <span className="font-medium">{value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

        </div>
      </div>

    </MainLayout>
  );
}
