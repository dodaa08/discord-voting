import { Dispatch, SetStateAction } from "react";
import BigNumber from "bignumber.js";
import { fetchTokenTrades } from "~~/graphql/graphQlClient2";
import { Bar, TokenMetadata, TokenTrade } from "~~/types/types";

export const supportedResolutions = ["1", "5", "15", "60", "120", "240", "24H", "7D", "30D"] as const;

type Resolution = (typeof supportedResolutions)[number];

interface PeriodParams {
  from: number;
  to: number;
  firstDataRequest: boolean;
}

// Cache bars per asset per range
const barsCache = new Map<string, Bar[]>();

/**
 * Fetches all trades for a token, handling pagination (no time filtering here).
 */
async function fetchAllTrades(tokenAddress: string): Promise<TokenTrade[]> {
  const ITEMS_PER_PAGE = 100;
  let allTrades: TokenTrade[] = [];
  let page = 1;
  let fetched: TokenTrade[];

  do {
    fetched = await fetchTokenTrades(tokenAddress as `0x${string}`, {
      limit: ITEMS_PER_PAGE,
      offset: (page - 1) * ITEMS_PER_PAGE,
    });
    allTrades = allTrades.concat(fetched);
    page++;
  } while (fetched.length === ITEMS_PER_PAGE);

  return allTrades;
}

/**
 * Convert resolution string to milliseconds
 */
function resolutionToMilliseconds(resolution: Resolution): number {
  const numeric = parseInt(resolution, 10);
  if (!isNaN(numeric)) {
    return numeric * 60_000;
  }
  switch (resolution.toUpperCase()) {
    case "24H":
    case "1D":
      return 24 * 60 * 60 * 1000;
    case "7D":
      return 7 * 24 * 60 * 60 * 1000;
    case "30D":
      return 30 * 24 * 60 * 60 * 1000;
    default:
      return 24 * 60 * 60 * 1000;
  }
}

/**
 * Process trades into OHLC bars (time in UNIX seconds)
 */
function processTradesToOHLC(trades: TokenTrade[], resolution: Resolution): Bar[] {
  const bars: Bar[] = [];
  const msInterval = resolutionToMilliseconds(resolution);

  trades.sort((a, b) => parseInt(a.timestamp, 10) - parseInt(b.timestamp, 10));

  let currentBar: Bar | null = null;

  for (const trade of trades) {
    const tsSeconds = parseInt(trade.timestamp, 10);
    const slotSec = Math.floor((tsSeconds * 1000) / msInterval) * (msInterval / 1000);

    const ethAmt = new BigNumber(trade.ethAmount);
    const tokenAmt = new BigNumber(trade.tokenAmount);
    if (tokenAmt.isZero()) continue;

    const price = ethAmt.dividedBy(tokenAmt).toNumber();
    const volume = tokenAmt.dividedBy(1e18).toNumber();

    if (!currentBar || currentBar.time !== slotSec) {
      if (currentBar) bars.push(currentBar);
      currentBar = { time: slotSec, open: price, high: price, low: price, close: price, volume };
    } else {
      currentBar.high = Math.max(currentBar.high, price);
      currentBar.low = Math.min(currentBar.low, price);
      currentBar.close = price;
      currentBar.volume += volume;
    }
  }

  if (currentBar) bars.push(currentBar);
  return bars;
}

export const Datafeed = (baseAsset: TokenMetadata) => ({
  onReady: (callback: (config: { supported_resolutions: readonly Resolution[] }) => void) => {
    callback({ supported_resolutions: supportedResolutions });
  },

  resolveSymbol: (symbolName: string, onResolve: (symbolInfo: any) => void, onError?: (error: string) => void) => {
    try {
      const params = {
        name: symbolName,
        description: "",
        type: "crypto",
        session: "24x7",
        ticker: symbolName,
        minmov: 1,
        pricescale: 1_000_000,
        has_intraday: true,
        intraday_multipliers: ["1", "5", "15", "60", "120", "240"],
        supported_resolutions: supportedResolutions,
        volume_precision: 2,
        data_status: "streaming",
      };
      onResolve(params);
    } catch (err) {
      onError?.((err as Error).message);
    }
  },

  getBars: async (
    symbolInfo: any,
    resolution: Resolution,
    periodParams: PeriodParams,
    onResult: (bars: Bar[], meta: { noData: boolean }) => void,
    onError?: (error: string) => void,
  ) => {
    const { from, to, firstDataRequest } = periodParams;
    const cacheKey = `${resolution}-${from}-${to}`;

    // Return cached bars if available
    if (barsCache.has(cacheKey)) {
      const cachedBars = barsCache.get(cacheKey)!;
      return onResult(cachedBars, { noData: cachedBars.length === 0 });
    }

    try {
      // Fetch all trades, then filter by time window
      const allTrades = await fetchAllTrades(baseAsset.tokenAddress);
      let tradesInWindow = allTrades.filter(t => {
        const ts = parseInt(t.timestamp, 10);
        return ts >= from && ts <= to;
      });

      // If in beta and no trades in window, show all trades
      if (firstDataRequest && tradesInWindow.length === 0 && allTrades.length > 0) {
        tradesInWindow = allTrades;
      }

      const bars = processTradesToOHLC(tradesInWindow, resolution);
      const noData = bars.length === 0;

      barsCache.set(cacheKey, bars);
      onResult(bars, { noData });
    } catch (err) {
      onError?.((err as Error).message);
      onResult([], { noData: true });
    }
  },

  subscribeBars: (
    symbolInfo: any,
    resolution: Resolution,
    onRealtimeCallback: (bar: Bar) => void,
    subscriberUID: string,
    onResetCacheNeededCallback: () => void,
  ) => {
    console.warn("subscribeBars not yet implemented");
  },

  unsubscribeBars: (subscriberUID: string) => {
    console.warn("unsubscribeBars not yet implemented for UID:", subscriberUID);
  },

  searchSymbols: (userInput: string, exchange: string, symbolType: string, onResult: (matches: any[]) => void) => {
    onResult([]);
  },

  getServerTime: (callback: (time: number) => void) => {
    callback(Math.floor(Date.now() / 1000));
  },

  getMarks: (_symbolInfo: any, _start: number, _end: number, onResult: (marks: any[]) => void) => {
    onResult([]);
  },

  getTimeScaleMarks: (_symbolInfo: any, _start: number, _end: number, onResult: (marks: any[]) => void) => {
    onResult([]);
  },
});
