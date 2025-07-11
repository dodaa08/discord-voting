import { IBM_Plex_Mono, Manrope } from "next/font/google";
import localFont from "next/font/local";
import "@rainbow-me/rainbowkit/styles.css";
import "~~/styles/globals.css";
import { getMetadata } from "~~/utils/scaffold-eth/getMetadata";
import { Providers } from "~~/components/Providers";
import Topbar from "~~/components/Topbar";
import Footer from "~~/components/Footer";
import { cookieToInitialState } from "@account-kit/core";
import { headers } from "next/headers";
import { config } from "~~/config";
const areaNormal = localFont({


  src: "./fonts/Area_Normal_Black.otf",
  display: "swap",
  weight: "900",
  variable: "--font-area-normal",
});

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

export const metadata = getMetadata({ title: "CULT", description: "CULT" });

const ScaffoldEthApp = ({ children }: { children: React.ReactNode }) => {
  const initialState = cookieToInitialState(
    config,
    headers().get("cookie") ?? undefined
  );
  return (
    <html suppressHydrationWarning>
      <body className={`${manrope.variable} ${ibmPlexMono.variable} ${areaNormal.variable}`}>
        <Providers initialState={initialState}>
         {children}
        </Providers>
      </body>
    </html>
  );
};

export default ScaffoldEthApp;
