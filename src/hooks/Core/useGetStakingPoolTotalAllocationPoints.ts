import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { bifknchefv2Abi } from '../../config/abi';
import { Address } from 'viem';

const useGetStakingPoolTotalAllocationPoints = (chefAddress: Address): [bigint] => {
  const activeChainId: ChainId = useChainId();

  const totalAllocation = useReadContract({
    abi: bifknchefv2Abi,
    address: chefAddress,
    chainId: activeChainId,
    functionName: 'totalAllocation',
  });

  return [totalAllocation.data as bigint];
};

export default useGetStakingPoolTotalAllocationPoints;
