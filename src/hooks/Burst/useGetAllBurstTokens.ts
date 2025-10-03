import { useChainId, useReadContract } from 'wagmi';
import { burstFactoryAbi } from '@/config/abi/index';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useEffect, useState } from 'react';
import { BLACKLIST } from '@/config/constants/constants';

const useGetAllBurstTokens = (burstFactoryAddress: Address): [Address[], boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();
  const [addresses, setAddresses] = useState<Address[]>([]);

  const {
    data: allBurstTokens,
    isLoading: isGetAllTokensLoading,
    error: getAllTokensError,
  } = useReadContract({
    abi: burstFactoryAbi,
    address: burstFactoryAddress,
    chainId: activeChainId,
    functionName: 'getAllTokens',
  });

  useEffect(() => {
    if (allBurstTokens) {
      // Loop through allTokens and see if they are blacklisted
      // If they are not blacklisted, add them to the addresses array
      const allTokensFiltered = allBurstTokens.filter(
        (token: Address) => !BLACKLIST.ADDRESSES[activeChainId].includes(token),
      );

      setAddresses(allTokensFiltered);
    } else if (getAllTokensError) {
      console.error('Error fetching token addresses:', getAllTokensError.message);
    }
  }, [allBurstTokens, isGetAllTokensLoading, getAllTokensError, activeChainId]);

  return [addresses, isGetAllTokensLoading, getAllTokensError];
};

export default useGetAllBurstTokens;
