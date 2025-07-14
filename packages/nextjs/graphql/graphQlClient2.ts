import { gql, request } from "graphql-request";
import { snakeToCamel, validateTokenAddress } from "~~/lib/utils";
import {
  AccountData,
  AccountDetailsResponse,
  AccountProfileData,
  AirdropResponse,
  Community,
  CreateAccount,
  CultToken,
  CultTokensResponse,
  TokenTrade,
  TokensCreatedResponse,
  TopHolder,
  TopHoldersResponse,
  TopHolders as TopHoldersType,
} from "~~/types/types";
import { parseIPFSMetadata } from "~~/utils/externalAPIs/ipfs";

// const BASE_URL = "http://localhost:8080/api";
const BASE_URL = "https://cult-backend-v2.onrender.com/api";
// const BASE_URL = "http://0.0.0.0:10000/api";
const envioEndpoint = process.env.NEXT_PUBLIC_ENVIO_ENDPOINT;
// This is to get latest coins for homepage
export const cultTokensQuery = gql`
  query GetCultTokens($first: Int, $skip: Int) {
    CultToken(limit: $first, offset: $skip) {
      tokenAddress
      tokenCreator {
        id # Creator's address
      }
      name
      symbol
      ipfsData {
        content
      }
    }
  }
`;

export const createWatchlist = async (accountId: string, tokenId: string): Promise<{ success: boolean }> => {
  try {
    const response = await fetch(`${BASE_URL}/account/watchlist`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        account_id: accountId,
        cult_token_id: tokenId,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText);
      throw new Error(`Failed to add token to watchlist: ${response.status} ${errorText}`);
    }

    return { success: true };
  } catch (error) {
    console.error("Error posting to watchlist:", error);
    throw error;
  }
};

export const fetchDiscoverTokenData = async <T>(
  accountId: `0x${string}` | undefined,
  apiPath: T,
  options: { offset: number; limit: number },
): Promise<CultTokensResponse> => {
  try {
    let url = `${BASE_URL}/${apiPath}/${options.offset}/${options.limit}/desc`;
    if (accountId) url = `${url}?account_id=${accountId}`;
    const response = await fetch(url);

    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText);
      throw new Error(`Failed to discover tokens: ${response.status} ${errorText}`);
    }

    const data = await response.json();

    const normalizedCultTokens = data.map((trade: any) => snakeToCamel(trade));

    return {
      cultTokens: normalizedCultTokens,
    };
  } catch (error) {
    if (error instanceof Error) console.error(error.message);
    throw error;
  }
};

export const fetchTrendingTokensData = async (
  accountId: `0x${string}` | undefined,
  options: { offset: number; limit: number },
): Promise<CultTokensResponse> => {
  try {
    let url = `${BASE_URL}/top/${options.offset}/${options.limit}/desc`;
    if (accountId) url = `${url}?account_id=${accountId}`;

    const response = await fetch(url);

    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText);
      throw new Error(`Failed to fetch trending tokens: ${response.status} ${errorText}`);
    }

    const data = await response.json();

    const normalizedCultTokens = data.map((trade: any) => snakeToCamel(trade));

    return {
      cultTokens: normalizedCultTokens,
    };
  } catch (error) {
    if (error instanceof Error) console.error(error.message);
    throw error;
  }
};

export const fetchUpcomingTokens = async (accountId: `0x${string}` | undefined): Promise<CultToken[]> => {
  try {
    let url = `${BASE_URL}/cult/upcoming`;
    if (accountId) url = `${url}?account_id=${accountId}`;

    const response = await fetch(url);

    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText);
      throw new Error(`Failed to fetch upcoming: ${response.status} ${errorText}`);
    }

    const data = await response.json();

    return data.map((trade: any) => snakeToCamel(trade));
  } catch (error) {
    if (error instanceof Error) console.error(error.message);
    throw error;
  }
};

// This is to get top performing coins for homepage
const TopCoins = gql`
  {
    CultToken(limit: 3) {
      tokenAddress
      tokenCreator {
        id
      }
      name
      symbol
      ipfsData {
        content
      }
    }
  }
`;

//updated the function to work with existing schema
export async function fetchTopCoins(): Promise<CultTokensResponse> {
  // We're using 'any' for the response so we can transform it freely.
  const response: any = await request(envioEndpoint, TopCoins);

  // Transform each token so ipfsData is a single object rather than an array.
  const normalizedCultTokens = response.CultToken.map((token: any) => {
    return {
      ...token,
      ipfsData: token.ipfsData?.[0] ?? { content: "" },
      // Fallback to an empty content if the array is empty
    };
  });

  return {
    cultTokens: normalizedCultTokens,
  };
}

