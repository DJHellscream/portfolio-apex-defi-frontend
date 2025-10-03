import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { bifknRewarderAbi } from '../../config/abi';
import { Address, zeroAddress } from 'viem';

const useGetStakingPoolPendingBonusRewardsBalance = (rewarderAddress: Address): [bigint] => {
  const activeChainId: ChainId = useChainId();

  const bonusRewardBalance = useReadContract({
    abi: bifknRewarderAbi,
    address: rewarderAddress,
    chainId: activeChainId,
    functionName: 'balance',
    query: { enabled: rewarderAddress !== zeroAddress && rewarderAddress !== undefined },
  });

  return [bonusRewardBalance.data as bigint];
};

export default useGetStakingPoolPendingBonusRewardsBalance;
