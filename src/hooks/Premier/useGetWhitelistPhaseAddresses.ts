import { useChainId, useReadContract } from 'wagmi';
import { PREMIER_ABI } from '@/config/abi/index';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useCallback, useEffect, useState } from 'react';

const useGetWhitelistPhaseAddresses = (
  premierAddress: Address,
): [Address[], boolean, ReadContractErrorType | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [addresses, setAddresses] = useState<Address[]>([]);

  const {
    data: whitelistedAddresses,
    isLoading: isGetWhitelistedAddressesLoading,
    error: getWhitelistedAddressesError,
    refetch,
  } = useReadContract({
    abi: PREMIER_ABI,
    address: premierAddress,
    chainId: activeChainId,
    functionName: 'getWhitelistedAddresses',
  });

  const refetchWhitelistPhaseAddresses = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (whitelistedAddresses) {
      setAddresses(whitelistedAddresses as Address[]);
    } else if (getWhitelistedAddressesError) {
      console.error('Error fetching whitelisted addresses:', getWhitelistedAddressesError.message);
    } else {
      setAddresses([]);
    }
  }, [whitelistedAddresses, isGetWhitelistedAddressesLoading, getWhitelistedAddressesError, activeChainId]);

  return [addresses, isGetWhitelistedAddressesLoading, getWhitelistedAddressesError, refetchWhitelistPhaseAddresses];
};

export default useGetWhitelistPhaseAddresses;
