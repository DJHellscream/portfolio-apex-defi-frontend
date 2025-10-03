import { useChainId, useReadContract } from 'wagmi';
import { Address, ReadContractErrorType, zeroAddress } from 'viem';
import { ChainId } from '@/config/chains';
import { bifkn314WrapperFactoryAbi } from '@/config/abi';
import ADDRESSES from '@/config/constants/contracts';
import { useEffect, useState } from 'react';

const useGetCuratedToken = (walletAddress: Address): [Address | null, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();
  const [curatedToken, setCuratedToken] = useState<Address | null>(null);

  const curatedList = useReadContract({
    abi: bifkn314WrapperFactoryAbi,
    address: ADDRESSES.WRAPPER_FACTORY_ADDRESS[activeChainId],
    functionName: 'curatedTokenList',
    args: [walletAddress],
    query: { enabled: walletAddress !== zeroAddress && walletAddress !== undefined },
  });

  useEffect(() => {
    if (curatedList.data) {
      setCuratedToken(curatedList.data === zeroAddress ? null : curatedList.data);
    }
  }, [curatedList.data]);

  return [curatedToken, curatedList.isLoading, curatedList.error];
};

export default useGetCuratedToken;