const TokenPageData = gql`
  query GetCultTokenData($tokenAddress: String_comparison_exp!) {
    CultToken(where: { tokenAddress: $tokenAddress }) {
      id
      tokenCreator {
        id
      }
      airdropContract {
        id
      }
      bondingCurve
      name
      symbol
      poolAddress
      blockTimestamp
      holderCount
      ipfsData {
        content
      }
    }
  }
`;

export const fetchTokenPageData = async (tokenAddress: `0x${string}`): Promise<CultToken> => {
  const url = `${BASE_URL}/cult/${tokenAddress}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch token date: ${response.statusText}`);
  }

  const token = await response.json();

  return snakeToCamel(token);
};

const TopHolders = gql`
  query TopHolders($tokenAddress: CultToken_bool_exp, $first: Int, $skip: Int) {
    TokenBalance(where: { token: $tokenAddress }, order_by: { value: desc }, limit: $first, offset: $skip) {
      value
      account {
        id
      }
    }
  }
`;
export const fetchTopHolders = async (tokenAddress: string, first = 10, skip = 0): Promise<TopHoldersResponse> => {
  // Build the filter object that matches CultToken_bool_exp for a token's id
  const variables = {
    tokenAddress: {
      id: {
        _eq: tokenAddress,
      },
    },
    first,
    skip,
  };

  // Make the request
  const response: any = await request<{ TokenBalance: TopHoldersType[] }>(envioEndpoint, TopHolders, variables);

  return {
    tokenBalances: response.TokenBalance,
  };
};

const TokenTrades = gql`
  query GetTokenTradesPaginated($tokenAddress: CultToken_bool_exp = {}, $first: Int, $skip: Int) {
    TokenTrade(where: { token: $tokenAddress }, order_by: { timestamp: desc }, limit: $first, offset: $skip) {
      id
      tradeType
      trader {
        id
      }
      recipient {
        id
      }
      orderReferrer {
        id
      }
      ethAmount
      tokenAmount
      traderTokenBalance
      marketType
      timestamp
      transactionHash
    }
  }
`;

// GraphQL query
const TokensCreated = gql`
  query TokensCreated($accountId: String!) {
    Account(where: { id: { _eq: $accountId } }) {
      slug
      diamondHandProbability
      feeCollected
      totalReferrals
      created {
        id
        name
        symbol
        ipfsData {
          content
        }
      }
      balances {
        id
        lastBought
        lastSold
        token_id
        value
        token {
          name
          symbol
          ipfsData {
            content
          }
        }
      }
    }
  }
`;

export const fetchWatchList = async ({
  accountId,
  offset,
  limit,
}: {
  accountId: string;
  offset: number;
  limit: number;
}): Promise<CultToken[]> => {
  const response = await fetch(`${BASE_URL}/account/${accountId}/watchlist/${offset}/${limit}`);
  return response.json();
};

export const fetchAccountData = async (accountId: string): Promise<AccountProfileData> => {
  const response = await fetch(`${BASE_URL}/accountData/${accountId}`);
  const data = await response.json();
  return snakeToCamel(data);
};

export const fetchAccount = async (accountId: string): Promise<AccountData> => {
  try {
    const response = await fetch(`${BASE_URL}/account/${accountId}`);

    if (!response.ok) {
      let errorMessage = "";
      // Use specific message based on status code
      switch (response.status) {
        case 404:
          errorMessage = `Account not found (404)`;
          break;
        case 401:
          errorMessage = `Unauthorized access (401)`;
          break;
        case 500:
          errorMessage = `Server error (500)`;
          break;
      }
      throw new Error(`💣 ${errorMessage}`);
    }

    const data = await response.json();
    return snakeToCamel(data);
  } catch (error) {
    console.error(error);
    throw error; // rethrow to allow further handling by the caller
  }
};

export const createAccount = async (payload: {
  discord?: string;
  referral_code: string;
  twitter?: string;
  user_id: string;
}): Promise<CreateAccount> => {
  try {
    const response = await fetch(`${BASE_URL}/account`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    switch (response.status) {
      case 201: {
        const data = await response.json();
        return snakeToCamel(data);
      }
      case 400:
        throw new Error("Invalid referral code.");
      case 409:
        throw new Error("Account already exists.");
      case 500:
        throw new Error("Internal server or database error.");
      default:
        throw new Error(`Unexpected response status: ${response.status}`);
    }
  } catch (error) {
    console.error("Failed to create an account:", error);
    throw error; // rethrow to allow further handling by the caller
  }
};

export const fetchAirdrop = async (accountId: string, tokenAddress: `0x${string}`): Promise<AirdropResponse> => {
  const url = `${BASE_URL}/airdrop/proof/${accountId}/${tokenAddress}`;
  const response = await fetch(url);

  if (!response.ok) {
    const error = Error(`Failed to fetch airdrop proof: ${response.status} ${response.statusText}`);
    (error as any).status = response.status;
    throw error;
  }

  // e.g. { token_id, account_id, merkle_root, merkle_proof: [...], community_id, community_name, total_amount, transaction_hash }
  const raw = await response.json();
  // Convert snake_case keys → camelCase
  return snakeToCamel(raw) as AirdropResponse;
};

export async function fetchTokenTrades(
  tokenAddress: `0x${string}`,
  options: {
    offset?: number;
    limit?: number;
    signal?: AbortSignal;
  } = {},
): Promise<TokenTrade[]> {
  const { offset = 0, limit = 10, signal } = options;
  validateTokenAddress(tokenAddress);
  const url = new URL(`${BASE_URL}/cult/${tokenAddress}/trades/${offset}/${limit}`);
  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    throw new Error(`Error fetching token trades (${response.status}): ${errorText}`);
  }
  const raw = (await response.json()) as TokenTrade[];
  return raw.map(item => snakeToCamel(item)) as TokenTrade[];
}

