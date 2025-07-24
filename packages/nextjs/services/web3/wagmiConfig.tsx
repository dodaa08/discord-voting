// import { createConfig } from "@privy-io/wagmi";
// import { Chain, createClient, fallback, http } from "viem";
// import { hardhat } from "viem/chains";
// import scaffoldConfig, {  monadTestnet } from "~~/scaffold.config";
// import { getAlchemyHttpUrl } from "~~/utils/scaffold-eth";

// const { targetNetworks } = scaffoldConfig;

// // We always want to have mainnet enabled (ENS resolution, ETH price, etc). But only once.
// export const enabledChains = [...targetNetworks] as const;

// export const wagmiConfig = createConfig({
//   chains: enabledChains,
//   ssr: true,
//   client({ chain }) {
//     let rpcFallbacks: any[] = [];

//     const isMonadDevChain = chain.id === monadTestnet.id;

//     if (isMonadDevChain) {
//       // For Monad Testnet, use the configured RPC URL
//       const monadRpcUrl = chain.rpcUrls.default.http[0];
//       console.log("Using Monad RPC URL:", monadRpcUrl);
//       rpcFallbacks = [http(monadRpcUrl)];
//     } else {
//       // For other chains, use Alchemy
//       const rpcUrl = getAlchemyHttpUrl(chain.id);
//       if (rpcUrl) {
//         rpcFallbacks = [http(rpcUrl)];
//       }
//     }

//     // Only add fallback to local node for hardhat chain
//     if (chain.id === (hardhat as Chain).id) {
//       rpcFallbacks.push(http());
//     }

//     return createClient({
//       chain,
//       transport: rpcFallbacks.length > 1 ? fallback(rpcFallbacks) : rpcFallbacks[0],
//       ...(chain.id !== (hardhat as Chain).id
//         ? {
//             pollingInterval: scaffoldConfig.pollingInterval,
//           }
//         : {}),
//     });
//   },
// });

import { createConfig } from '@privy-io/wagmi';
import { monadTestnet, sepolia } from 'viem/chains';
import { http } from 'wagmi';

export const wagmiConfig = createConfig({
  chains: [monadTestnet],
  transports: {
    [monadTestnet.id]: http(),
    [sepolia.id]: http(),
  },
});