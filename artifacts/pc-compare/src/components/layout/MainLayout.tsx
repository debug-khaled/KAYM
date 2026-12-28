import { Navbar } from "@/components/layout/Navbar";
import { useHealthCheck } from "@workspace/api-client-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { data: health } = useHealthCheck();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-primary/30">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>
      <footer className="border-t bg-muted/20 mt-auto">
        <div className="container mx-auto px-4 py-6 flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground">
          <div>
            &copy; {new Date().getFullYear()} {t('common.copyright')}
          </div>
          <div className="flex items-center gap-2 mt-4 md:mt-0 font-mono text-xs">
            <span className={`w-2 h-2 rounded-full ${health?.status === 'ok' ? 'bg-emerald-500' : 'bg-destructive'}`}></span>
            {t('common.apiStatus')}: {health?.status === 'ok' ? t('common.apiOnline') : t('common.apiOffline')}
          </div>
        </div>
      </footer>
    </div>
  );
}
