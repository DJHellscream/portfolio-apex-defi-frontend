import { useEffect, useState } from 'react';
import { useChainId, useReadContract } from 'wagmi';
import { bifkn314Abi } from '@/config/abi';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';

/**
 * Custom hook to get the amount out for a given token address.
 *
 * @param {Object} options - The options object.
 * @param {Address} options.tokenAddress - The token address.
 * @param {bigint} options.amountIn - The input amount.
 * @param {bigint} options.reserveIn - The input reserve.
 * @param {bigint} options.reserveOut - The output reserve.
 * @returns {[bigint, boolean, ReadContractErrorType | null]} - An array containing the amount out, loading state, and error object.
 */
const useGetAmountOut = (
  tokenAddress: Address,
  amountIn: bigint,
  reserveIn: bigint,
  reserveOut: bigint,
): [bigint | undefined, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();
  const [amountOut, setAmountOut] = useState<bigint | undefined>(undefined);

  // Use the useReadContract hook to get the reserves data
  const {
    data: amountOutData,
    error: amountOutError,
    isLoading: isAmountOutLoading,
  } = useReadContract({
    abi: bifkn314Abi,
    address: tokenAddress,
    chainId: activeChainId,
    functionName: 'getAmountOut',
    args: [amountIn, reserveIn, reserveOut],
    query: { enabled: !!tokenAddress && !!amountIn && !!reserveIn && !!reserveOut }, // Only query if all values are truthy
  });

  useEffect(() => {
    if (amountOutData) {
      setAmountOut(amountOutData[0]);
    } else if (amountOutError) {
      console.error('Error calculating amount out:', amountOutError);
    }
  }, [amountOutData, isAmountOutLoading, amountOutError]);

  return [amountOut, isAmountOutLoading, amountOutError];
};

export default useGetAmountOut;
