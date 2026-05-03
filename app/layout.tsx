import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NammaKelsa — Karnataka Skill Verification Portal",
  description:
    "Official skill verification platform for blue-collar workers in Karnataka, Government of Karnataka.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}
