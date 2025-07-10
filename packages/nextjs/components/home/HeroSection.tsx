import React from "react";
import ComingSoonTokens from "./ComingSoonTokens";
import HeroSectionCopy from "./HeroSectionCopy";
import { fetchUpcomingTokens } from "~~/graphql/graphQlClient2";
import { getQueryClient } from "~~/utils/getQueryClient";

const HomeHeroSection = async () => {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery({
    queryKey: ["upcoming"],
    queryFn: async () => {
      return await fetchUpcomingTokens(undefined);
    },
  });

  return (
    <section
      className="relative z-0 md:h-[60rem] grid grid-cols-1 md:grid-cols-2 content-start md:justify-between md:content-center gap-[6rem] md:gap-0 py-[calc(var(--container-py)*3)]"
      data-fade-y-desktop="1"
    >
      <div className="w-full h-full absolute inset-0 bg-[url(/hero-background-mobile.png)] opacity-50 md:opacity-100 md:bg-[url(/hero-background.png)] pointer-events-none bg-no-repeat bg-cover " />
      <HeroSectionCopy />
      <div className="flex md:absolute right-[var(--container-px)] gap-[2.4rem]" data-fade-x-mobile="1">
        <ComingSoonTokens className="flex md:hidden" speed={1.25} direction="horizontal" />
        <ComingSoonTokens className="md:flex hidden" speed={1.25} direction="vertical" />
        <ComingSoonTokens className="md:flex hidden" reversed />
      </div>
    </section>
  );
};

export default HomeHeroSection;
