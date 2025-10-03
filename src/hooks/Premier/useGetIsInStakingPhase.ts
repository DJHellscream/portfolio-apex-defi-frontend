import { useChainId, useReadContract } from 'wagmi';
import { PREMIER_ABI } from '@/config/abi/index';
import { Address, ReadContractErrorType, zeroAddress } from 'viem';
import { ChainId } from '@/config/chains';
import { useCallback, useEffect, useState } from 'react';

const useGetIsInStakingPhase = (
  walletAddress: Address,
  premierAddress: Address,
): [boolean, boolean, ReadContractErrorType | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [isInStakingPhase, setIsInStakingPhase] = useState<boolean>(false);

  const {
    data: isInStakingPhaseData,
    isLoading: isGetIsInStakingPhaseLoading,
    error: isGetIsInStakingPhaseError,
    refetch,
  } = useReadContract({
    abi: PREMIER_ABI,
    address: premierAddress,
    chainId: activeChainId,
    functionName: 'stakingAddresses',
    args: [walletAddress],
    query: {
      enabled:
        premierAddress !== undefined &&
        premierAddress !== zeroAddress &&
        walletAddress !== undefined &&
        walletAddress !== zeroAddress,
    },
  });

  const refetchIsInStakingPhase = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (isInStakingPhaseData) {
      setIsInStakingPhase(isInStakingPhaseData as boolean);
    } else if (isGetIsInStakingPhaseError) {
      console.error('Error fetching premier addresses:', isGetIsInStakingPhaseError.message);
    } else {
      setIsInStakingPhase(false);
    }
  }, [isInStakingPhaseData, isGetIsInStakingPhaseError, activeChainId]);

  return [isInStakingPhase, isGetIsInStakingPhaseLoading, isGetIsInStakingPhaseError, refetchIsInStakingPhase];
};

export default useGetIsInStakingPhase;
