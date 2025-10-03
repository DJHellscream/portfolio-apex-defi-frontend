import { useChainId, useReadContracts, UseReadContractsReturnType } from 'wagmi';
import { Address, parseUnits } from 'viem';
import { ChainId } from '../../config/chains';
import { bifknchefv2Abi } from '../../config/abi';
import { useCallback, useEffect, useState } from 'react';
import { PoolInfo } from '@/config/types';

const useGetStakingPoolInfo = (
  chefAddress: Address,
  poolLength: bigint | undefined,
): [PoolInfo[], boolean, Error | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [stakingPoolInfo, setStakingPoolInfo] = useState<PoolInfo[]>([]);
  const poolLengthInt = poolLength ? Number(poolLength.toString()) : 0;

  const contracts = Array.from({ length: poolLengthInt }, (_, i) => {
    const poolId = parseUnits(i.toString(), 0);

    return {
      abi: bifknchefv2Abi,
      address: chefAddress,
      chainId: activeChainId,
      functionName: 'poolInfo',
      args: [poolId],
      poolId: poolId,
    };
  });

  // Call useReadContracts with the prepared contracts array
  const {
    data,
    isLoading,
    error: readError,
    refetch,
  }: UseReadContractsReturnType<PoolInfo[]> = useReadContracts({
    contracts,
    query: { enabled: poolLength !== undefined },
  });

  const refetchPoolInfo = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (data) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const poolInfo: PoolInfo[] = data.map((pool, index) => {
        if (pool && pool.status === 'success' && Array.isArray(pool.result)) {
          return {
            poolId: contracts[index].poolId, // This needs to be the ID of the pool itself and match from the contract call
            stakeToken: pool.result[0],
            allocationPoints: pool.result[1],
            lastRewardTimestamp: pool.result[2],
            rewardTokenPerShare: pool.result[3],
            totalStaked: pool.result[4],
            bonusMultiplier: pool.result[5],
            rewarder: pool.result[6],
          };
        } else {
          return null;
        }
      });

      const filteredPoolInfo = poolInfo.filter((pool) => pool !== null);
      const poolIdsToRemove: number[] = [44, 45, 46, 47, 48, 49, 52, 53];
      const filterSpecificIds = filteredPoolInfo.filter(
        (pool) => !poolIdsToRemove.includes(Number((pool?.poolId ?? '-1').toString())),
      );
      setStakingPoolInfo(filterSpecificIds);
    }

    if (readError) {
      console.error('Error fetching staking pool info:', readError);
      setStakingPoolInfo([]);
    }
  }, [data, isLoading, readError]);

  return [stakingPoolInfo, isLoading, readError, refetchPoolInfo];
};

export default useGetStakingPoolInfo;
