import { createConfig as createWagmiConfig, http } from 'wagmi';
import { monadChain, alchemyTransport } from '~~/services/web3/alchemyTransport';

export const wagmiConfig = createWagmiConfig({
  chains: [monadChain],
  transports: {
    [monadChain.id]: http(alchemyTransport.url),
  },
  ssr: true,
});
