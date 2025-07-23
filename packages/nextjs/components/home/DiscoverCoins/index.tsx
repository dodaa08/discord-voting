"use client";

import React, { useEffect, useState } from "react";
import CoinCard from "./CoinCard";
import DiscoverFilters from "./Filters";
import LoadMoreButton from "./LoadMoreButton";
import { useInfiniteQuery } from "@tanstack/react-query";
import { ArrowUpIcon } from "lucide-react";
import HoverButton from "~~/components/common/HoverButton";
import { fetchDiscoverTokenData } from "~~/graphql/graphQlClient2";
import { RefreshIcon, SettingsIcon } from "~~/icons/actions";
import { cn } from "~~/lib/utils";
import { CultTokensResponse } from "~~/types/types";

const ITEMS_PER_PAGE = 12;

type FilterType = "cult" | "top_volume" | "top_mkt_cap";

function DiscoverCoins() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>("cult");

  // Handle scroll events for scroll-to-top button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Function to scroll to top
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Function to get the correct API path based on filter

  const { data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage, refetch } = useInfiniteQuery({
    queryKey: ["latestCoins", activeFilter],
    async queryFn({ pageParam = 1 }): Promise<CultTokensResponse> {
      const skip = (pageParam - 1) * ITEMS_PER_PAGE;

      return await fetchDiscoverTokenData<FilterType>(undefined, activeFilter, {
        limit: ITEMS_PER_PAGE,
        offset: skip,
      });
    },
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.cultTokens.length === ITEMS_PER_PAGE ? allPages.length + 1 : undefined;
    },
    initialPageParam: 1,
    refetchInterval: 10 * 1000,
  });

  const tokens = data ? data.pages.flatMap(page => page.cultTokens) : [];

  // Handle refresh button click
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
      scrollToTop();
    } catch (error) {
      console.error("Error refreshing token data:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Handle filter change
  const handleFilterChange = (filter: FilterType) => {
    if (filter !== activeFilter) {
      setActiveFilter(filter);
    } else {
      setActiveFilter("cult");
    }
  };

  return (
    <section className="flex flex-col gap-12 relative px-[var(--container-px)] py-[calc(var(--container-py)*2)]">
      <div>
        <h2 className="h2 mb-[4.8rem] md:mb-[6.4rem] text-center split-words">
          Discover
          <span className="text-accent-500"> Cult </span>
          Tokens
        </h2>

        {/* Filter Buttons */}
        <div className="flex justify-start mb-4 md:mb-8">
          <div className="flex gap-2 md:gap-4 rounded-lg">
            <HoverButton
              variant="outline"
              onClick={() => handleFilterChange("top_volume")}
              className={cn(activeFilter === "top_volume" && "bg-accent-500 text-black hover:bg-accent-500")}
            >
              Top Volume
            </HoverButton>
            <HoverButton
              variant="outline"
              onClick={() => handleFilterChange("top_mkt_cap")}
              className={cn(activeFilter === "top_mkt_cap" && "bg-accent-500 text-black hover:bg-accent-500")}
            >
              Top Market Cap
            </HoverButton>
          </div>
        </div>

        {tokens.length === 0 && !isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 mb-4 rounded-full bg-[#27253680] flex items-center justify-center">
              <span className="w-10 h-10 text-[#787689]">
                <SettingsIcon />
              </span>
            </div>
            <h3 className="text-xl font-medium mb-2">No tokens found</h3>
            <p className="text-[#787689] max-w-md">
              No tokens have been created yet. Be the first to launch a cultural token on Monad!
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3  gap-[1.6rem]">
              {isLoading
                ? [...new Array(ITEMS_PER_PAGE)].map((_, index) => <LoadingCard key={`loading-${index}`} />)
                : tokens.map((token, idx) => (
                    <CoinCard
                      token={token}
                      key={token.id}
                      rank={idx + 1}
                      stage={token.isGraduated ? "Live" : "Prebuy"}
                    />
                  ))}
            </div>

            {/* Load More Button */}
            {hasNextPage && (
              <div className="flex justify-center mt-10">
                <LoadMoreButton handleClick={fetchNextPage} disabled={isFetchingNextPage} />
              </div>
            )}
          </>
        )}
      </div>

      {/* Scroll to top button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 p-3 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-lg hover:shadow-purple-500/30 transition-all duration-300 hover:scale-110 z-50"
          aria-label="Scroll to top"
        >
          <ArrowUpIcon className="w-6 h-6 text-white" />
        </button>
      )}
    </section>
  );
}

const LoadingCard = () => (
  <div className="w-full h-[19.4rem] rounded-sm bg-primary-500 animate-pulse border-white/10 border-[1px]" />
);

export default DiscoverCoins;
