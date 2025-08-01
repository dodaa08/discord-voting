import { Suspense } from "react";
import { IBM_Plex_Mono, Manrope } from "next/font/google";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ScaffoldEthAppWithProviders } from "~~/components/ScaffoldEthAppWithProviders";
import { ThemeProvider } from "~~/components/ThemeProvider";
import "~~/styles/globals.css";
import { getMetadata } from "~~/utils/scaffold-eth/getMetadata";

const manrope = Manrope({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope-sans",
});

const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-ibm-plex-mono",
});

const areaBlack = localFont({
  src: "./fonts/Area_Normal_Black.otf",
  display: "swap",
  variable: "--font-area-normal",
});

export const metadata = getMetadata({ 
  title: "CULT", 
  description: "The new meta for launching meme coins on Monad", 
  imageRelativePath: "/cultLogo.jpg" 
});

const ScaffoldEthApp = ({ children }: { children: React.ReactNode }) => {
  return (
    <html suppressHydrationWarning>
      <body className={`${manrope.variable} ${areaBlack.variable} ${ibmPlexMono.variable}`}>
        <ThemeProvider enableSystem>
          <Suspense fallback={null}>
            <ScaffoldEthAppWithProviders>{children}</ScaffoldEthAppWithProviders>
          </Suspense>
          <Analytics />
          <SpeedInsights />
        </ThemeProvider>
      </body>
    </html>
  );
};

export default ScaffoldEthApp;
