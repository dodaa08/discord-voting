import { gql, request } from "graphql-request";
import {
  AccountData,
  AccountDetailsResponse,
  AccountProfileData,
  Community,
  CultTokenMetadata,
  CultTokenPageData,
  CultTokensResponse,
  TokenTrade,
  TokenTradesData,
  TokensCreatedResponse,
  TopHoldersResponse,
  TopHolders as TopHoldersType,
} from "~~/types/types";
import { parseIPFSMetadata } from "~~/utils/externalAPIs/ipfs";

//const API_BASE_URL = 'http://localhost:8080/api';
const API_BASE_URL = 'http://0.0.0.0:10000/api';

async function fetchAPI<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`);
    if (!response.ok) throw new Error('API request failed');
    return response.json();
  }


  