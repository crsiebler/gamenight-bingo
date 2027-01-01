import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { AppearanceToggle } from "@/atoms";

import "./globals.css";

export const metadata: Metadata = {
  applicationName: "GameNight Bingo",
  metadataBase: new URL("https://gamenight.bingo"),
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: "#102a43",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="appearance-bar">
          <AppearanceToggle />
        </header>
        {children}
      </body>
    </html>
  );
}
