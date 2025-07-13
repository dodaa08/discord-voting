import { alchemy, monadTestnet } from "@account-kit/infra";
console.log(monadTestnet,"monad")
export const alchemyTransport = alchemy({
  apiKey: process.env.NEXT_PUBLIC_ALCHEMY_API_KEY!,
});

export const monadChain = monadTestnet;
