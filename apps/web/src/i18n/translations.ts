export type Lang = 'en' | 'ar';

export const translations = {
  en: {
    nav: {
      home: "Home",
      search: "Search",
      deals: "Deals",
      builds: "Builds",
      compare: "Compare",
      aiAssistant: "AI Assistant"
    },
    home: {
      tagline: "Know the real price of",
      subtitle: "Search across thousands of stores instantly. Compare specs, track historical prices, and find the best value.",
      searchPlaceholder: "Search for RTX 4090, Ryzen 7800X3D...",
      searchBtn: "Search",
      trending: "Trending Products",
      viewAll: "View All",
      statsProducts: "Products Tracked",
      statsStores: "Global Stores",
      statsDeals: "Active Deals",
      statsRegions: "Data Regions"
    },
    search: {
      title: "Search Products",
      filters: "Filters",
      clearFilters: "Clear All",
      searchLabel: "Search",
      category: "Category",
      allCategories: "All Categories",
      minPrice: "Min Price",
      maxPrice: "Max Price",
      applyFilters: "Apply Filters",
      results: "Results",
      noResults: "No results found",
      noResultsHint: "Try a different search or clear filters"
    },
    deals: {
      title: "Best Deals Right Now",
      subtitle: "Direct discounts from global stores",
      off: "OFF",
      save: "Save",
      expires: "Expires",
      buyNow: "Buy Now",
      expiresLabel: "Expires",
      noExpiry: "No expiry"
    },
    builds: {
      title: "Curated Builds",
      subtitle: "The best PC builds for every budget and use case",
      allUses: "All Uses",
      gaming: "Gaming",
      workstation: "Workstation",
      budget: "Budget",
      midRange: "Mid-Range",
      highEnd: "High-End",
      totalPrice: "Total Price",
      viewBuild: "View Build"
    },
    compare: {
      title: "Compare Products",
      addProduct: "Add Product",
      clearAll: "Clear All",
      spec: "Specs",
      best: "Best",
      stores: "Stores",
      noneAdded: "None added yet",
      addHint: "Search for a product to add to compare"
    },
    ai: {
      title: "Hardware AI Assistant",
      online: "Online",
      placeholder: "Ask about components, bottlenecks, or where to buy in Jordan...",
      thinking: "Analyzing market data...",
      error: "Failed to process your request. Please try again.",
      welcome: "Hello. I'm your intelligent hardware analyst. Tell me your budget, purpose, or components you're looking for, and I'll find the best market options for you — including stores in Jordan."
    },
    product: {
      lowestPrice: "Lowest Price",
      stores: "stores",
      inStock: "In Stock",
      outOfStock: "Out of Stock",
      bestPrice: "Best Price",
      buy: "Buy",
      noImage: "No Image",
      store: "Store",
      region: "Region",
      status: "Status",
      price: "Price",
      specs: "Specifications"
    },
    common: {
      loading: "Loading...",
      error: "Error",
      apiOnline: "Online",
      apiOffline: "Offline",
      apiStatus: "Server Status",
      copyright: "KAYM - Global Hardware Hub",
      notFound: "404 - Not Found",
      notFoundMsg: "The endpoint you're looking for doesn't exist in our database.",
      goHome: "Return to Home"
    }
  },
  ar: {
    nav: {
      home: "الرئيسية",
      search: "البحث",
      deals: "العروض",
      builds: "التجميعات",
      compare: "المقارنة",
      aiAssistant: "المساعد الذكي"
    },
    home: {
      tagline: "اعرف السعر الحقيقي لـ",
      subtitle: "ابحث عبر آلاف المتاجر فوراً. قارن المواصفات، تتبع الأسعار التاريخية، وابحث عن أفضل قيمة.",
      searchPlaceholder: "ابحث عن RTX 4090، Ryzen 7800X3D...",
      searchBtn: "بحث",
      trending: "المنتجات الرائجة",
      viewAll: "عرض الكل",
      statsProducts: "المنتجات المتابعة",
      statsStores: "المتاجر العالمية",
      statsDeals: "العروض النشطة",
      statsRegions: "مناطق البيانات"
    },
    search: {
      title: "البحث عن المنتجات",
      filters: "الفلاتر",
      clearFilters: "مسح الكل",
      searchLabel: "البحث",
      category: "الفئة",
      allCategories: "جميع الفئات",
      minPrice: "أدنى سعر",
      maxPrice: "أعلى سعر",
      applyFilters: "تطبيق الفلاتر",
      results: "النتائج",
      noResults: "لا توجد نتائج",
      noResultsHint: "جرب بحثاً مختلفاً أو امسح الفلاتر"
    },
    deals: {
      title: "أفضل العروض الآن",
      subtitle: "خصومات مباشرة من المتاجر العالمية",
      off: "خصم",
      save: "وفّر",
      expires: "ينتهي",
      buyNow: "اشترِ الآن",
      expiresLabel: "تاريخ الانتهاء",
      noExpiry: "بدون انتهاء"
    },
    builds: {
      title: "تجميعات منسقة",
      subtitle: "أفضل التجميعات لكل ميزانية وحالة استخدام",
      allUses: "جميع الاستخدامات",
      gaming: "الألعاب",
      workstation: "محطة العمل",
      budget: "اقتصادي",
      midRange: "متوسط",
      highEnd: "عالي الأداء",
      totalPrice: "السعر الإجمالي",
      viewBuild: "عرض التجميعة"
    },
    compare: {
      title: "مقارنة المنتجات",
      addProduct: "إضافة منتج",
      clearAll: "مسح الكل",
      spec: "المواصفات",
      best: "الأفضل",
      stores: "المتاجر",
      noneAdded: "لم يُضف بعد",
      addHint: "ابحث عن منتج لإضافته إلى المقارنة"
    },
    ai: {
      title: "المساعد الذكي للأجهزة",
      online: "متصل",
      placeholder: "اسأل عن المكونات، أو أين تشتري في الأردن...",
      thinking: "جارٍ تحليل بيانات السوق...",
      error: "فشل معالجة طلبك. يرجى المحاولة مجدداً.",
      welcome: "مرحباً. أنا محلل الأجهزة الذكي. أخبرني بميزانيتك أو غرضك أو المكونات التي تبحث عنها، وسأجد أفضل خيارات السوق لك — بما في ذلك المتاجر في الأردن."
    },
    product: {
      lowestPrice: "أدنى سعر",
      stores: "متاجر",
      inStock: "متوفر",
      outOfStock: "غير متوفر",
      bestPrice: "أفضل سعر",
      buy: "اشترِ",
      noImage: "لا توجد صورة",
      store: "المتجر",
      region: "المنطقة",
      status: "الحالة",
      price: "السعر",
      specs: "المواصفات"
    },
    common: {
      loading: "جارٍ التحميل...",
      error: "خطأ",
      apiOnline: "متصل",
      apiOffline: "غير متصل",
      apiStatus: "حالة الخادم",
      copyright: "مقارنة الحواسيب - محطة الأجهزة العالمية",
      notFound: "404 - غير موجود",
      notFoundMsg: "نقطة النهاية التي تبحث عنها غير موجودة في قاعدة بياناتنا.",
      goHome: "العودة إلى الرئيسية"
    }
  }
} as const satisfies Record<Lang, Record<string, any>>;
