import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/navigation";
import { SettingsProvider } from "@/context/SettingsContext";
import SettingsPanel from "@/components/SettingsPanel";

export const metadata: Metadata = {
  title: "타자/필사 웹앱",
  description: "Next.js로 만든 타자 및 필사 연습 웹 애플리케이션",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>
        <SettingsProvider>
          <SettingsPanel />
          <Navigation />
          <main>{children}</main>
        </SettingsProvider>
      </body>
    </html>
  );
}