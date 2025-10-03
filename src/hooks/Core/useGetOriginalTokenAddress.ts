import { useChainId, useReadContract } from 'wagmi';
import { Address } from 'viem';
import { ChainId } from '../../config/chains';
import { bifkn314WrapperAbi } from '../../config/abi';

const useGetOriginalTokenAddress = (wrapperAddress?: Address | undefined): [Address | undefined] => {
  const activeChainId: ChainId = useChainId();

  const wrapTokenAddress = useReadContract({
    abi: bifkn314WrapperAbi,
    address: wrapperAddress,
    chainId: activeChainId,
    functionName: 'originalToken',
    query: {
      enabled: !!wrapperAddress,
    }, // Only query if all values are truthy
  });

  return [wrapTokenAddress.data];
};

export default useGetOriginalTokenAddress;
