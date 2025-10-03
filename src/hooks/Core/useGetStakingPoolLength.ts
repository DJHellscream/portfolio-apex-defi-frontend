import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { bifknchefv2Abi } from '../../config/abi';
import { Address } from 'viem';

const useGetStakingPoolLength = (chefAddress: Address): [bigint] => {
  const activeChainId: ChainId = useChainId();

  const poolLength = useReadContract({
    abi: bifknchefv2Abi,
    address: chefAddress,
    chainId: activeChainId,
    functionName: 'poolLength',
  });

  return [poolLength.data as bigint];
};

export default useGetStakingPoolLength;
