import { useChainId, useReadContract } from 'wagmi';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { bifkn314Abi } from '@/config/abi';
import ADDRESSES from '@/config/constants/contracts';

const useGetMetadataURI = (
  tokenAddress?: Address | undefined,
): [string | undefined, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();

  const metadataURI = useReadContract({
    abi: bifkn314Abi,
    chainId: activeChainId,
    address: tokenAddress,
    functionName: 'metadataURI',
    query: {
      // Only query if the token address is provided and it's not the WNATIVE address
      enabled: tokenAddress !== undefined && tokenAddress !== ADDRESSES.WNATIVE_ADDRESS[activeChainId],
    },
  });
  return [metadataURI.data, metadataURI.isLoading, metadataURI.error];
};

export default useGetMetadataURI;
