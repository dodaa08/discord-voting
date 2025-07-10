import React from "react";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipTrigger } from "../common/ToolTip";
import { cn, formatVolume, formatWeiValues } from "~~/lib/utils";

interface CoinStatisticsProps {
  mcap: number;
  vol: number;
  tx: {
    buys: number;
    sells: number;
  };
  tokenAddress: string;
  className?: string;
}

const CoinStatistics: React.FC<CoinStatisticsProps> = ({ mcap, vol, tx, tokenAddress, className }) => {
  const stats = [
    {
      label: "mcap",
      value: `$${formatWeiValues(mcap)}`,
      colorClass: "text-white",
      tooltip: "Market Cap",
      isRaw: false,
    },
    {
      label: "vol",
      value: `$${formatVolume(vol)}`,
      colorClass: "text-white",
      tooltip: "Volume",
      isRaw: false,
    },
    // {
    //   label: "tx",
    //   value: (
    //     <span className="text-white space-x-[0.4rem]">
    //       <span className="text-success-500">{tx.buys}</span>
    //       <span>/</span>
    //       <span className="text-danger-500">{tx.sells}</span>
    //     </span>
    //   ),
    //   isRaw: true,
    //   tooltip: "Buys / Sells",
    // },
  ];

  return (
    <Link
      href={`/coin/${tokenAddress}`}
      className={cn("flex gap-[1.2rem] md:gap-[1.6rem] text-[1.2rem] md:text-[1.4rem] justify-start", className)}
    >
      {stats.map(({ label, value, tooltip, colorClass, isRaw }, index) => (
        <Tooltip key={index}>
          <div className="flex font-medium text-white/80 gap-[0.4rem]">
            <TooltipTrigger className="w-fit ">
              <span>{label}:</span>
            </TooltipTrigger>
            {isRaw ? value : <span className={colorClass}>{value}</span>}
          </div>
          <TooltipContent>{tooltip}</TooltipContent>
        </Tooltip>
      ))}
    </Link>
  );
};

export default CoinStatistics;
