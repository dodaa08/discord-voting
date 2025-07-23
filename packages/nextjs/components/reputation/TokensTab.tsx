import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../common/Tabs";
import CoinCard from "../home/DiscoverCoins/CoinCard";
import UpcomingToken from "./UpcomingToken";
import { tokens } from "~~/constants";
import { StarIcon, ZapIcon } from "~~/icons/symbols";

const TokensTab = () => {
  return (
    <Tabs defaultValue="featured" className="w-full grid grid-cols-1 sm:grid-cols-[18%_1fr] gap-[1.6rem]">
      <aside className="sm:bg-white/5 rounded-0 pb-[0.8rem] sm:rounded-md sm:p-[2.4rem] sm:min-h-[60vh] h-full sm:border-0 border-b border-b-white/10">
        <TabsList className="p-0 bg-transparent flex sm:flex-col gap-[0.8rem] w-full justify-start">
          <TabsTrigger
            value="featured"
            className="flex items-center bg-white/5 sm:data-[state=active]:border-white/20 rounded-full sm:rounded-sm sm:bg-transparent border border-transparent gap-[0.4rem] sm:gap-[0.8rem] leading-tight sm:p-[1.2rem] w-fit px-[1.2rem] sm:w-full group justify-start sm:data-[state=active]:bg-transparent"
          >
            <StarIcon className="w-[1rem] sm:w-[1.4rem] group-data-[state=active]:fill-accent-500" />
            <span>Featured</span>
          </TabsTrigger>
          <TabsTrigger
            value="upcoming"
            className="flex items-center bg-white/5 sm:data-[state=active]:border-white/20 rounded-full sm:rounded-sm sm:bg-transparent border border-transparent gap-[0.4rem] sm:gap-[0.8rem] leading-tight md:p-[1.2rem] w-fit px-[1.2rem] sm:w-full group justify-start sm:data-[state=active]:bg-transparent"
          >
            <ZapIcon className="w-[1rem] sm:w-[1.4rem] group-data-[state=active]:text-accent-500" />
            <span>Upcoming</span>
          </TabsTrigger>
        </TabsList>
      </aside>
      <TabsContent value="featured">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-[0.8rem] justify-center items-center">
          {tokens?.map(token => <CoinCard className="mx-auto" key={token.id} token={token} rank={0} stage={token.isGraduated ? "Live" : "Prebuy"} />)}
        </div>
      </TabsContent>
      <TabsContent value="upcoming">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-[0.8rem]">
          {[...new Array(8)].map((_, i) => (
            <UpcomingToken className="w-auto sm:w-auto" key={i} />
          ))}
        </div>
      </TabsContent>
    </Tabs>
  );
};

export default TokensTab;
