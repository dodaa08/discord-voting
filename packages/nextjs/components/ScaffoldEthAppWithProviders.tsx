"use client";

import { Suspense } from "react";
import { AuthProvider } from "./AuthProvider";
// import InitAnimations from "./common/InitAnimations";
import Noise from "./common/Noise";
import { TooltipProvider } from "./common/ToolTip";
import AutoWalletConnect from "./onboarding/AutoWalletConnect";
import TourComponent from "./onboarding/TourComponent";
import { TourProvider } from "./onboarding/TourContext";
import TourTrigger from "./onboarding/TourTrigger";
import WelcomeBanner from "./onboarding/WelcomeBanner";
import { PrivyProvider } from "@privy-io/react-auth";
import { WagmiProvider } from "@privy-io/wagmi";
import { QueryClientProvider } from "@tanstack/react-query";
import { AppProgressBar as ProgressBar } from "next-nprogress-bar";
import { Toaster } from "react-hot-toast";
import scaffoldConfig from "~~/scaffold.config";
import { wagmiConfig } from "~~/services/web3/wagmiConfig";
import { getQueryClient } from "~~/utils/getQueryClient";
import { monadTestnet } from "viem/chains";
const queryClient = getQueryClient();

export const ScaffoldEthAppWithProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <PrivyProvider
      appId={scaffoldConfig.privy.appId}
      
      config={{
        appearance: {
          theme: "dark",
          accentColor: "#C2FF2C",
          logo: "/cultLogo.jpg",
        },
        defaultChain: monadTestnet,
        supportedChains:[monadTestnet],
        embeddedWallets: {
          createOnLogin: "users-without-wallets",
          requireUserPasswordOnCreate: true,
          showWalletUIs: true,
        },
        
      }}
    >
      <QueryClientProvider client={queryClient}>
        <WagmiProvider config={wagmiConfig}>
          <Suspense fallback={null}>
            <AuthProvider>
              <TourProvider>
                <TooltipProvider delayDuration={0}>
                  <ProgressBar height="3px" color="#C2FF2C" />
                  <WelcomeBanner />
                  <AutoWalletConnect />
                  {children}
                  <TourComponent />
                  <TourTrigger />
                  <Toaster
                    toastOptions={{
                      style: {
                        background: "hsl(var(--color-primary-500))",
                        color: "hsl(var(--color-white))",
                        border: "1px solid rgba(255,255,255,0.1)",
                        overflow: "hidden",
                        fontSize: "1.2rem",
                        fontWeight: "500",
                        lineHeight: "150%",
                      },
                    }}
                  />
                  <Noise />
                  {/* <InitAnimations /> */}
                </TooltipProvider>
              </TourProvider>
            </AuthProvider>
          </Suspense>
        </WagmiProvider>
      </QueryClientProvider>
    </PrivyProvider>
  );
};
