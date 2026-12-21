import type { Metadata } from "next";
import "./globals.css";
import { Rubik } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { ToastProvider } from "@/app/components/ui/Toast";
import { MotionProvider } from "@/app/components/ui/MotionProvider";
import { SectionScroll } from "@/app/components/ui/SectionScroll";

const rubik = Rubik({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-rubik",
});

const DESCRIPTION =
  "Describe your problem, get matched with the right kind of provider, and book a time that is really free.";
const SHARE_TITLE = "AppointMe: find a professional and book a time that fits your day";

export const metadata: Metadata = {
  metadataBase: new URL("https://appointment-app-sooty.vercel.app"),
  title: "AppointMe",
  description: DESCRIPTION,
  openGraph: {
    title: SHARE_TITLE,
    description: DESCRIPTION,
    siteName: "AppointMe",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SHARE_TITLE,
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className={`${rubik.variable} bg-background antialiased`}>
        <SectionScroll />
        <ThemeProvider attribute="class" enableSystem defaultTheme="system">
          <MotionProvider>
            <ToastProvider>{children}</ToastProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
