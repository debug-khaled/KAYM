import { useLocation } from "wouter";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

export default function NotFound() {
  const [, setLocation] = useLocation();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background text-foreground">
      <div className="text-center space-y-6 max-w-md px-4">
        <div className="mx-auto w-24 h-24 rounded-full bg-destructive/10 flex items-center justify-center mb-8">
          <AlertCircle className="h-12 w-12 text-destructive" />
        </div>
        <h1 className="text-4xl font-display font-bold">{t('common.notFound')}</h1>
        <p className="text-muted-foreground text-lg">
          {t('common.notFoundMsg')}
        </p>
        <Button onClick={() => setLocation("/")} size="lg" className="mt-8">
          {t('common.goHome')}
        </Button>
      </div>
    </div>
  );
}
