import type { Metadata } from "next";
import "vazirmatn/Vazirmatn-font-face.css";
import "./globals.css";
import { siteConfig } from "@/config/site";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import MobileCartBar from "@/components/MobileCartBar";

export const metadata: Metadata = {
  title: {
    default: `رستوران ${siteConfig.name} | سفارش آنلاین غذا`,
    template: `%s | رستوران ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CartDrawer />
        <MobileCartBar />
      </body>
    </html>
  );
}
