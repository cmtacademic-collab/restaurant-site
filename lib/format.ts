import { siteConfig } from "@/config/site";

export function formatNumber(n: number): string {
  return n.toLocaleString("fa-IR");
}

export function formatPrice(n: number): string {
  return `${formatNumber(n)} ${siteConfig.currency}`;
}
