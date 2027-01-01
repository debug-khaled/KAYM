import { useEffect, useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  Moon,
  Sun,
  Globe,
  User,
  LogOut,
  ShieldCheck,
  Calendar,
  Palette,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

const AVATAR_COLORS = [
  { id: "primary", className: "bg-primary/15 text-primary" },
  { id: "cyan", className: "bg-cyan-500/15 text-cyan-500" },
  { id: "emerald", className: "bg-emerald-500/15 text-emerald-500" },
  { id: "violet", className: "bg-violet-500/15 text-violet-500" },
  { id: "amber", className: "bg-amber-500/15 text-amber-500" },
  { id: "rose", className: "bg-rose-500/15 text-rose-500" },
];

export default function Profile() {
  const { user, loading, updateProfile, logout } = useAuth();
  const { lang, setLang } = useLanguage();
  const [, setLocation] = useLocation();

  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );

  // Avatar customization (stored per user in localStorage)
  const [avatarColor, setAvatarColor] = useState("primary");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarUrlDraft, setAvatarUrlDraft] = useState("");
  const [avatarError, setAvatarError] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  const isAr = lang === "ar";

  useEffect(() => {
    if (!loading && !user && !loggingOut) {
      setLocation("/login");
    } else if (user) {
      setName(user.name);
      const saved = localStorage.getItem(`kaym_avatar_${user.id}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as { color?: string; url?: string };
          if (parsed.color) setAvatarColor(parsed.color);
          if (parsed.url) {
            setAvatarUrl(parsed.url);
            setAvatarUrlDraft(parsed.url);
          }
        } catch {
          // ignore malformed entry
        }
      }
    }
  }, [user, loading, loggingOut, setLocation]);

  const saveAvatarPrefs = (color: string, url: string) => {
    if (!user) return;
    localStorage.setItem(
      `kaym_avatar_${user.id}`,
      JSON.stringify({ color, url }),
    );
  };

  const handleSelectColor = (colorId: string) => {
    setAvatarColor(colorId);
    setAvatarUrl("");
    setAvatarUrlDraft("");
    setAvatarError(false);
    saveAvatarPrefs(colorId, "");
  };

  const handleApplyAvatarUrl = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = avatarUrlDraft.trim();
    setAvatarError(false);
    setAvatarUrl(trimmed);
    saveAvatarPrefs(avatarColor, trimmed);
  };

  const handleClearAvatarUrl = () => {
    setAvatarUrl("");
    setAvatarUrlDraft("");
    setAvatarError(false);
    saveAvatarPrefs(avatarColor, "");
  };

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      setLocation("/");
    }
  };

  const handleLogout = () => {
    setLoggingOut(true);
    logout();
    setLocation("/");
  };

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setSaving(true);
    try {
      await updateProfile(name);
      setMessage(isAr ? "تم تحديث الاسم بنجاح." : "Profile updated.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isAr
            ? "تعذر التحديث."
            : "Failed to update profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading || !user) return null;

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const selectedColorClass =
    AVATAR_COLORS.find((c) => c.id === avatarColor)?.className ??
    AVATAR_COLORS[0].className;

  const memberSince = new Date(user.createdAt).toLocaleDateString(
    isAr ? "ar-EG" : "en-US",
    { month: "short", year: "numeric" },
  );

  return (
    <div className="container mx-auto max-w-2xl px-4 py-10 space-y-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={handleBack}
        className="gap-2 -ms-2 text-muted-foreground hover:text-foreground"
      >
        {isAr ? (
          <ArrowRight className="h-4 w-4" />
        ) : (
          <ArrowLeft className="h-4 w-4" />
        )}
        {isAr ? "رجوع" : "Back"}
      </Button>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {avatarUrl && !avatarError ? (
            <img
              src={avatarUrl}
              alt={user.name}
              onError={() => setAvatarError(true)}
              className="h-14 w-14 rounded-full object-cover border"
            />
          ) : (
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-full text-lg font-bold ${selectedColorClass}`}
            >
              {initials}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-foreground">{user.name}</h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              {isAr ? `عضو منذ ${memberSince}` : `Member since ${memberSince}`}
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAvatarPicker((prev) => !prev)}
          className="gap-2"
        >
          <Palette className="h-4 w-4" />
          {isAr ? "تخصيص الصورة" : "Customize Avatar"}
        </Button>
      </div>

      {/* Avatar Picker */}
      {showAvatarPicker && (
        <section className="rounded-xl border bg-card p-5 space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">
              {isAr ? "لون الأحرف" : "Initials Color"}
            </p>
            <div className="flex flex-wrap gap-2">
              {AVATAR_COLORS.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => handleSelectColor(color.id)}
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition ${color.className} ${
                    avatarColor === color.id && !avatarUrl
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                      : "opacity-80 hover:opacity-100"
                  }`}
                >
                  {initials}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleApplyAvatarUrl} className="space-y-2">
            <p className="text-sm font-medium text-foreground">
              {isAr ? "أو رابط صورة" : "Or Image URL"}
            </p>
            <div className="flex gap-2">
              <Input
                type="url"
                value={avatarUrlDraft}
                onChange={(e) => setAvatarUrlDraft(e.target.value)}
                placeholder="https://example.com/avatar.png"
              />
              <Button type="submit" size="sm">
                {isAr ? "تطبيق" : "Apply"}
              </Button>
              {avatarUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleClearAvatarUrl}
                >
                  {isAr ? "مسح" : "Clear"}
                </Button>
              )}
            </div>
            {avatarError && (
              <p className="text-xs text-red-500">
                {isAr
                  ? "تعذر تحميل الصورة من هذا الرابط."
                  : "Could not load an image from that URL."}
              </p>
            )}
          </form>
        </section>
      )}

      {/* Account Info */}
      <section className="rounded-xl border bg-card p-6 space-y-4">
        <div className="flex items-center gap-2 font-semibold text-foreground">
          <User className="h-4 w-4 text-primary" />
          <h2>{isAr ? "معلومات الحساب" : "Account Information"}</h2>
        </div>

        {message && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-500">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm text-red-500">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm text-muted-foreground">
              {isAr ? "الاسم" : "Display Name"}
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              minLength={2}
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm text-muted-foreground">
              {isAr ? "البريد الإلكتروني" : "Email"}
            </label>
            <Input value={user.email} disabled className="opacity-70" />
          </div>

          <Button type="submit" disabled={saving || name.trim() === user.name}>
            {saving
              ? isAr
                ? "جاري الحفظ..."
                : "Saving..."
              : isAr
                ? "حفظ التغييرات"
                : "Save Changes"}
          </Button>
        </form>
      </section>

      {/* Preferences */}
      <section className="rounded-xl border bg-card p-6 space-y-4">
        <h2 className="font-semibold text-foreground">
          {isAr ? "التفضيلات" : "Preferences"}
        </h2>

        <div className="flex items-center justify-between py-2 border-b">
          <div className="flex items-center gap-2 text-sm text-foreground">
            <Globe className="h-4 w-4 text-muted-foreground" />
            <span>{isAr ? "اللغة" : "Language"}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
          >
            {lang === "en" ? "العربية" : "English"}
          </Button>
        </div>

        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-2 text-sm text-foreground">
            {isDark ? (
              <Moon className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Sun className="h-4 w-4 text-muted-foreground" />
            )}
            <span>{isAr ? "المظهر" : "Theme"}</span>
          </div>
          <Button variant="outline" size="sm" onClick={toggleTheme}>
            {isDark
              ? isAr
                ? "الوضع الفاتح"
                : "Switch to Light"
              : isAr
                ? "الوضع الداكن"
                : "Switch to Dark"}
          </Button>
        </div>
      </section>

      {/* Security / Logout */}
      <section className="rounded-xl border bg-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span>
            {isAr
              ? "تغيير كلمة المرور وتأكيد OTP قريباً."
              : "Password change & OTP verification coming up next."}
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleLogout}
          className="gap-2"
        >
          <LogOut className="h-4 w-4" />
          {isAr ? "تسجيل الخروج" : "Log Out"}
        </Button>
      </section>
    </div>
  );
}