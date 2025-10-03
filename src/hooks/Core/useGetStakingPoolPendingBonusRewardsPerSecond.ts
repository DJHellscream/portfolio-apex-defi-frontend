import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { bifknRewarderAbi } from '../../config/abi';
import { Address, zeroAddress } from 'viem';

const useGetStakingPoolPendingBonusRewardsPerSecond = (rewarderAddress: Address): [bigint] => {
  const activeChainId: ChainId = useChainId();

  const bonusRewardTokenPerSecond = useReadContract({
    abi: bifknRewarderAbi,
    address: rewarderAddress,
    chainId: activeChainId,
    functionName: 'rewardTokenPerSecond',
    query: { enabled: rewarderAddress !== zeroAddress && rewarderAddress !== undefined },
  });

  return [bonusRewardTokenPerSecond.data as bigint];
};

export default useGetStakingPoolPendingBonusRewardsPerSecond;
