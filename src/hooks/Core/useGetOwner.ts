import { useChainId, useReadContract } from 'wagmi';
import { Address } from 'viem';
import { ChainId } from '../../config/chains';
import { bifkn314Abi } from '@/config/abi';

const useGetOwner = (tokenAddress?: Address | undefined): [Address | undefined] => {
  const activeChainId: ChainId = useChainId();

  const owner = useReadContract({
    abi: bifkn314Abi,
    address: tokenAddress,
    chainId: activeChainId,
    functionName: 'owner',
    query: {
      enabled: !!tokenAddress,
    }, // Only query if all values are truthy
  });

  return [owner.data];
};

export default useGetOwner;
