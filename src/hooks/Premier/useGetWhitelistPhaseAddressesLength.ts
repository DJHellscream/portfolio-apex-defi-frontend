import { useChainId, useReadContract } from 'wagmi';
import { PREMIER_ABI } from '@/config/abi/index';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useCallback, useEffect, useState } from 'react';

const useGetWhitelistPhaseAddressesLength = (
  premierAddress: Address,
): [number, boolean, ReadContractErrorType | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [addressesLength, setAddressesLength] = useState<number>(0);

  const {
    data: whitelistedAddressesLength,
    isLoading: isGetWhitelistedAddressesLengthLoading,
    error: getWhitelistedAddressesLengthError,
    refetch,
  } = useReadContract({
    abi: PREMIER_ABI,
    address: premierAddress,
    chainId: activeChainId,
    functionName: 'getWhitelistedAddressesLength',
  });

  const refetchWhitelistPhaseAddressesLength = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (whitelistedAddressesLength) {
      setAddressesLength(Number(whitelistedAddressesLength));
    } else if (getWhitelistedAddressesLengthError) {
      console.error('Error fetching whitelisted addresses length:', getWhitelistedAddressesLengthError.message);
    } else {
      setAddressesLength(0);
    }
  }, [
    whitelistedAddressesLength,
    isGetWhitelistedAddressesLengthLoading,
    getWhitelistedAddressesLengthError,
    activeChainId,
  ]);

  return [
    addressesLength,
    isGetWhitelistedAddressesLengthLoading,
    getWhitelistedAddressesLengthError,
    refetchWhitelistPhaseAddressesLength,
  ];
};

export default useGetWhitelistPhaseAddressesLength;
