import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';
import { PoolInfo } from '@/config/types';
import { calculatePriceUSD } from '@/functions/calculateTokenMetrics';
import useGetPriceInUSD from '@/hooks/Core/useGetPriceInUSD';
import useGetReserves from '@/hooks/Core/useGetReserves';
import useGetStakingPoolInfo from '@/hooks/Core/useGetStakingPoolInfo';
import useGetStakingPoolLength from '@/hooks/Core/useGetStakingPoolLength';
import useGetStakingPoolRewardPerSecond from '@/hooks/Core/useGetStakingPoolRewardPerSecond';
import useGetStakingPoolTotalAllocationPoints from '@/hooks/Core/useGetStakingPoolTotalAllocationPoints';
import React, { createContext, useContext, ReactNode, useEffect, useState, useMemo } from 'react';
import { Address } from 'viem';
import { useChainId } from 'wagmi';

interface StakingPoolInfoContextType {
  totalApexPerSecond: bigint;
  apexPriceUSD: string;
  nativePriceUSD: string;
  stakingPoolInfo: PoolInfo[];
  isLoading: boolean;
  error: Error | null;
  refreshPoolInfo: () => void;
}

const StakingPoolInfoContext = createContext<StakingPoolInfoContextType | undefined>(undefined);

export const useStakingPoolInfo = (): StakingPoolInfoContextType => {
  const context = useContext(StakingPoolInfoContext);
  if (context === undefined) {
    throw new Error('useStakingPoolInfo must be used within a StakingPoolInfoProvider');
  }
  return context;
};

interface StakingPoolInfoProviderProps {
  chefAddress: Address;
  children: ReactNode;
}

export const StakingPoolInfoProvider: React.FC<StakingPoolInfoProviderProps> = ({ chefAddress, children }) => {
  const activeChainId: ChainId = useChainId();
  const [stakingPoolInfo, setStakingPoolInfo] = useState<PoolInfo[]>([]);
  const [priceUSD] = useGetPriceInUSD(false);
  const [poolLength] = useGetStakingPoolLength(chefAddress);
  const [totalAllocationPoints] = useGetStakingPoolTotalAllocationPoints(chefAddress);
  const [initialPoolInfo, isInitialPoolInfoLoading, initialPoolInfoError, refreshPoolInfo] = useGetStakingPoolInfo(
    chefAddress,
    poolLength,
  );
  const [totalApexPerSecond] = useGetStakingPoolRewardPerSecond(chefAddress);
  const [reserves] = useGetReserves(ADDRESSES.APEX_ADDRESS[activeChainId]);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const apexPriceUSD = useMemo(
    () => calculatePriceUSD(reserves ? { reserves: reserves } : null, priceUSD),
    [reserves, priceUSD],
  );

  // Calculate staking pool info with apex per second
  const updatedPoolInfo = useMemo(() => {
    if (initialPoolInfo.length === 0 || !totalApexPerSecond || !totalAllocationPoints) return initialPoolInfo;

    return initialPoolInfo.map((pool) => {
      if (pool) {
        const totalAllocation = totalAllocationPoints;
        const poolAllocation = pool.allocationPoints ?? 0n;
        const poolApexPerSecond =
          (totalApexPerSecond * poolAllocation * (pool.bonusMultiplier ?? 1n)) / BigInt(totalAllocation);
        return {
          ...pool,
          apexPerSecond: poolApexPerSecond,
        };
      }
      return pool;
    });
  }, [initialPoolInfo, totalApexPerSecond, totalAllocationPoints]);

  // Update state when calculated data changes
  useEffect(() => {
    if (updatedPoolInfo.length > 0) {
      setStakingPoolInfo(updatedPoolInfo);
      setIsInitialLoad(false);
    }
  }, [updatedPoolInfo]);

  const isLoading = isInitialLoad && (isInitialPoolInfoLoading || reserves === undefined);

  return (
    <StakingPoolInfoContext.Provider
      value={{
        totalApexPerSecond: totalApexPerSecond || BigInt(0),
        apexPriceUSD: apexPriceUSD,
        nativePriceUSD: priceUSD,
        stakingPoolInfo: stakingPoolInfo,
        isLoading: isLoading,
        error: initialPoolInfoError,
        refreshPoolInfo: refreshPoolInfo,
      }}
    >
      {children}
    </StakingPoolInfoContext.Provider>
  );
};
