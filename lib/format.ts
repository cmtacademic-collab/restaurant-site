import { siteConfig } from "@/config/site";

export function formatNumber(n: number): string {
  return n.toLocaleString("fa-IR");
}

export function formatPrice(n: number): string {
  return `${formatNumber(n)} ${siteConfig.currency}`;
}

// تاریخ و ساعت شمسی به وقت تهران
export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(new Date(iso));
}
