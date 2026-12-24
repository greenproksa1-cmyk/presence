import type { Metadata, Viewport } from "next";
import "../(site)/[locale]/marafid.css";

export const metadata: Metadata = {
  title: "لوحة التحكم | Admin",
  icons: { icon: "/brand/marafid/icon.svg", apple: "/brand/marafid/apple-icon.png" },
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { themeColor: "#631429" };

export default function AdminRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <div className="marafid-site">{children}</div>;
}
