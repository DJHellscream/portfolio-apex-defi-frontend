import { bifkn314Abi, bifkn314LPAbi } from '@/config/abi';
import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';
import { PoolAnalytics, Reserves } from '@/config/types';
import { calculatePriceUSD, calculatePriceUSDToNumber } from '@/functions/calculateTokenMetrics';
import useGetPriceInUSD from '@/hooks/Core/useGetPriceInUSD';
import useGetReserves from '@/hooks/Core/useGetReserves';
import useGetStakingPoolInfo from '@/hooks/Core/useGetStakingPoolInfo';
import useGetStakingPoolLength from '@/hooks/Core/useGetStakingPoolLength';
import React, { createContext, useContext, ReactNode } from 'react';
import { Address, formatEther, zeroAddress } from 'viem';
import { useChainId, useReadContracts, UseReadContractsReturnType } from 'wagmi';

interface StakingPoolAnalyticsContextType {
  apexPriceUSD: string;
  nativePriceUSD: string;
  stakingPoolAnalytics: PoolAnalytics[];
  totalValueLockedUSD: number;
  isLoading: boolean;
  error: Error | null;
}

const StakingPoolAnalyticsContext = createContext<StakingPoolAnalyticsContextType | undefined>(undefined);

export const useStakingPoolAnalytics = (): StakingPoolAnalyticsContextType => {
  const context = useContext(StakingPoolAnalyticsContext);
  if (context === undefined) {
    throw new Error('useStakingPoolAnalytics must be used within a StakingPoolAnalyticsProvider');
  }
  return context;
};

interface StakingPoolAnalyticsProviderProps {
  chefAddress: Address;
  children: ReactNode;
}

export const StakingPoolAnalyticsProvider: React.FC<StakingPoolAnalyticsProviderProps> = ({
  chefAddress,
  children,
}) => {
  const activeChainId: ChainId = useChainId();
  const [priceUSD] = useGetPriceInUSD(true);
  const [poolLength] = useGetStakingPoolLength(chefAddress);
  const [initialPoolInfo, isLoading, error] = useGetStakingPoolInfo(chefAddress, poolLength);
  const [reserves, reservesLoading, reservesError] = useGetReserves(ADDRESSES.APEX_ADDRESS[activeChainId]);
  const apexPriceUSD = calculatePriceUSD(reserves ? { reserves: reserves } : null, priceUSD);

  const contractsForLPOrSS = initialPoolInfo.map((pool) => ({
    address: pool?.stakeToken,
    abi: bifkn314LPAbi,
    functionName: 'ammAddress',
    chainId: activeChainId,
  }));

  const {
    data: ammAddresses,
    isLoading: ammAddressesLoading,
    error: ammAddressesError,
  }: UseReadContractsReturnType<Address[]> = useReadContracts({
    contracts: contractsForLPOrSS,
    query: { enabled: initialPoolInfo.length > 0 },
  });

  // const poolAnalyticsLP: PoolAnalytics[] = [];
  const poolAnalyticsSSS: PoolAnalytics[] = [];

  if (ammAddresses) {
    initialPoolInfo.forEach((pool, index) => {
      if (pool && ammAddresses[index] && (pool.totalStaked ?? 0n) > 0n) {
        // Get a list of the pools that are LP tokens
        // LP pools use the ammAddress
        if ((ammAddresses[index].result as Address) !== zeroAddress && ammAddresses[index].result !== undefined) {
          // poolAnalyticsLP.push({
          //   poolId: pool.poolId,
          //   token: ammAddresses[index].result as Address,
          //   totalStaked: pool.totalStaked,
          //   isLP: true,
          // });
        } else {
          // SSS pools use stakeToken as the token
          poolAnalyticsSSS.push({
            poolId: pool.poolId,
            token: pool.stakeToken,
            totalStaked: pool.totalStaked,
            isLP: false,
          });
        }
      }
    });
  }

  // const contractsForReservesLPAmount = poolAnalyticsLP.map((pool) => ({
  //   address: pool?.token,
  //   abi: bifkn314Abi,
  //   functionName: 'getAmountsForLP',
  //   chainId: activeChainId,
  //   args: [pool?.totalStaked],
  // }));

  // const {
  //   data: amountsForLP,
  //   isLoading: amountsForLPLoading,
  //   error: amountsForLPError,
  // }: UseReadContractsReturnType<Reserves[]> = useReadContracts({
  //   contracts: contractsForReservesLPAmount,
  //   query: { enabled: poolAnalyticsLP.length > 0 },
  // });

  // if (amountsForLP) {
  //   poolAnalyticsLP.forEach((pool, index) => {
  //     const status = amountsForLP[index]?.status;
  //     const result = amountsForLP[index]?.result;
  //     if (result && Array.isArray(result) && status === 'success') {
  //       pool.nativeReserve = result[0] as bigint;
  //       pool.tokenReserve = result[1] as bigint;
  //     }
  //   });
  // }

  // poolAnalyticsLP.forEach((pool) => {
  //   pool.totalValueLockedUSD = calculateLiquidityUSDToNumber(
  //     { reserves: { nativeReserve: pool?.nativeReserve } },
  //     priceUSD,
  //   );
  // });

  const contractsForReservesSSS = poolAnalyticsSSS.map((pool) => ({
    address: pool?.token,
    abi: bifkn314Abi,
    functionName: 'getReserves',
    chainId: activeChainId,
  }));

  const {
    data: reservesSSS,
    isLoading: reservesSSSLoading,
    error: reservesSSSError,
  }: UseReadContractsReturnType<Reserves[]> = useReadContracts({
    contracts: contractsForReservesSSS,
    query: { enabled: poolAnalyticsSSS.length > 0 },
  });

  if (reservesSSS) {
    poolAnalyticsSSS.forEach((pool, index) => {
      const status = reservesSSS[index]?.status;
      const result = reservesSSS[index]?.result;
      if (result && Array.isArray(result) && status === 'success') {
        pool.nativeReserve = result[0] as bigint;
        pool.tokenReserve = result[1] as bigint;
      }
    });
  }

  poolAnalyticsSSS.forEach((pool) => {
    pool.totalValueLockedUSD =
      Number(formatEther(pool.totalStaked ?? 0n)) *
      calculatePriceUSDToNumber(
        { reserves: { nativeReserve: pool?.nativeReserve, tokenReserve: pool?.tokenReserve } },
        priceUSD,
      );
  });

  // loop through the poolAnalyticsSSS and poolAnalyticsLP and calculate the totalValueLockedUSD
  let totalValueLockedUSD = 0;
  poolAnalyticsSSS.forEach((pool) => {
    totalValueLockedUSD += pool.totalValueLockedUSD ?? 0;
  });
  // poolAnalyticsLP.forEach((pool) => {
  //   totalValueLockedUSD += pool.totalValueLockedUSD ?? 0;
  // });

  return (
    <StakingPoolAnalyticsContext.Provider
      value={{
        apexPriceUSD: apexPriceUSD,
        nativePriceUSD: priceUSD,
        stakingPoolAnalytics: [...poolAnalyticsSSS], // [...poolAnalyticsLP, ...poolAnalyticsSSS],
        totalValueLockedUSD: totalValueLockedUSD,
        isLoading: isLoading || reservesLoading || ammAddressesLoading || reservesSSSLoading, // || amountsForLPLoading,
        error: error || reservesError || ammAddressesError || reservesSSSError, //|| amountsForLPError,
      }}
    >
      {children}
    </StakingPoolAnalyticsContext.Provider>
  );
};
