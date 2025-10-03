import { createContext } from 'react';

// Base API response types
export interface BaseTokenScreenerData {
  address: string;
  price: string;
  priceChanges: {
    '1H': number;
    '4H': number;
    //   '12H': number;
    '24H': number;
    '1W': number;
  };
  volume24h: string;
  transactions24h: number;
  uniqueTraders24h: number;
  lastUpdate: number;
}

// Enhanced data with additional calculations
export interface TokenScreenerData extends BaseTokenScreenerData {
  marketCap?: number;
  liquidity?: number;
  holders?: number;
  totalSupply?: string;
  name?: string;
  symbol?: string;
  underlyingAddress?: string;
  priceUSD?: number;
  metadataURI?: string;
}

export interface TokenScreenerContextType {
  data: TokenScreenerData[];
  loading: boolean;
  error: string | Error | null;
  timestamp: number;
  refetch: () => Promise<void>;
}

const TokenScreenerContext = createContext<TokenScreenerContextType | undefined>(undefined);

export default TokenScreenerContext;
