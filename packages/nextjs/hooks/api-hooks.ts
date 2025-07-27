import { useEffect, useState } from "react";
import axiosInstance from "~~/axios-config/axiosInstance";

export function useCreateAccount() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);

  async function createAccount(body: { user_id: string; twitter?: string; discord?: string; referral_code?: string }) {
    setLoading(true);
    setError(null);
    try {
      const res = await axiosInstance.post("/account", body);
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
      try {
        const res = await axiosInstance.get(`/account/${userId}`);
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
      try {
        const res = await axiosInstance.get(`/account/${accountId}/communities`);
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
      try {
        const res = await axiosInstance.get(`/airdrop/proof/${accountId}/${tokenId}`);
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
  // Try different approaches to fetch all available data
  const attempts = [
    // Try with high limit
    () => axiosInstance.get("/accounts/ranking?limit=50000"),
    // Try with no limit parameter
    () => axiosInstance.get("/accounts/ranking?limit=0"),
    // Try with size parameter (some APIs use 'size' instead of 'limit')
    () => axiosInstance.get("/accounts/ranking?size=50000"),
    // Try with all parameter
    () => axiosInstance.get("/accounts/ranking?all=true"),
    // Fallback to original call
    () => axiosInstance.get("/accounts/ranking"),
  ];

  for (let i = 0; i < attempts.length; i++) {
    try {
      const response = await attempts[i]();
      const dataLength = response.data.length;
      
      // If we got more than 100 results, we likely succeeded in getting all data
      if (dataLength > 100 || i === attempts.length - 1) {
        return response.data;
      }
    } catch (error: any) {
      // Continue to next attempt
      if (i === attempts.length - 1) {
        throw new Error(error.response?.data || error.message);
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
  reputation: number | null;
}

// Get user rank and reputation score by user ID
export async function getUserRank(userId: string): Promise<AccountRankResponse> {
  if (!userId) {
    throw new Error("User ID is required.");
  }

  try {
    const res = await axiosInstance.get(`/account/${userId}/rank`);
    return res.data;
  } catch (error: any) {
    throw new Error(error.response?.data || error.message);
  }
}
