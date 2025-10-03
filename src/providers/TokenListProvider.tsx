import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Address } from 'viem';
import { TokenListContext, TokenFilterOptions, TokenSortConfig } from './contexts/TokenListContext';
import { ApexToken, isWrappedToken } from '@/components/TradeV2/types';
import { useActiveWalletContext } from './ActiveWalletProvider';
import useTokenBalances from '@/hooks/Core/useTokenBalances';
import { BLACKLIST } from '@/config/constants/constants';
import { ChainId } from '@/config/chains';
import useGetPriceInUSD from '@/hooks/Core/useGetPriceInUSD';
import { useRemoteTokenList } from '@/hooks/Core/useRemoteTokenList';

interface TokenListProviderProps {
  children: React.ReactNode;
}

export const TokenListProvider: React.FC<TokenListProviderProps> = ({ children }) => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address | undefined;
  const activeChainId = account.chainId as ChainId;
  const [priceUSD] = useGetPriceInUSD(true);

  // Type assertion for the imported JSON
  const { tokenList: apexTokenList, loading: loadingTokenList, error: tokenListError } = useRemoteTokenList();

  const typedApexTokenList = Array.isArray(apexTokenList) ? apexTokenList : [];

  // Filter tokens by chain and blacklist
  const chainTokens = useMemo(() => {
    return typedApexTokenList.filter(
      (token) =>
        token.chainId === activeChainId && !BLACKLIST.ADDRESSES[activeChainId].includes(token.address as Address),
    );
  }, [activeChainId, typedApexTokenList]);

  // Get token balances with USD values already calculated
  const { tokensWithBalances, isLoading, error, refresh } = useTokenBalances(chainTokens, priceUSD);

  // Filter and sort state
  const [filterOptions, setFilterOptions] = useState<TokenFilterOptions>({
    tokenType: 'all',
  });
  const [sortConfig, setSortConfig] = useState<TokenSortConfig>({
    key: 'balanceUSD',
    direction: 'desc',
  });

  // Get all unique tags from tokens
  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    tokensWithBalances.forEach((token) => {
      if (token.tags && token.tags.length > 0) {
        token.tags.forEach((tag) => tagSet.add(tag));
      }
    });
    return Array.from(tagSet);
  }, [tokensWithBalances]);

  // Apply filters to the tokens
  const filteredTokens = useMemo(() => {
    let result = [...tokensWithBalances];

    // Filter by search query (name, symbol, address)
    if (filterOptions.searchQuery) {
      const query = filterOptions.searchQuery.toLowerCase();
      result = result.filter(
        (token) =>
          token.name.toLowerCase().includes(query) ||
          token.symbol.toLowerCase().includes(query) ||
          token.address.toLowerCase().includes(query) ||
          (isWrappedToken(token) && token.underlyingToken.address.toLowerCase().includes(query)),
      );
    }

    // Filter by token type
    if (filterOptions.tokenType && filterOptions.tokenType !== 'all') {
      result = result.filter((token) => token.type === filterOptions.tokenType);
    }

    // Filter by tags
    if (filterOptions.tags && filterOptions.tags.length > 0) {
      result = result.filter((token) => token.tags && filterOptions.tags!.some((tag) => token.tags!.includes(tag)));
    }

    // Filter by balance
    if (filterOptions.hasBalance) {
      result = result.filter((token) => (token.balance ? token.balance > 0n : false));
    }

    // Apply sorting
    result.sort((a, b) => {
      let comparison = 0;

      switch (sortConfig.key) {
        case 'symbol':
          comparison = a.symbol.localeCompare(b.symbol);
          break;
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'balance':
          comparison = (a.balance ?? 0n) > (b.balance ?? 0n) ? 1 : (a.balance ?? 0n) < (b.balance ?? 0n) ? -1 : 0;
          break;
        case 'balanceUSD': {
          // Step 1: Check if either token has a positive balance
          const aBalanceUSD = a.balanceUSD || 0;
          const aUnderlyingBalanceUSD = isWrappedToken(a) ? a.underlyingToken.balanceUSD || 0 : 0;
          const aTotalBalanceUSD = aBalanceUSD + aUnderlyingBalanceUSD;

          const bBalanceUSD = b.balanceUSD || 0;
          const bUnderlyingBalanceUSD = isWrappedToken(b) ? b.underlyingToken.balanceUSD || 0 : 0;
          const bTotalBalanceUSD = bBalanceUSD + bUnderlyingBalanceUSD;

          const aHasBalance = aTotalBalanceUSD > 0;
          const bHasBalance = bTotalBalanceUSD > 0;

          // First priority: Tokens with balance > 0
          if (aHasBalance && !bHasBalance) return -1;
          if (!aHasBalance && bHasBalance) return 1;

          // If both have balances or both don't, compare balanceUSD
          if (aHasBalance && bHasBalance) {
            comparison = aTotalBalanceUSD - bTotalBalanceUSD;
            if (comparison !== 0) return comparison > 0 ? -1 : 1; // Higher balanceUSD first
          }

          // If we reach here, either:
          // 1. Both have zero balance, OR
          // 2. Both have balance but the same exact amount

          // Second priority: Sort by liquidityUSD
          const aLiquidity = a.liquidityUSD || 0;
          const bLiquidity = b.liquidityUSD || 0;
          comparison = aLiquidity - bLiquidity;
          if (comparison !== 0) return comparison > 0 ? -1 : 1; // Higher liquidity first

          // Third priority: Bluechip status
          const aIsBluechip = a.tags?.includes('bluechip') || false;
          const bIsBluechip = b.tags?.includes('bluechip') || false;
          if (aIsBluechip && !bIsBluechip) return -1;
          if (!aIsBluechip && bIsBluechip) return 1;

          // Fourth priority: Alphabetical order
          return a.symbol.localeCompare(b.symbol);
        }
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
      }

      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [tokensWithBalances, filterOptions, sortConfig]);

  // Get popular tokens (based on tags or predefined list)
  const popularTokens = useMemo(() => {
    return filteredTokens.filter((token) => token.tags && token.tags.includes('popular')).slice(0, 10);
  }, [filteredTokens]);

  // Update filter options
  const updateFilterOptions = useCallback((options: Partial<TokenFilterOptions>) => {
    setFilterOptions((prev) => ({ ...prev, ...options }));
  }, []);

  // Update sort config
  const updateSortConfig = useCallback((config: TokenSortConfig) => {
    setSortConfig(config);
  }, []);

  // Get token by address
  const getTokenByAddress = (address: Address): ApexToken | undefined => {
    const token = tokensWithBalances.find((token) => token.address.toLowerCase() === address.toLowerCase());

    return token;
  };

  // Get popular tokens with limit
  const getPopularTokens = useCallback(
    (limit = 5): ApexToken[] => {
      return popularTokens.slice(0, limit);
    },
    [popularTokens],
  );

  // Get underlying token for a wrapped token
  const getUnderlyingToken = useCallback(
    (wrappedTokenAddress: Address): ApexToken | undefined => {
      const wrappedToken = getTokenByAddress(wrappedTokenAddress);
      if (!wrappedToken || !isWrappedToken(wrappedToken)) return undefined;

      // Find the token that matches the underlying token address
      return tokensWithBalances.find(
        (token) => token.address.toLowerCase() === wrappedToken.underlyingToken.address.toLowerCase(),
      );
    },
    [getTokenByAddress, tokensWithBalances],
  );

  // Get wrapped token for an underlying token
  const getWrappedToken = useCallback(
    (underlyingTokenAddress: Address): ApexToken | undefined => {
      return tokensWithBalances.find(
        (token) =>
          isWrappedToken(token) && token.underlyingToken.address.toLowerCase() === underlyingTokenAddress.toLowerCase(),
      );
    },
    [tokensWithBalances],
  );

  // Refresh balances when account changes
  useEffect(() => {
    if (accountAddress) {
      refresh();
    }
  }, [accountAddress, refresh]);

  // Context value
  const value = {
    tokens: tokensWithBalances,
    filteredTokens,
    popularTokens,
    isLoadingBalances: isLoading || loadingTokenList,
    error: error || tokenListError,
    filterOptions,
    sortConfig,
    updateFilterOptions,
    updateSortConfig,
    availableTags,
    refreshBalances: refresh,
    getPopularTokens,
    getUnderlyingToken,
    getWrappedToken,
  };

  return <TokenListContext.Provider value={value}>{children}</TokenListContext.Provider>;
};
