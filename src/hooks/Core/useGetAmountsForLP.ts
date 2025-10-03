import { useEffect, useState } from 'react';
import { useChainId, useReadContract } from 'wagmi';
import { bifkn314Abi } from '@/config/abi';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import useGetReserves from './useGetReserves';

type AmountsForLP = {
  nativeAmount: bigint;
  tokenAmount: bigint;
} | null;

/**
 * Custom hook to get the amounts out for a given amount of LP tokens.
 *
 * @param {Object} options - The options object.
 * @param {Address} options.tokenAddress - The token address.
 * @returns {[AmountsForLP, boolean, ReadContractErrorType | null]} - An array containing the amount out, loading state, and error object.
 */
const useGetAmountsForLP = (
  tokenAddress: Address,
  amountIn: bigint,
  autoRefresh: boolean = false,
): [AmountsForLP | undefined, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();
  const [amountsOut, setAmountsOut] = useState<AmountsForLP | undefined>(undefined);

  const reserves = useGetReserves(tokenAddress);

  const hasReserves =
    (reserves && reserves[0] && reserves[0]?.nativeReserve > 0n && reserves[0]?.tokenReserve > 0n) ?? false;

  // Use the useReadContract hook to get the reserves data
  const {
    data: amountsOutData,
    error: amountsOutError,
    isLoading: isAmountsOutLoading,
  } = useReadContract({
    abi: bifkn314Abi,
    address: tokenAddress,
    chainId: activeChainId,
    functionName: 'getAmountsForLP',
    args: [amountIn],
    query: {
      // Only query if the amount in is greater than 0 and there are reserves
      enabled: !!reserves && hasReserves && amountIn > 0n,
      refetchInterval: autoRefresh ? 30000 : false,
    },
  });

  useEffect(() => {
    if (amountIn === 0n) {
      setAmountsOut(null);
      return;
    }
    if (amountsOutData) {
      setAmountsOut({
        nativeAmount: amountsOutData[0],
        tokenAmount: amountsOutData[1],
      });
    } else if (amountsOutError) {
      console.error(
        'Error fetching amounts out for LP:',
        amountsOutError.metaMessages,
        ' address:',
        tokenAddress,
        ' reserves:',
        reserves,
      );
    }
  }, [amountsOutData, isAmountsOutLoading, amountsOutError, amountIn]);

  return [amountsOut, isAmountsOutLoading, amountsOutError];
};

export default useGetAmountsForLP;
