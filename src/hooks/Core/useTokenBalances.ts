import { useReadContracts } from 'wagmi';
import { Address, erc20Abi, formatEther, formatUnits } from 'viem';
import { useState, useEffect } from 'react';
import { ApexToken, isWrappedToken } from '@/components/TradeV2/types';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import ADDRESSES from '@/config/constants/contracts';
import { ChainId } from '@/config/chains';
import { bifkn314RouterV2Abi } from '@/config/abi';
import { calculateLiquidityUSDToNumber } from '@/functions/calculateTokenMetrics';
import { useWalletBalance } from 'thirdweb/react';
import { client } from '@/client';

// Amount of token for price calculation (1 token with decimals)
const getOneToken = (decimals: number) => 10n ** BigInt(decimals);

const useTokenBalances = (
  tokens: ApexToken[],
  priceUSD: string,
): {
  tokensWithBalances: ApexToken[];
  isLoading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
} => {
  const [tokensWithBalances, setTokensWithBalances] = useState<ApexToken[]>([]);
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address | undefined;
  const chain = account.chain;
  const chainId = account.chainId as ChainId;
  const routerAddress = ADDRESSES.ROUTER_V2_ADDRESS[chainId];
  const AVAX_ADDRESS = ADDRESSES.WNATIVE_ADDRESS[chainId];

  // Get native AVAX balance using useBalance
  const {
    data: avaxBalance,
    isLoading: avaxLoading,
    refetch: avaxRefetch,
  } = useWalletBalance({
    address: accountAddress,
    chain,
    client,
  });

  // Filter out native tokens for ERC20 calls
  const erc20Tokens = tokens.filter((token) => token.address.toLowerCase() !== AVAX_ADDRESS.toLowerCase());
  const hasNativeToken = tokens.some((token) => token.address.toLowerCase() === AVAX_ADDRESS.toLowerCase());

  // Combine balance and reserve calls into one batch
  const contracts = erc20Tokens
    .flatMap((token) => {
      const calls = [
        // Balance call
        {
          address: token.address,
          abi: erc20Abi,
          functionName: 'balanceOf',
          args: [accountAddress || '0x0000000000000000000000000000000000000000'],
        },
        // Get reserves call from router
        {
          address: routerAddress,
          abi: bifkn314RouterV2Abi,
          functionName: 'getReserves',
          args: [token.address],
        },
      ];

      // For wrapped tokens, also get the underlying token balance
      if (isWrappedToken(token)) {
        calls.push({
          address: token.underlyingToken.address,
          abi: erc20Abi,
          functionName: 'balanceOf',
          args: [accountAddress || '0x0000000000000000000000000000000000000000'],
        });
      }

      return calls;
    })
    .filter(
      (contract) =>
        contract.functionName !== 'balanceOf' || contract.args[0] !== '0x0000000000000000000000000000000000000000',
    );

  // Make one batch call for everything
  const result = useReadContracts({
    contracts,
    query: {
      enabled: !!accountAddress && !!routerAddress && erc20Tokens.length > 0,
    },
  });

  const refresh = async () => {
    if (result.refetch) {
      await result.refetch();
    }
    if (avaxRefetch) {
      await avaxRefetch();
    }
  };

  useEffect(() => {
    if ((!result.data && erc20Tokens.length > 0) || (hasNativeToken && !avaxBalance) || !accountAddress) {
      // Setup empty balances when no data or no account
      const tokensWithZeroBalances: ApexToken[] = tokens.map((token) => ({
        ...token,
        balance: 0n,
        displayBalance: 0,
        pricePerTokenInAvax: 0n,
        reserves: { nativeReserve: 0n, tokenReserve: 0n },
        liquidityUSD: 0,
        balanceUSD: 0,
      }));
      setTokensWithBalances(tokensWithZeroBalances);
      return;
    }

    // Process all tokens
    let resultIndex = 0;
    const updatedTokens = tokens.map((token) => {
      const isNativeToken = token.address.toLowerCase() === AVAX_ADDRESS.toLowerCase();

      // Handle native token (AVAX) differently
      if (isNativeToken) {
        const balance = BigInt(avaxBalance?.value || 0n);
        const displayBalance = Number(avaxBalance?.displayValue || '0');

        // For native token, price is 1 AVAX = 1 AVAX
        const pricePerTokenInAvax = 10n ** 18n; // 1 AVAX in wei
        const nativeBalanceUSD = displayBalance * Number(priceUSD);

        return {
          ...token,
          balance,
          displayBalance,
          pricePerTokenInAvax,
          pricePerTokenInUSD: Number(priceUSD),
          balanceUSD: nativeBalanceUSD,
          reserves: {
            nativeReserve: 0n, // Not applicable for native token
            tokenReserve: 0n, // Not applicable for native token
          },
          liquidityUSD: 0, // Not applicable for native token
        };
      }

      // if no data, return empty values for the token
      if (!result.data) {
        return {
          ...token,
          balance: 0n,
          displayBalance: 0,
          pricePerTokenInAvax: 0n,
          reserves: { nativeReserve: 0n, tokenReserve: 0n },
          liquidityUSD: 0,
          balanceUSD: 0,
        };
      }

      // For ERC20 tokens - use existing logic
      // Get token balance
      const balance = (result.data[resultIndex]?.result || 0n) as bigint;
      resultIndex++;

      // Get reserves
      const reserves = result.data[resultIndex]?.result as [bigint, bigint] | undefined;
      resultIndex++;

      // Calculate token price in AVAX
      let pricePerTokenInAvax: bigint = 0n;
      let pricePerTokenInAvaxNumber: number = 0;
      let pricePerTokenInUSD: number = 0;
      let liquidityUSD: number = 0;
      let nativeBalanceUSD: number = 0;

      if (reserves && reserves[0] > 0n && reserves[1] > 0n) {
        const [avaxReserve, tokenReserve] = reserves;

        // Calculate quote based on the quote function logic:
        // amountB = (amountA * reserveB) / reserveA
        // For 1 token: priceInAvax = (1 token * avaxReserve) / tokenReserve
        const oneToken = getOneToken(token.decimals);
        pricePerTokenInAvax = (oneToken * avaxReserve) / tokenReserve;

        liquidityUSD = calculateLiquidityUSDToNumber(
          {
            reserves: {
              nativeReserve: avaxReserve,
              tokenReserve: tokenReserve,
            },
          },
          priceUSD,
        );

        const balanceNumber = Number(formatUnits(balance ?? 0n, token.decimals));
        pricePerTokenInAvaxNumber = Number(formatEther(pricePerTokenInAvax ?? 0n));
        pricePerTokenInUSD = pricePerTokenInAvaxNumber * Number(priceUSD);
        nativeBalanceUSD = balanceNumber * pricePerTokenInAvaxNumber * Number(priceUSD);
      }

      // For wrapped tokens, also handle the underlying token balance
      if (isWrappedToken(token)) {
        const underlyingBalance = (result.data[resultIndex]?.result || 0n) as bigint;
        const balanceNumber = Number(formatUnits(underlyingBalance, token.underlyingToken.decimals));
        const underlyingBalanceUSD = balanceNumber * (pricePerTokenInAvaxNumber ?? 0) * Number(priceUSD);
        resultIndex++;

        return {
          ...token,
          balance,
          balanceUSD: nativeBalanceUSD,
          displayBalance: Number(formatUnits(balance, token.decimals)),
          pricePerTokenInAvax,
          pricePerTokenInUSD,
          reserves: {
            nativeReserve: reserves ? reserves[0] : 0n,
            tokenReserve: reserves ? reserves[1] : 0n,
          },
          liquidityUSD,
          underlyingToken: {
            ...token.underlyingToken,
            balance: underlyingBalance,
            balanceUSD: underlyingBalanceUSD,
            displayBalance: Number(formatUnits(underlyingBalance, token.underlyingToken.decimals)),
          },
        };
      }

      return {
        ...token,
        balance,
        balanceUSD: nativeBalanceUSD,
        displayBalance: Number(formatUnits(balance, token.decimals)),
        pricePerTokenInAvax,
        pricePerTokenInUSD,
        reserves: {
          nativeReserve: reserves ? reserves[0] : 0n,
          tokenReserve: reserves ? reserves[1] : 0n,
        },
        liquidityUSD,
      };
    });

    setTokensWithBalances(updatedTokens);
  }, [result.data, result.isLoading, avaxBalance, hasNativeToken, accountAddress, tokens, priceUSD, AVAX_ADDRESS]);

  return {
    tokensWithBalances: tokensWithBalances,
    isLoading: result.isLoading || (hasNativeToken && avaxLoading),
    error: result.error,
    refresh,
  };
};

export default useTokenBalances;
