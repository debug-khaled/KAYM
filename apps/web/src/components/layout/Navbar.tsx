import { Link, useLocation } from "wouter";
import { Cpu, Search, TrendingDown, Layers, Bot, Moon, Sun } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";

export function Navbar() {
  const [location, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isDark, setIsDark] = useState(true);
  const { lang, setLang, t } = useLanguage();
  const { user, logout, loading } = useAuth();

  useEffect(() => {
    // Default to dark mode if not set
    const saved = localStorage.getItem("theme");
    if (saved === "light") {
      setIsDark(false);
      document.documentElement.classList.remove("dark");
    } else {
      setIsDark(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleTheme = () => {
    setIsDark(!isDark);
    if (isDark) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const navItems = [
    { href: "/", label: t('nav.home'), icon: Cpu },
    { href: "/search", label: t('nav.search'), icon: Search },
    { href: "/deals", label: t('nav.deals'), icon: TrendingDown },
    { href: "/builds", label: t('nav.builds'), icon: Layers },
    { href: "/compare", label: t('nav.compare'), icon: Layers },
    { href: "/ai", label: t('nav.aiAssistant'), icon: Bot },
  ];

  const toggleLanguage = () => {
    setLang(lang === 'en' ? 'ar' : 'en');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-primary/10 p-2 rounded-lg group-hover:bg-primary/20 transition-colors">
              <Cpu className="h-5 w-5 text-primary" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">
              <span className="text-primary">KAYM</span>
            </span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-1">
            {navItems.slice(1).map((item) => (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground ${location === item.href || (location.startsWith(item.href) && item.href !== '/') ? 'bg-accent/50 text-accent-foreground' : 'text-muted-foreground'}`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <form onSubmit={handleSearch} className="hidden lg:flex relative w-64">
            <Search className="absolute start-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder={t('home.searchPlaceholder')} 
              className="ps-9 bg-muted/50 border-none focus-visible:ring-1"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>

          <Button variant="outline" size="sm" onClick={toggleLanguage} className="rounded-full px-3 font-semibold">
            {lang === 'en' ? 'عربي' : 'EN'}
          </Button>

          <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full">
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          {!loading && (
            user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/profile"
                  className="hidden sm:inline text-sm font-medium text-foreground hover:text-primary transition-colors"
                >
                  {user.name}
                </Link>
                <Button variant="outline" size="sm" onClick={logout}>
                  {lang === 'en' ? 'Log Out' : 'خروج'}
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/login">
                    {lang === 'en' ? 'Log In' : 'دخول'}
                  </Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/register">
                    {lang === 'en' ? 'Sign Up' : 'حساب جديد'}
                  </Link>
                </Button>
              </div>
            )
          )}
        </div>
      </div>
    </header>
  );
}