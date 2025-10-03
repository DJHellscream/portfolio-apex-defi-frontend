import { useChainId, useReadContract } from 'wagmi';
import { PREMIER_ABI } from '@/config/abi/index';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useCallback, useEffect, useState } from 'react';

const useGetStakingPhaseAddresses = (
  premierAddress: Address,
): [Address[], boolean, ReadContractErrorType | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [addresses, setAddresses] = useState<Address[]>([]);

  const {
    data: stakingAddresses,
    isLoading: isGetStakingAddressesLoading,
    error: getStakingAddressesError,
    refetch,
  } = useReadContract({
    abi: PREMIER_ABI,
    address: premierAddress,
    chainId: activeChainId,
    functionName: 'getStakingAddresses',
  });

  const refetchStakingPhaseAddresses = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (stakingAddresses) {
      setAddresses(stakingAddresses as Address[]);
    } else if (getStakingAddressesError) {
      console.error('Error fetching staking addresses:', getStakingAddressesError.message);
    } else {
      setAddresses([]);
    }
  }, [stakingAddresses, isGetStakingAddressesLoading, getStakingAddressesError, activeChainId]);

  return [addresses, isGetStakingAddressesLoading, getStakingAddressesError, refetchStakingPhaseAddresses];
};

export default useGetStakingPhaseAddresses;
