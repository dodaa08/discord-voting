import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../common/Tabs";
import CoinCard from "../home/DiscoverCoins/CoinCard";
import UpcomingToken from "./UpcomingToken";
import { StarIcon, ZapIcon } from "~~/icons/symbols";
import { tokens } from "~~/constants";
const TokensTab = ({ setIsModalOpen }) => {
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
          {tokens?.map((token, i) => (
            <CoinCard
              key={token.id}
              token={token}
              rank={0}
              setIsModalOpen={setIsModalOpen}
            />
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
