import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../common/Tabs";
import CoinCard from "../home/DiscoverCoins/CoinCard";
import UpcomingToken from "./UpcomingToken";
import BlurredUpcomingToken from "./BlurredUpcomingToken";
import { tokens } from "~~/constants";
import { StarIcon, TrophyOutlineIcon, ZapIcon } from "~~/icons/symbols";

const TokensTab = () => {
  // Filter tokens by their status
  const prebuyTokens = tokens.filter(token => !token.isGraduated && token.marketCap > 0); // Pre-buy phase tokens
  const graduatedTokens = tokens.filter(token => token.isGraduated); // Live trading tokens

  return (
    <Tabs defaultValue="upcoming" className="w-full grid grid-cols-1 sm:grid-cols-[20%_1fr] gap-[1.6rem]">
      <aside className="sm:bg-white/5 rounded-0 pb-[0.8rem] sm:rounded-md sm:p-[2.4rem] sm:min-h-[60vh] h-full sm:border-0 border-b border-b-white/10">
        <TabsList className="p-0 bg-transparent flex sm:flex-col gap-[0.8rem] w-full justify-start">
          <TabsTrigger
            value="upcoming"
            className="flex items-center bg-white/5 sm:data-[state=active]:border-white/20 rounded-full sm:rounded-sm sm:bg-transparent border border-transparent gap-[0.4rem] sm:gap-[0.8rem] leading-tight sm:p-[1.2rem] w-fit px-[1.2rem] sm:w-full group justify-start sm:data-[state=active]:bg-transparent"
          >
            <ZapIcon className="w-[1rem] sm:w-[1.4rem] group-data-[state=active]:text-accent-500" />
            <span>Upcoming</span>
          </TabsTrigger>
          <TabsTrigger
            value="prebuy"
            className="flex items-center bg-white/5 sm:data-[state=active]:border-white/20 rounded-full sm:rounded-sm sm:bg-transparent border border-transparent gap-[0.4rem] sm:gap-[0.8rem] leading-tight sm:p-[1.2rem] w-fit px-[1.2rem] sm:w-full group justify-start sm:data-[state=active]:bg-transparent"
          >
            <StarIcon className="w-[1rem] sm:w-[1.4rem] group-data-[state=active]:fill-accent-500" />
            <span>Pre-buy</span>
          </TabsTrigger>
          <TabsTrigger
            value="graduated"
            className="flex items-center bg-white/5 sm:data-[state=active]:border-white/20 rounded-full sm:rounded-sm sm:bg-transparent border border-transparent gap-[0.4rem] sm:gap-[0.8rem] leading-tight sm:p-[1.2rem] w-fit px-[1.2rem] sm:w-full group justify-start sm:data-[state=active]:bg-transparent"
          >
            <TrophyOutlineIcon className="w-[1rem] sm:w-[1.4rem] group-data-[state=active]:text-accent-500" />
            <span>Graduated</span>
          </TabsTrigger>
        </TabsList>
      </aside>

      <TabsContent value="upcoming">
        <div className="space-y-[2.4rem]">
          <div className="flex items-center justify-between">
            <h2 className="text-[1.8rem] sm:text-[2.4rem] font-bold text-white">Upcoming Tokens</h2>
            <span className="text-white/60 text-[1rem]">4 tokens</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[1.6rem]">
            {/* Active upcoming token */}
            <UpcomingToken className="mx-auto" />
            
            {/* Blurred placeholder tokens */}
            {[...Array(3)].map((_, index) => (
              <BlurredUpcomingToken key={`blurred-${index}`} className="mx-auto" />
            ))}
          </div>
          
          {/* Info message about upcoming tokens */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-[1.5rem] mt-[2rem]">
            <p className="text-blue-400 font-medium mb-[0.5rem]">More Tokens Coming</p>
            <p className="text-white/80 text-[0.9rem]">
              We have more exciting tokens in development. Follow our announcements to be the first to know when they launch!
            </p>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="prebuy">
        <div className="space-y-[2.4rem]">
          <div className="flex items-center justify-between">
            <h2 className="text-[1.8rem] sm:text-[2.4rem] font-bold text-white">Pre-buy Phase</h2>
            <span className="text-white/60 text-[1rem]">{prebuyTokens.length} tokens</span>
          </div>
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-[1.5rem] mb-[2rem]">
            <p className="text-yellow-400 font-medium mb-[0.5rem]">Diamond Hands Only</p>
            <p className="text-white/80 text-[0.9rem]">
              These tokens are in exclusive pre-buy phase. Only diamond hands holders can participate.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[1.6rem]">
            {prebuyTokens.map(token => (
              <CoinCard className="mx-auto" key={token.id} token={token} stage="Prebuy" />
            ))}
          </div>
          {prebuyTokens.length === 0 && (
            <div className="text-center py-[4rem]">
              <p className="text-white/60 text-[1.2rem]">No tokens in pre-buy phase currently</p>
            </div>
          )}
        </div>
      </TabsContent>

      <TabsContent value="graduated">
        <div className="space-y-[2.4rem]">
          <div className="flex items-center justify-between">
            <h2 className="text-[1.8rem] sm:text-[2.4rem] font-bold text-white">Live Trading</h2>
            <span className="text-white/60 text-[1rem]">{graduatedTokens.length} tokens</span>
          </div>
          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-[1.5rem] mb-[2rem]">
            <p className="text-green-400 font-medium mb-[0.5rem]">Open Trading</p>
            <p className="text-white/80 text-[0.9rem]">
              These tokens have graduated to live trading. Everyone can trade and build reputation.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[1.6rem]">
            {graduatedTokens.map(token => (
              <CoinCard className="mx-auto" key={token.id} token={token} stage="Live" />
            ))}
          </div>
          {graduatedTokens.length === 0 && (
            <div className="text-center py-[4rem]">
              <p className="text-white/60 text-[1.2rem]">No graduated tokens currently</p>
            </div>
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
};

export default TokensTab;
