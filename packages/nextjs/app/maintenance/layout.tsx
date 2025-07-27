import type { Metadata } from "next";
import { IBM_Plex_Mono, Manrope } from "next/font/google";
import localFont from "next/font/local";
import "~~/styles/globals.css";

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
  src: "../fonts/Area_Normal_Black.otf",
  display: "swap",
  variable: "--font-area-normal",
});

export const metadata: Metadata = {
  title: "CULT - Under Maintenance",
  description: "CULT is temporarily under maintenance due to high demand. We'll be back soon!",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function MaintenanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className={`${manrope.variable} ${ibmPlexMono.variable} ${areaBlack.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
} 