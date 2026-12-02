// نوع‌های منو (بدون وابستگی به دیتابیس؛ هم در سرور و هم در مرورگر قابل استفاده)

export type MenuItem = {
  id: string; // یکتا؛ برای غذاهای جدید خودکار ساخته می‌شود
  name: string;
  description: string;
  price: number; // تومان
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
