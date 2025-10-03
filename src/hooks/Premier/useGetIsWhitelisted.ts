import { useChainId, useReadContract } from 'wagmi';
import { PREMIER_ABI } from '@/config/abi/index';
import { Address, ReadContractErrorType, zeroAddress } from 'viem';
import { ChainId } from '@/config/chains';
import { useCallback, useEffect, useState } from 'react';

const useGetIsWhitelisted = (
  walletAddress: Address,
  premierAddress: Address,
): [boolean, boolean, ReadContractErrorType | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [isWhitelisted, setIsWhitelisted] = useState<boolean>(false);

  const {
    data: isWhitelistedData,
    isLoading: isGetIsWhitelistedLoading,
    error: isGetIsWhitelistedError,
    refetch,
  } = useReadContract({
    abi: PREMIER_ABI,
    address: premierAddress,
    chainId: activeChainId,
    functionName: 'whitelistedAddresses',
    args: [walletAddress],
    query: {
      enabled:
        premierAddress !== undefined &&
        premierAddress !== zeroAddress &&
        walletAddress !== undefined &&
        walletAddress !== zeroAddress,
    },
  });

  const refetchIsWhitelisted = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (isWhitelistedData) {
      setIsWhitelisted(isWhitelistedData as boolean);
    } else if (isGetIsWhitelistedError) {
      console.error('Error fetching premier addresses:', isGetIsWhitelistedError.message);
    } else {
      setIsWhitelisted(false);
    }
  }, [isWhitelistedData, isGetIsWhitelistedError, activeChainId]);

  return [isWhitelisted, isGetIsWhitelistedLoading, isGetIsWhitelistedError, refetchIsWhitelisted];
};

export default useGetIsWhitelisted;
