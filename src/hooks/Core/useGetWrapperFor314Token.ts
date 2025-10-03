import { useChainId, useReadContract } from 'wagmi';
import { Address } from 'viem';
import { ChainId } from '../../config/chains';
import { bifkn314WrapperFactoryAbi } from '../../config/abi';
import ADDRESSES from '@/config/constants/contracts';

const useGetWrapperFor314Token = (tokenAddress?: Address | undefined): [Address | undefined] => {
  const activeChainId: ChainId = useChainId();

  const wrapperAddress = useReadContract({
    abi: bifkn314WrapperFactoryAbi,
    address: ADDRESSES.WRAPPER_FACTORY_ADDRESS[activeChainId],
    chainId: activeChainId,
    functionName: 'bifkn314ToWrapper',
    args: [tokenAddress as Address],
    query: {
      enabled: !!tokenAddress,
    }, // Only query if all values are truthy
  });

  return [wrapperAddress.data];
};

export default useGetWrapperFor314Token;
