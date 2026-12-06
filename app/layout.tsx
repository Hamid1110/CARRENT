import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CursorGlow from "@/components/CursorGlow";
import IntroSplash from "@/components/IntroSplash";
import BackToTop from "@/components/BackToTop";
import { RentalStoreProvider } from "@/components/providers/RentalStore";
import { getSiteData, getUserData } from "@/lib/data";
import { getCurrentUser } from "@/lib/session";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], weight: ["500", "700", "800"] });

export const metadata: Metadata = {
  title: {
    default: "Safar Rent a Car — Rent clean cars at clear prices",
    template: "%s | Safar Rent a Car",
  },
  description:
    "Rent economy cars, SUVs, luxury and sports cars across Pakistan. Daily deals, promo codes and simple online booking.",
};

/** Runs before the page paints: show the intro only once per browser session. */
const introScript = `try{if(sessionStorage.getItem("safar-intro")){document.documentElement.classList.add("intro-seen")}else{sessionStorage.setItem("safar-intro","1")}}catch(e){}`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Server Component: read the shared data and the logged-in user straight from the database.
  const user = await getCurrentUser();
  const [site, mine] = await Promise.all([getSiteData(), getUserData(user)]);

  return (
    <html
      lang="en"
      className={`${inter.variable} ${manrope.variable} h-full scroll-smooth antialiased`}
      suppressHydrationWarning // the intro script may add a class before React loads
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <RentalStoreProvider data={{ ...site, ...mine, user }}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-brand-500 focus:px-4 focus:py-2 focus:text-white"
          >
            Skip to content
          </a>
          <Navbar />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          <CursorGlow />
          <BackToTop />
          <IntroSplash />
        </RentalStoreProvider>
      </body>
    </html>
  );
}
