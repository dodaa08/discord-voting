import { useEffect, useState } from "react";
import { getAddress, isAddress } from "viem";
import axiosInstance from "~~/axios-config/axiosInstance";

export function useCreateAccount() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);

  async function createAccount(body: { user_id: string; twitter?: string; discord?: string; referral_code?: string }) {
    setLoading(true);
    setError(null);
    
    // Normalize user_id to checksum format
    let normalizedBody = { ...body };
    try {
      if (isAddress(body.user_id)) {
        normalizedBody.user_id = getAddress(body.user_id as `0x${string}`);
      } else {
        setError(`Invalid Ethereum address format: ${body.user_id}`);
        setLoading(false);
        return;
      }
    } catch (addressError) {
      setError(`Invalid address format: ${body.user_id}`);
      setLoading(false);
      return;
    }
    
    try {
      const res = await axiosInstance.post("/account", normalizedBody);
      setData(res.data);
      return res.data;
    } catch (err: any) {
      setError(err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  }

  return { createAccount, loading, error, data };
}

export function useGetAccount(userId: string) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;

    const fetchData = async () => {
      // Normalize address to checksum format
      let normalizedUserId: string;
      try {
        if (isAddress(userId)) {
          normalizedUserId = getAddress(userId as `0x${string}`);
        } else {
          setError(`Invalid Ethereum address format: ${userId}`);
          setLoading(false);
          return;
        }
      } catch (addressError) {
        setError(`Invalid address format: ${userId}`);
        setLoading(false);
        return;
      }

      try {
        const res = await axiosInstance.get(`/account/${normalizedUserId}`);
        setData(res.data);
      } catch (e: any) {
        setError(e.response?.data || e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  return { data, loading, error };
}

// Get Communities by Account
export function useGetAccountCommunities(accountId: string) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!accountId) return;

    const fetchData = async () => {
      // Normalize address to checksum format
      let normalizedAccountId: string;
      try {
        if (isAddress(accountId)) {
          normalizedAccountId = getAddress(accountId as `0x${string}`);
        } else {
          setError(`Invalid Ethereum address format: ${accountId}`);
          setLoading(false);
          return;
        }
      } catch (addressError) {
        setError(`Invalid address format: ${accountId}`);
        setLoading(false);
        return;
      }

      try {
        const res = await axiosInstance.get(`/account/${normalizedAccountId}/communities`);
        setData(res.data);
      } catch (e: any) {
        setError(e.response?.data || e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [accountId]);

  return { data, loading, error };
}

// Get Merkle Proof
export function useGetMerkleProof(accountId: string, tokenId: string) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!accountId || !tokenId) return;

    const fetchData = async () => {
      // Normalize address to checksum format
      let normalizedAccountId: string;
      try {
        if (isAddress(accountId)) {
          normalizedAccountId = getAddress(accountId as `0x${string}`);
        } else {
          setError(`Invalid Ethereum address format: ${accountId}`);
          setLoading(false);
          return;
        }
      } catch (addressError) {
        setError(`Invalid address format: ${accountId}`);
        setLoading(false);
        return;
      }

      try {
        const res = await axiosInstance.get(`/airdrop/proof/${normalizedAccountId}/${tokenId}`);
        setData(res.data);
      } catch (e: any) {
        setError(e.response?.data || e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [accountId, tokenId]);

  return { data, loading, error };
}

// Get All Communities
export function useGetCommunities() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axiosInstance.get("/communities");
        setData(res.data);
      } catch (e: any) {
        setError(e.response?.data || e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error };
}

// Get Diamond Hands
export function useGetDiamondHands() {
  const [data, setData] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axiosInstance.get("/diamond-hands");
        setData(res.data);
      } catch (e: any) {
        setError(e.response?.data || e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error };
}

export async function getLeaderboardData() {
  // Fetch top 200 addresses for leaderboard
  const attempts = [
    // Try with limit of 200
    () => axiosInstance.get("/accounts/ranking?limit=200"),
    // Try with size parameter (some APIs use 'size' instead of 'limit')
    () => axiosInstance.get("/accounts/ranking?size=200"),
    // Fallback to original call and slice to 200
    () => axiosInstance.get("/accounts/ranking"),
  ];

  for (let i = 0; i < attempts.length; i++) {
    try {
      const response = await attempts[i]();
      
      // Ensure response.data is an array
      if (!Array.isArray(response.data)) {
        console.warn('API response is not an array:', response.data);
        return [];
      }
      
      // Always limit to top 200 addresses
      const limitedData = response.data.slice(0, 200);
      
      return limitedData;
    } catch (error: any) {
      // Continue to next attempt
      if (i === attempts.length - 1) {
        console.error('All leaderboard API attempts failed:', error);
        // Return empty array instead of throwing to prevent app crash
        return [];
      }
    }
  }
}

export async function getMerkleProof(userAddress: string, tokenAddress: string) {
  if (!userAddress || !tokenAddress) {
    throw new Error("Both userAddress and tokenAddress are required.");
  }

  try {
    const res = await axiosInstance.get(`/airdrop/proof/${userAddress}/${tokenAddress}`);
    return res.data;
  } catch (error: any) {
    throw new Error(error.response?.data || error.message);
  }
}

// Type for the backend API response
interface AccountRankResponse {
  user_id: string;
  global_rank: number;
  reputation: number;
}

// Get user rank and reputation score by user ID
export async function getUserRank(userId: string): Promise<AccountRankResponse> {
  if (!userId) {
    throw new Error("User ID is required.");
  }

  // Normalize address to checksum format
  let normalizedUserId: string;
  try {
    // Check if it's a valid Ethereum address before normalizing
    if (isAddress(userId)) {
      normalizedUserId = getAddress(userId as `0x${string}`);
    } else {
      throw new Error("Invalid Ethereum address format.");
    }
  } catch (addressError) {
    throw new Error(`Invalid address format: ${userId}`);
  }

  try {
    const res = await axiosInstance.get(`/account/${normalizedUserId}/rank`);
    return res.data;
  } catch (error: any) {
    throw new Error(error.response?.data || error.message);
  }
}
