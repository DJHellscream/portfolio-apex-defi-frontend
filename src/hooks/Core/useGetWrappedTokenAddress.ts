import { useChainId, useReadContract } from 'wagmi';
import { Address } from 'viem';
import { ChainId } from '../../config/chains';
import { bifkn314WrapperAbi } from '../../config/abi';

const useGetWrappedTokenAddress = (wrapperAddress?: Address | undefined): [Address | undefined] => {
  const activeChainId: ChainId = useChainId();

  const wrappedTokenAddress = useReadContract({
    abi: bifkn314WrapperAbi,
    address: wrapperAddress,
    chainId: activeChainId,
    functionName: 'wrappedToken',
    query: {
      enabled: !!wrapperAddress,
    }, // Only query if all values are truthy
  });

  return [wrappedTokenAddress.data];
};

export default useGetWrappedTokenAddress;
