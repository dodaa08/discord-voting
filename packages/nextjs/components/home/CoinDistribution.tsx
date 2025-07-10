import React from "react";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipTrigger } from "../common/ToolTip";
import { UserRound } from "lucide-react";
import { AirdropIcon } from "~~/icons/symbols";
import { formatVolume } from "~~/lib/utils";

interface CoinDistributionProps {
  airdropCount: number;
  holdersCount: number;
  top10Share: number;
  devPercentage: number;
  tokenAddress: string;
  volume: number;
}

const CoinDistribution: React.FC<CoinDistributionProps> = ({
  airdropCount,
  holdersCount,
  top10Share,
  devPercentage,
  tokenAddress,
  volume,
}) => {
  const items = [
    {
      key: "airdrop",
      label: <AirdropIcon className="w-[0.8rem] h-[1.2rem] md:w-[1.2rem] md:h-[1.6rem]" />,
      value: airdropCount,
      tooltip: "Number of wallets that received tokens via airdrop",
    },
    {
      key: "holders",
      label: <UserRound className="h-[1.2rem] md:h-[1.6rem] w-auto" />,
      value: holdersCount,
      tooltip: "Number of holders",
    },
    { key: "top10", label: "T10", value: `${(top10Share * 100).toFixed(1)}%`, tooltip: "Top 10 holders percentage" },
    {
      key: "dev",
      label: "DEV",
      value: `${devPercentage}%`,
      tooltip: "Dev held: The percentage of the supply that the dev holds",
    },
    { key: "volume", label: "Vol", value: `$${formatVolume(volume)}`, tooltip: "Top 10 holders percentage" },
  ];

  return (
    <Link href={`/coin/${tokenAddress}`} className="flex items-center gap-[1.6rem] font-semibold">
      <div className="grid grid-cols-3 sm:flex items-stretch gap-[0.8rem] sm:justify-start justify-between">
        {items.map(({ key, label, value, tooltip }) => (
          <Tooltip key={key}>
            <TooltipTrigger>
              <div className="bg-warning-800/10 border-[1px] border-warning-500/50 flex items-center gap-[4px] p-[0.4rem] rounded-xs px-[0.8rem] text-[0.8rem] md:text-[1rem]">
                <span className="text-warning-500 flex items-center">{label}</span>
                <span>{value}</span>
              </div>
            </TooltipTrigger>
            <TooltipContent>{tooltip}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </Link>
  );
};

export default CoinDistribution;
