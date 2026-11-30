// ============================================================
// منوی رستوران (داده‌های نمونه). بعداً از دیتابیس و پنل ادمین می‌آید.
// برای تغییر: هر دسته یا غذا را ویرایش، اضافه یا حذف کنید.
// قیمت‌ها به تومان. اگر عکس دارید فایل را در public/menu بگذارید
// و در فیلد image مثلاً "/menu/koobideh.jpg" بنویسید.
// ============================================================

export type MenuItem = {
  id: string; // یکتا و بدون فاصله
  name: string;
  description: string;
  price: number;
  emoji: string; // تا وقتی عکس نیست نمایش داده می‌شود
  image?: string;
  popular?: boolean;
  available?: boolean; // false یعنی «ناموجود»
};

export type MenuCategory = {
  id: string;
  title: string;
  items: MenuItem[];
};

export const menu: MenuCategory[] = [
  {
    id: "kabab",
    title: "کباب‌ها",
    items: [
      {
        id: "koobideh",
        name: "چلوکباب کوبیده",
        description: "دو سیخ کوبیده گوسفندی، برنج ایرانی، کره، گوجه کبابی",
        price: 285000,
        emoji: "🍢",
        popular: true,
      },
      {
        id: "barg",
        name: "چلوکباب برگ",
        description: "فیله گوسفندی مرینیت‌شده، برنج ایرانی، کره، گوجه کبابی",
        price: 420000,
        emoji: "🥩",
        popular: true,
      },
      {
        id: "soltani",
        name: "کباب سلطانی",
        description: "یک سیخ برگ و یک سیخ کوبیده، برنج، کره و گوجه",
        price: 480000,
        emoji: "🍖",
      },
      {
        id: "jooje",
        name: "جوجه‌کباب",
        description: "سینه مرغ زعفرانی، برنج ایرانی، کره و گوجه کبابی",
        price: 260000,
        emoji: "🍗",
        popular: true,
      },
      {
        id: "shishlik",
        name: "شیشلیک",
        description: "راسته بره با استخوان، برنج، کره و گوجه کبابی",
        price: 520000,
        emoji: "🍖",
      },
    ],
  },
  {
    id: "irani",
    title: "غذاهای ایرانی",
    items: [
      {
        id: "ghormeh",
        name: "قورمه‌سبزی",
        description: "سبزی تازه، لوبیا قرمز، گوشت گوسفندی، با برنج ایرانی",
        price: 235000,
        emoji: "🍲",
      },
      {
        id: "gheimeh",
        name: "خورش قیمه",
        description: "گوشت، لپه، سیب‌زمینی سرخ‌شده و لیمو عمانی، با برنج",
        price: 225000,
        emoji: "🍛",
      },
      {
        id: "zereshk",
        name: "زرشک‌پلو با مرغ",
        description: "ران مرغ زعفرانی با زرشک و برنج ایرانی",
        price: 245000,
        emoji: "🍗",
        popular: true,
      },
      {
        id: "baghali",
        name: "باقالی‌پلو با ماهیچه",
        description: "ماهیچه گوسفندی آهسته‌پز با باقالی‌پلو معطر",
        price: 395000,
        emoji: "🍚",
        available: false,
      },
    ],
  },
  {
    id: "pishghaza",
    title: "پیش‌غذا و سالاد",
    items: [
      {
        id: "mast-khiar",
        name: "ماست و خیار",
        description: "ماست محلی، خیار و نعنا خشک",
        price: 55000,
        emoji: "🥣",
      },
      {
        id: "salad-shirazi",
        name: "سالاد شیرازی",
        description: "خیار، گوجه، پیاز و آب‌لیمو تازه",
        price: 65000,
        emoji: "🥗",
      },
      {
        id: "mirza",
        name: "میرزاقاسمی",
        description: "بادمجان کبابی، سیر و گوجه با نان تازه",
        price: 120000,
        emoji: "🍆",
      },
    ],
  },
  {
    id: "noshidani",
    title: "نوشیدنی",
    items: [
      {
        id: "doogh",
        name: "دوغ محلی",
        description: "دوغ گازدار، بطری ۳۰۰ میلی‌لیتر",
        price: 35000,
        emoji: "🥛",
      },
      {
        id: "cola",
        name: "نوشابه",
        description: "قوطی ۳۳۰ میلی‌لیتر",
        price: 30000,
        emoji: "🥤",
      },
      {
        id: "chai",
        name: "چای ایرانی",
        description: "چای تازه‌دم با نبات",
        price: 40000,
        emoji: "🍵",
      },
    ],
  },
  {
    id: "deser",
    title: "دسر",
    items: [
      {
        id: "sholeh",
        name: "شله‌زرد",
        description: "با دارچین و پسته",
        price: 85000,
        emoji: "🍮",
      },
      {
        id: "bastani",
        name: "بستنی سنتی زعفرانی",
        description: "بستنی زعفرانی با پسته",
        price: 95000,
        emoji: "🍨",
      },
    ],
  },
];

// ---------- توابع کمکی (دست نزنید) ----------

const allItems = menu.flatMap((c) => c.items);

export function findItem(id: string): MenuItem | undefined {
  return allItems.find((i) => i.id === id);
}
