import { useChainId, useReadContract } from 'wagmi';
import { PREMIER_FACTORY_ABI } from '@/config/abi/index';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useCallback, useEffect, useState } from 'react';

const useGetAllPremier = (
  premierFactoryAddress: Address,
): [Address[], boolean, ReadContractErrorType | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [addresses, setAddresses] = useState<Address[]>([]);

  const {
    data: allPremier,
    isLoading: isGetAllPremierLoading,
    error: getAllPremierError,
    refetch,
  } = useReadContract({
    abi: PREMIER_FACTORY_ABI,
    address: premierFactoryAddress,
    chainId: activeChainId,
    functionName: 'getAllPremier',
  });

  const refetchAllPremier = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (allPremier) {
      setAddresses(allPremier as Address[]);
    } else if (getAllPremierError) {
      console.error('Error fetching premier addresses:', getAllPremierError.message);
    } else {
      setAddresses([]);
    }
  }, [allPremier, isGetAllPremierLoading, getAllPremierError, activeChainId]);

  return [addresses, isGetAllPremierLoading, getAllPremierError, refetchAllPremier];
};

export default useGetAllPremier;
