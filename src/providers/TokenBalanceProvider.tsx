import React, { createContext, useContext, ReactNode } from 'react';
import { Address, GetBalanceErrorType } from 'viem';
import useGetWalletBalance from '@/hooks/Core/useGetWalletBalance';

interface TokenBalanceContextType {
  balance: bigint | undefined;
  symbol: string | undefined;
  decimals: number | undefined;
  isLoading: boolean;
  error: GetBalanceErrorType | null;
  refreshBalance: () => void;
  nativeBalance: bigint | undefined;
  nativeSymbol: string | undefined;
  nativeDecimals: number | undefined;
  nativeIsLoading: boolean;
  nativeError: GetBalanceErrorType | null;
  nativeRefreshBalance: () => void;
}

const TokenBalanceContext = createContext<TokenBalanceContextType | undefined>(undefined);

export const useTokenBalance = (): TokenBalanceContextType => {
  const context = useContext(TokenBalanceContext);
  if (context === undefined) {
    throw new Error('useTokenBalance must be used within a TokenBalanceProvider');
  }
  return context;
};

interface TokenBalanceProviderProps {
  tokenAddress: Address | undefined;
  children: ReactNode;
}

export const TokenBalanceProvider: React.FC<TokenBalanceProviderProps> = ({ tokenAddress, children }) => {
  const [balance, symbol, decimals, isLoading, error, refreshBalance] = useGetWalletBalance(tokenAddress);
  const [nativeBalance, nativeSymbol, nativeDecimals, nativeIsLoading, nativeError, nativeRefreshBalance] =
    useGetWalletBalance();

  return (
    <TokenBalanceContext.Provider
      value={{
        balance,
        symbol,
        decimals,
        isLoading,
        error,
        nativeBalance,
        nativeSymbol,
        nativeDecimals,
        nativeIsLoading,
        nativeError,
        refreshBalance,
        nativeRefreshBalance,
      }}
    >
      {children}
    </TokenBalanceContext.Provider>
  );
};
