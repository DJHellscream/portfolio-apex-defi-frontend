import { useReadContract } from 'wagmi';
import { Address } from 'viem';
import { PREMIER_ABI } from '@/config/abi';
import { useCallback } from 'react';
import { ChainId } from '@/config/chains';
import { ZERO_ADDRESS } from 'thirdweb';

const useGetReleasableAmount = (
  walletAddress: Address,
  premierAddress: Address,
  chainId: ChainId,
): {
  releasableAmount: bigint;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
} => {
  const readReleasableAmount = useReadContract({
    abi: PREMIER_ABI,
    account: walletAddress,
    address: premierAddress,
    chainId: chainId,
    functionName: 'releasableAmount',
    args: [walletAddress],
    query: {
      enabled: premierAddress !== ZERO_ADDRESS && walletAddress !== ZERO_ADDRESS,
      refetchInterval: 10000,
      placeholderData: 0n,
      refetchOnWindowFocus: true,
    },
  });

  const refetchReleasableAmount = useCallback(() => {
    readReleasableAmount.refetch();
  }, [readReleasableAmount.refetch]);

  return {
    releasableAmount: readReleasableAmount.data ?? 0n,
    isLoading: readReleasableAmount.isLoading,
    error: readReleasableAmount.error,
    refetch: refetchReleasableAmount,
  };
};

export default useGetReleasableAmount;
