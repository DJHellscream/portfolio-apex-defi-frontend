import { useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { bifknchefv2Abi } from '../../config/abi';
import { Address, ReadContractErrorType, zeroAddress } from 'viem';
import { useCallback, useEffect, useState } from 'react';
import { PoolInfo } from '@/config/types';
import { DEAD_ADDRESS } from '@/config/constants/constants';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

const useGetStakingPoolInfoByToken = (
  chefAddress: Address,
  tokenAddress?: Address,
): [PoolInfo, boolean, ReadContractErrorType | null, () => void] => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = account.chainId;
  const [poolInfo, setPoolInfo] = useState<PoolInfo>(null);

  const isEnabled =
    tokenAddress !== undefined &&
    tokenAddress !== zeroAddress &&
    tokenAddress !== DEAD_ADDRESS &&
    chefAddress !== undefined &&
    chefAddress !== zeroAddress;
  chefAddress !== DEAD_ADDRESS;

  const { data, isLoading, error, refetch } = useReadContract({
    abi: bifknchefv2Abi,
    address: chefAddress,
    chainId: activeChainId,
    functionName: 'getPoolInfoByToken',
    args: [tokenAddress as Address],
    query: { enabled: isEnabled },
  });

  const refreshPoolInfo = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (data) {
      setPoolInfo({
        poolId: data[0] as bigint,
        allocationPoints: data[1] as bigint,
        lastRewardTimestamp: data[2] as bigint,
        rewardTokenPerShare: data[3] as bigint,
        totalStaked: data[4] as bigint,
        bonusMultiplier: data[5] as bigint,
        rewarder: data[6] as Address,
      });
    }
  }, [data, isLoading, error, tokenAddress, accountAddress]);

  useEffect(() => {
    if (!isEnabled) {
      setPoolInfo(null);
    }
  }, [chefAddress, tokenAddress]);

  return [poolInfo, isLoading, error, refreshPoolInfo];
};

export default useGetStakingPoolInfoByToken;
