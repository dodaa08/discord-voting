import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../common/Tabs";
import CoinCard from "../home/DiscoverCoins/CoinCard";
import UpcomingToken from "./UpcomingToken";
import { StarIcon, ZapIcon } from "~~/icons/symbols";
import { CultToken } from "~~/types/types";

const exampleToken: CultToken = {
  airdropContract: "0xAirdrop1234567890abcdef",
  blockTimestamp: "2025-07-09T15:00:00Z",
  bondingCurvePercentage: 5,
  buyTxCount24h: 132,
  creatorHoldings: 125000,
  holderCount: 2480,
  id: "0xabcdef1234567890abcdef1234567890abcdef12",
  ipfsContent: "ipfs://QmExampleHash1234567890abcdef",
  isGraduated: false,
  isWatchlisted: true,
  lastTraded: "2025-07-09T16:45:00Z",
  marketCap: 950000,
  name: "CultCoin",
  poolAddress: "0xPool1234567890abcdef",
  sellTxCount24h: 87,
  symbol: "CULT",
  tokenCreator: "0xCreator1234567890abcdef",
  topHolders: 10,
  totalAirdropRecipientCount: 400,
  volume: 380000,
  volume24h: 125000,
};

const TokensTab = ({setIsModalOpen}) => {
  return (
    <Tabs defaultValue="featured" className="w-full grid grid-cols-[18%_1fr] gap-[2.4rem]">
      <aside className="bg-white/5 rounded-md p-[2.4rem] min-h-[60vh] h-full">
        <TabsList className="p-0 bg-transparent flex flex-col gap-[0.8rem] w-full">
          <TabsTrigger
            value="featured"
            className="flex items-center data-[state=active]:border-white/20 rounded-sm bg-transparent border border-transparent gap-[0.8rem] leading-tight md:p-[1.2rem] w-full group justify-start data-[state=active]:bg-transparent"
          >
            <StarIcon className="w-[1.4rem] group-data-[state=active]:fill-accent-500" />
            <span>Featured</span>
          </TabsTrigger>
          <TabsTrigger
            value="upcoming"
            className="flex items-center data-[state=active]:border-white/20 rounded-sm bg-transparent border border-transparent gap-[0.8rem] leading-tight md:p-[1.2rem] w-full group justify-start data-[state=active]:bg-transparent"
          >
            <ZapIcon className="w-[1.4rem] group-data-[state=active]:text-accent-500" />
            <span>Upcoming</span>
          </TabsTrigger>
        </TabsList>
      </aside>
      <TabsContent value="featured">
        <div className="grid grid-cols-2 gap-[1.6rem]">
          {[...new Array(8)].map((_, i) => (
            <CoinCard setIsModalOpen={setIsModalOpen} key={i} token={exampleToken} rank={0} />
          ))}
        </div>
      </TabsContent>
      <TabsContent value="upcoming">
        <div className="grid grid-cols-2 gap-[1.6rem]">
          {[...new Array(8)].map((_, i) => (
            <UpcomingToken className="w-auto" key={i} />
          ))}
        </div>
      </TabsContent>
    </Tabs>
  );
};

export default TokensTab;
