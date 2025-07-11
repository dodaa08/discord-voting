"use client";
import { config, queryClient } from "~~/config.ts";
import { AlchemyClientState } from "@account-kit/core";
import { AlchemyAccountProvider } from "@account-kit/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { PropsWithChildren } from "react";
import { TooltipProvider } from "~~/components/common/ToolTip";
import { AuthProvider } from "./AuthProvider";
import InitAnimation from "~~/components/common/InitAnimations";
import { WagmiProvider } from 'wagmi';
import { wagmiConfig } from "~~/services/web3/wagmiConfig";
export const Providers = (
  props: PropsWithChildren<{ initialState?: AlchemyClientState }>
) => {
  return (
    <QueryClientProvider client={queryClient}>
      <WagmiProvider config={wagmiConfig}>
        <AlchemyAccountProvider
          config={config}
          queryClient={queryClient}
          initialState={props.initialState}
        >
          <AuthProvider>
            <TooltipProvider delayDuration={0}>
              {props.children}
              <InitAnimation />
            </TooltipProvider>
          </AuthProvider>
        </AlchemyAccountProvider>
      </WagmiProvider>
    </QueryClientProvider>
  );
};