export async function fetchHolderDistribution(
  tokenAddress: `0x${string}`,
  options: {
    offset?: number;
    limit?: number;
    signal?: AbortSignal;
  } = {},
): Promise<TopHolder[]> {
  const { offset = 0, limit = 10, signal } = options;
  validateTokenAddress(tokenAddress);
  const url = new URL(`${BASE_URL}/cult/${tokenAddress}/top-holders/${offset}/${limit}`);
  const response = await fetch(url.toString(), { signal });
  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    throw new Error(`Error fetching top holders (${response.status}): ${errorText}`);
  }
  const raw = (await response.json()) as TopHolder[];
  return raw.map(item => snakeToCamel(item)) as TopHolder[];
}

export async function fetchCommunities(): Promise<Community[]> {
  try {
    const response = await fetch(`${BASE_URL}/communities`);

    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText);
      throw new Error(`Failed to fetch communites: ${response.status} ${errorText}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error) console.error(error.message);
    throw error;
  }
}

export const fetchTokensCreated = async (accountId: string): Promise<TokensCreatedResponse> => {
  const response: any = await request(envioEndpoint, TokensCreated, { accountId });
  const accountData: AccountData | null = response?.Account?.[0]
    ? {
        created: response.Account[0].created.map((token: any) => {
          let image: string | undefined;
          if (token.ipfsData?.[0]?.content) {
            try {
              const metadata = parseIPFSMetadata(token.ipfsData[0].content);
              image = metadata?.imageUrl || undefined;
            } catch (error) {
              console.error("Error parsing IPFS metadata:", error);
            }
          }
          return {
            id: token.id,
            name: token.name,
            symbol: token.symbol,
            image,
          };
        }),
        balances: response.Account[0].balances.map((balance: any) => {
          let image: string | undefined;
          if (balance.token?.ipfsData?.[0]?.content) {
            try {
              const metadata = parseIPFSMetadata(balance.token.ipfsData[0].content);
              image = metadata?.imageUrl || undefined;
            } catch (error) {
              console.error("Error parsing IPFS metadata for balance:", error);
            }
          }
          return {
            id: balance.id,
            lastBought: balance.lastBought,
            lastSold: balance.lastSold,
            token_id: balance.token_id,
            name: balance.token.name,
            symbol: balance.token.symbol,
            value: balance.value,
            image,
          };
        }),
        slug: response.Account[0].slug || "",
        diamondHandProbability: response.Account[0].diamondHandProbability || 0,
        feeCollected: response.Account[0].feeCollected?.toString() || "0",
        totalReferrals: response.Account[0].totalReferrals || 0,
      }
    : null;

  return {
    accountData,
  };
};

const AccountDetails = gql`
  query AccountDetails($accountId: String!) {
    Account(where: { id: { _eq: $accountId } }) {
      id
      slug
      diamondHandProbability
      feeCollected
      totalReferrals
    }
  }
`;

// Updated function that matches the pattern of fetchTokenTrades
export const fetchAccountDetails = async (accountId: string): Promise<{ accountData: AccountProfileData | null }> => {
  // Prepare the query variables
  const variables = { accountId };

  // Execute the GraphQL query
  const response = await request<AccountDetailsResponse>(
    envioEndpoint, // Replace with your actual endpoint
    AccountDetails,
    variables,
  );

  // Check if Account data exists and transform it
  const accountData =
    response.Account.length > 0
      ? {
          id: response.Account[0].id,
          slug: response.Account[0].slug,
          diamondHandProbability: response.Account[0].diamondHandProbability,
          feeCollected: response.Account[0].feeCollected ? response.Account[0].feeCollected.toString() : "0",
          totalReferrals: response.Account[0].totalReferrals || 0,
        }
      : null;

  // Return in a format that matches your other fetch functions
  return {
    accountData,
  };
};
