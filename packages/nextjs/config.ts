import {
  AlchemyAccountsUIConfig,
  cookieStorage,
  createConfig,
} from "@account-kit/react";
import { monadChain, alchemyTransport } from "~~/services/web3/alchemyTransport";
import { QueryClient } from "@tanstack/react-query";

const uiConfig: AlchemyAccountsUIConfig = {
  illustrationStyle: "linear",
  auth: {
    sections: [
      [{ type: "email" }],
      [{ type: "passkey" }],
      [
        {
          type: "external_wallets",
          walletConnect: {
            projectId: process.env.NEXT_PUBLIC_ALCHEMY_ACCOUNTS_KIT_PROJECT_ID!,
          },
        },
      ],
    ],
    addPasskeyOnSignup: false,
  },
};


export const config = createConfig(
  {
    transport: alchemyTransport,
    chain: monadChain,
    ssr: true,
    enablePopupOauth: true,
    sessionConfig: {
      expirationTimeMs: 1000 * 60 * 60,
    },
    storage: cookieStorage,
  },
  uiConfig
);

export const queryClient = new QueryClient();

