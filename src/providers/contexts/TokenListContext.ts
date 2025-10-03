import { createContext } from 'react';
import { Address } from 'viem';
import { ApexToken } from '@/components/TradeV2/types';

export type SortOption = 'symbol' | 'name' | 'balance' | 'balanceUSD' | 'type';

export interface TokenSortConfig {
  key: SortOption;
  direction: 'asc' | 'desc';
}

export interface TokenFilterOptions {
  searchQuery?: string;
  tags?: string[];
  hasBalance?: boolean;
  tokenType?: 'native' | 'wrapped' | 'all';
}

export interface TokenListContextValue {
  // Token data
  tokens: ApexToken[]; // All tokens with balances
  filteredTokens: ApexToken[];
  popularTokens: ApexToken[];

  // Loading states - global for all tokens
  isLoadingBalances: boolean;
  error: Error | null;

  // Filter and sort functionality
  filterOptions: TokenFilterOptions;
  sortConfig: TokenSortConfig;
  updateFilterOptions: (options: Partial<TokenFilterOptions>) => void;
  updateSortConfig: (config: TokenSortConfig) => void;

  // Tag-related info
  availableTags: string[];

  // Helper functions
  refreshBalances: () => Promise<void>;
  getPopularTokens: (limit?: number) => ApexToken[];

  // Wrapped token helpers
  getUnderlyingToken: (wrappedTokenAddress: Address) => ApexToken | undefined;
  getWrappedToken: (underlyingTokenAddress: Address) => ApexToken | undefined;
}

// Default context value
export const defaultTokenListContextValue: TokenListContextValue = {
  tokens: [],
  filteredTokens: [],
  popularTokens: [],
  isLoadingBalances: false,
  error: null,
  filterOptions: {
    tokenType: 'all',
  },
  sortConfig: {
    key: 'balance',
    direction: 'desc',
  },
  availableTags: [],
  updateFilterOptions: () => {},
  updateSortConfig: () => {},
  refreshBalances: async () => {},
  getPopularTokens: () => [],
  getUnderlyingToken: () => undefined,
  getWrappedToken: () => undefined,
};

export const TokenListContext = createContext<TokenListContextValue>(defaultTokenListContextValue);
