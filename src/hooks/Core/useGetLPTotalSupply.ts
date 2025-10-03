import { useChainId, useReadContract } from 'wagmi';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { bifkn314LPAbi } from '@/config/abi';

const useGetLPTotalSupply = (lpAddress?: Address): [bigint, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();

  const totalSupply = useReadContract({
    abi: bifkn314LPAbi,
    chainId: activeChainId,
    address: lpAddress,
    functionName: 'totalSupply',
    query: { enabled: lpAddress !== undefined, refetchInterval: 30000 },
  });

  return [totalSupply.data ?? 0n, totalSupply.isLoading, totalSupply.error];
};

export default useGetLPTotalSupply;
