import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Math Raisonnement - CE1",
  description: "Apprends à résoudre des problèmes de maths en raisonnant étape par étape",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-slate-50">
        <main className="mx-auto max-w-md min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}
