import { useReadContract } from 'wagmi';
import { bifkn314RouterV2Abi } from '@/config/abi/index';
import ADDRESSES from '@/config/constants/contracts';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useEffect, useState } from 'react';
import { BLACKLIST } from '@/config/constants/constants';

const useRouterGetAllTokens = (chainId: ChainId): [Address[], boolean, ReadContractErrorType | null] => {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const ROUTER_V2_ADDRESS = ADDRESSES.ROUTER_V2_ADDRESS[chainId];

  const {
    data: allTokens,
    isLoading: isGetAllTokensLoading,
    error: getAllTokensError,
  } = useReadContract({
    abi: bifkn314RouterV2Abi,
    address: ROUTER_V2_ADDRESS,
    chainId: chainId,
    functionName: 'getAllTokens',
  });

  useEffect(() => {
    if (allTokens) {
      // Loop through allTokens and see if they are blacklisted
      // If they are not blacklisted, add them to the addresses array
      const allTokensFiltered = allTokens.filter((token: Address) => !BLACKLIST.ADDRESSES[chainId].includes(token));

      setAddresses(allTokensFiltered);
    } else if (getAllTokensError) {
      console.error('Error fetching token addresses:', getAllTokensError.message);
    }
  }, [allTokens, isGetAllTokensLoading, getAllTokensError, chainId]);

  return [addresses, isGetAllTokensLoading, getAllTokensError];
};

export default useRouterGetAllTokens;
