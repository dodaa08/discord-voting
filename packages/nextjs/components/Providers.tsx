"use client";

import { PropsWithChildren } from "react";
import { AuthProvider } from "./AuthProvider";
import Noise from "./common/Noise";
import { AlchemyClientState } from "@account-kit/core";
import { AlchemyAccountProvider } from "@account-kit/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { AppProgressBar as ProgressBar } from "next-nprogress-bar";
import { WagmiProvider } from "wagmi";
import InitAnimation from "~~/components/common/InitAnimations";
import { TooltipProvider } from "~~/components/common/ToolTip";
import { config, queryClient } from "~~/config";
import { wagmiConfig } from "~~/services/web3/wagmiConfig";

export const Providers = (props: PropsWithChildren<{ initialState?: AlchemyClientState }>) => {
  return (
    <QueryClientProvider client={queryClient}>
      <WagmiProvider config={wagmiConfig}>
        <AlchemyAccountProvider config={config} queryClient={queryClient} initialState={props.initialState}>
          <AuthProvider>
            <TooltipProvider delayDuration={0}>
              <ProgressBar height="3px" color="#C2FF2C" />
              {props.children}
              <Noise />
              <InitAnimation />
            </TooltipProvider>
          </AuthProvider>
        </AlchemyAccountProvider>
      </WagmiProvider>
    </QueryClientProvider>
  );
};
