import { useCallback, useEffect, useState } from 'react';
import { useChainId, useReadContract } from 'wagmi';
import { bifkn314Abi } from '@/config/abi';
import { Address, ReadContractErrorType, zeroAddress } from 'viem';
import { ChainId } from '@/config/chains';
import { Reserves } from '@/config/types';
import { DEAD_ADDRESS } from '@/config/constants/constants';

/**
 * Custom hook to get reserves data for a given token address.
 *
 * @param {Object} options - The options object.
 * @param {Address} options.tokenAddress - The token address.
 * @returns {[Reserves, boolean, ReadContractErrorType | null]} - An array containing the reserves data, loading state, and error object.
 */
const useGetReserves = (tokenAddress?: Address): [Reserves, boolean, ReadContractErrorType | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [reserves, setReserves] = useState<Reserves>(null);

  // Use the useReadContract hook to get the reserves data
  const {
    data: reservesData,
    error: reservesError,
    isLoading: isReservesLoading,
    refetch: refetchReserves,
  } = useReadContract({
    abi: bifkn314Abi,
    address: tokenAddress,
    chainId: activeChainId,
    functionName: 'getReserves',
    query: { enabled: tokenAddress !== undefined && tokenAddress !== zeroAddress && tokenAddress !== DEAD_ADDRESS }, // Only query if the token address is provided
  });

  const refreshReserves = useCallback(() => {
    refetchReserves();
  }, [refetchReserves]);

  // Handle the reserves data from the useReadContract hook
  useEffect(() => {
    if (reservesData) {
      // Assuming the reservesData structure matches what you expect
      setReserves({
        nativeReserve: reservesData[0],
        tokenReserve: reservesData[1],
      });
    } else if (reservesError) {
      console.error('Error fetching reserves:', reservesError, tokenAddress);
    }
  }, [reservesData, isReservesLoading, reservesError]);

  return [reserves, isReservesLoading, reservesError, refreshReserves];
};

export default useGetReserves;
