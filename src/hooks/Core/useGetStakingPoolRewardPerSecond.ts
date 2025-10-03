import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { bifknchefv2Abi } from '../../config/abi';
import { Address } from 'viem';

const useGetStakingPoolRewardPerSecond = (chefAddress: Address): [bigint | undefined] => {
  const activeChainId: ChainId = useChainId();

  const chefv2RewardPerSecond = useReadContract({
    abi: bifknchefv2Abi,
    address: chefAddress,
    chainId: activeChainId,
    functionName: 'apexPerSecond',
  });

  return [chefv2RewardPerSecond.data];
};

export default useGetStakingPoolRewardPerSecond;
