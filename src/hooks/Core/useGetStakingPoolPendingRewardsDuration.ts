import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { bifknRewarderAbi } from '../../config/abi';
import { Address, zeroAddress } from 'viem';

const useGetStakingPoolPendingRewardsDuration = (rewarderAddress: Address): [bigint] => {
  const activeChainId: ChainId = useChainId();

  const rewardDuration = useReadContract({
    abi: bifknRewarderAbi,
    address: rewarderAddress,
    chainId: activeChainId,
    functionName: 'rewardsDuration',
    query: { enabled: rewarderAddress !== zeroAddress && rewarderAddress !== undefined },
  });

  return [rewardDuration.data as bigint];
};

export default useGetStakingPoolPendingRewardsDuration;
