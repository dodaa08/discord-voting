import {
    AlchemyAccountsUIConfig,
    cookieStorage,
    createConfig,
  } from "@account-kit/react";
  import { alchemy, monadTestnet } from "@account-kit/infra";
  import { QueryClient } from "@tanstack/react-query";
  
  const API_KEY = process.env.NEXT_PUBLIC_ALCHEMY_API_KEY;
  if (!API_KEY) {
    throw new Error("NEXT_PUBLIC_ALCHEMY_API_KEY is not set");
  }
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
      transport: alchemy({ apiKey: process.env.NEXT_PUBLIC_ALCHEMY_API_KEY! }),
      chain: monadTestnet,
      ssr: true, // set to false if you're not using server-side rendering
      enablePopupOauth: true,
      sessionConfig: {
        expirationTimeMs: 1000 * 60 * 60, // 60 minutes (default is 15 min)
      },
      storage: cookieStorage,
    },
    uiConfig
  );
  
  export const queryClient = new QueryClient();
  