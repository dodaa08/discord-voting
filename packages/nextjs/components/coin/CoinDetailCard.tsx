import React from "react";
import Image from "next/image";
import CopyAddressToClipboard from "../common/CopyAddressToClipboard";
import SeeMore from "../common/SeeMore";
import Socials from "../common/Socials";
import { Spinner } from "../common/Spinner";
// import WatchlistButton from "./WatchlistButton";
import { formatDistanceToNow } from "date-fns";
import { Tooltip, TooltipContent, TooltipTrigger } from "~~/components/common/ToolTip";
import { PriceIncreaseIcon } from "~~/icons/symbols";
import { cn, formatLargeNumber, formatVolume, formatWeiValues } from "~~/lib/utils";
import { useTokenStore } from "~~/stores/tokenStore";
import { parseIPFSMetadata } from "~~/utils/externalAPIs/ipfs";

export const CoinDetailCard = () => {
  const { tokenAddress, subgraphData, isLoading, error } = useTokenStore();
  const metadata = subgraphData?.ipfsContent ? parseIPFSMetadata(subgraphData?.ipfsContent) : null;
  const timestamp = subgraphData?.blockTimestamp
    ? formatDistanceToNow(new Date(subgraphData.blockTimestamp), { addSuffix: true })
    : "";
  const formattedMarketCap = formatWeiValues(subgraphData?.marketCap || 0);

  if (isLoading || !subgraphData) {
    return (
      <div className=" w-full h-[29rem] bg-white/5 border border-white/10 rounded-md grid place-content-center">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="content-wrapper-card w-full h-64">
        <div className="h-full flex flex-col items-center justify-center gap-4">
          <p className="text-error-500">Error loading data: {(error as Error).message}</p>
          <p className="text-gray-600">Token Address: {tokenAddress}</p>
        </div>
      </div>
    );
  }

  // If there's no cultToken in the response
  if (!subgraphData?.id) {
    return (
      <div className="content-wrapper-card w-full h-64">
        <div className="h-full flex flex-col items-center justify-center gap-4">
          <p className="text-gray-400">No token data found in subgraph</p>
          <p className="text-gray-600">Token Address: {tokenAddress}</p>
        </div>
      </div>
    );
  }

  const coinStats = [
    {
      label: "Market Cap",
      value: `$${formattedMarketCap}`,
      tooltip: "Total value of all tokens in circulation (Price × Supply)",
    },
    {
      label: "24H Volume",
      value: `$${formatVolume(subgraphData.volume)}`,
      tooltip: "Total trading volume in the last 24 hours",
    },
    {
      label: "Airdropped",
      value: subgraphData.totalAirdropRecipientCount,
      tooltip: "Number of wallets that received the token via airdrop",
    },
  ];

  return (
    <div
      className={cn(
        "bg-white/5 border border-white/10 rounded-md grid grid-cols-1 md:grid-cols-[25%_1fr] py-[1.2rem] p-[0.8rem] md:p-[1.6rem] md:min-h-[22rem] overflow-hidden",
        metadata?.description && "min-h-[29rem]",
      )}
    >
      <div className="relative z-0 hidden md:block h-full overflow-hidden rounded-md ">
        <Image
          src={(metadata?.imageUrl as string) || ""}
          alt={subgraphData.name}
          fill
          className="object-cover h-full w-full"
        />
      </div>

      <div className="grid-rows-[repeat(2,auto)] grid gap-y-[1.2rem]  pr-[1.2rem] md:px-[2rem] md:pt-[1.6rem]">
        <div className="grid grid-cols-2 sm:grid-cols-[30%_1fr] md:grid-cols-1 gap-[0.8rem] sm:gap-[1.2rem]">
          <div className="relative z-0 block md:hidden h-full overflow-hidden rounded-md ">
            <Image
              src={(metadata?.imageUrl as string) || ""}
              alt={subgraphData.name}
              fill
              className="object-cover h-full w-full"
            />
          </div>
          <div className="flex flex-col gap-[0.8rem] sm:gap-[1.6rem]">
            <div className="border-b-[1px] border-white/5 sm:pb-[1.6rem]">
              <div className="flex items-start gap-[2px] flex-col sm:flex-row  sm:justify-between mb-[0.8rem]">
                <div className="flex items-center gap-[1.2rem]">
                  <div className="flex items-end gap-[6px] md:gap-[0.8rem] leading-tight">
                    <h3 className="text-[1.2rem] leading-none font-bold sm:text-[2rem] md:h3">
                      {subgraphData.name || "Loading..."}
                    </h3>
                    <h6 className="text-white/60 uppercase text-[0.6rem] sm:text-[0.8rem] md:text-[1.4rem]">
                      {subgraphData.symbol || "..."}
                    </h6>
                  </div>
                  {/* {subgraphData.bondingCurvePercentage ? ( */}
                  {/*   <div className="badge bg-warning-900 text-xs px-2 py-1 rounded-full">Bonding Curve</div> */}
                  {/* ) : ( */}
                  {/*   <div */}
                  {/*     className={`px-[1.2rem] py-[0.4rem] text-[1.2rem] flex items-center gap-[2px] font-bold  rounded-full  ${Number(320.15) > 0 ? "bg-success-800" : "bg-danger-500"}`} */}
                  {/*   > */}
                  {/*     <PriceIncreaseIcon />+{formatLargeNumber(subgraphData.bondingCurvePercentage)} */}
                  {/*   </div> */}
                  {/* )} */}

                  {/* Watch List Button */}

                  {/* <WatchlistButton/> */}
                </div>
                <div className="flex text-[0.6rem] sm:text-[0.8rem] md:text-[1.4rem] items-center gap-[1.2rem] text-white/60">
                  <p>{timestamp}</p>
                </div>
              </div>

              {metadata?.description && (
                <SeeMore id="Coin Description" className="font-medium text-white/80" text={metadata.description} />
              )}
            </div>
            <div className="grid grid-flow-row gap-y-[1.6rem] text-[0.8rem] md:text-[1.4rem]">
              <div className="border-b-[1px] border-white/5 pb-[0.8rem] sm:pb-[1.6rem] grid grid-flow-row sm:grid-flow-col justify-between md:justify-start gap-[1.6rem]">
                {coinStats.map(({ label, value, tooltip }, idx) => (
                  <div key={idx} className="flex flex-col gap-[1.2rem]">
                    <div className="flex items-start gap-[0.4rem] md:gap-[0.6rem]">
                      <Tooltip>
                        <TooltipTrigger
                          className="font-bold text-white/60 p-[0.4rem] w-[1rem] h-[1rem] text-[0.6rem] md:text-[1rem] leading-tight md:p-[0.8rem] sm:grid place-content-center border border-white/60 rounded-full hidden"
                          aria-label={label}
                        >
                          i
                        </TooltipTrigger>
                        <TooltipContent>{tooltip}</TooltipContent>
                      </Tooltip>
                      <div className="flex flex-row sm:flex-col justify-between w-full gap-[0.4rem] md:gap-[0.8rem]">
                        <h4 className="font-medium text-white/60 leading-tight">{label}</h4>
                        <p className="font-bold">{value}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-end">
          <div className="flex gap-2 md:gap-4 sm:flex-row flex-col font-medium text-white/60 text-[0.8rem] md:text-[1.4rem]">
            <div className="flex gap-1 items-center">
              <h4 className="">Contract:</h4>
              <CopyAddressToClipboard address={tokenAddress} />
            </div>
            <p className="sm:block hidden">•</p>
            <div className="flex gap-1 items-center">
              <h4>Created by:</h4>
              <CopyAddressToClipboard address={subgraphData.tokenCreator} />
            </div>
          </div>
          <Socials links={metadata?.socials} />
        </div>
      </div>
    </div>
  );
};

export default CoinDetailCard;
