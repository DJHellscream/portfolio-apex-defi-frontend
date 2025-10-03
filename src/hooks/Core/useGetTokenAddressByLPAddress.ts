import { useChainId, useReadContract } from 'wagmi';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { bifkn314LPAbi } from '@/config/abi';
import { useEffect } from 'react';

const useGetTokenAddressByLPAddress = (
  lpAddress?: Address | undefined,
): [Address, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();
  const tokenAddress = useReadContract({
    abi: bifkn314LPAbi,
    chainId: activeChainId,
    address: lpAddress,
    functionName: 'ammAddress',
    query: {
      // Only query if the token address is provided and it's not the WNATIVE address
      enabled: lpAddress !== undefined,
      retry(failureCount, error) {
        if (failureCount > 0) {
          return false;
        }
        return true;
      },
    },
  });

  useEffect(() => {
    if (tokenAddress) {
      if (tokenAddress.error) {
        return;
      }
    }
  }, [tokenAddress.data, tokenAddress.isLoading, tokenAddress.error]);

  return [tokenAddress.data as Address, tokenAddress.isLoading, tokenAddress.error];
};

export default useGetTokenAddressByLPAddress;
