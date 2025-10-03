import { BurstAnalytics, BurstSwapDetails } from '@/config/types';
import useGetBurstSwapsByAmount from '@/hooks/Burst/useGetBurstSwapsByAmount';
import useGetPriceInUSD from '@/hooks/Core/useGetPriceInUSD';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { formatEther } from 'viem';

interface BurstFactoryAnalyticsContextProps {
  analyticsData: BurstAnalytics;
  refreshAnalytics: () => void;
  isLoading: boolean;
  error: Error | string | null;
}

const BurstFactoryAnalyticsContext = createContext<BurstFactoryAnalyticsContextProps | undefined>(undefined);

interface BurstFactoryAnalyticsProviderProps {
  children: ReactNode;
}

export const BurstFactoryAnalyticsProvider: React.FC<BurstFactoryAnalyticsProviderProps> = ({ children }) => {
  const [analyticsData, setAnalyticsData] = useState<BurstAnalytics>({
    burstTokenAnalytics: [],
    totalVolumeAnalytics: { totalVolume: 0n, totalVolumeUSD: 0, volumeByDate: [], volumeByDateUSD: [] },
    totalFeeAnalytics: { totalFees: 0n, totalFeesUSD: 0, feesByDate: [], feesByDateUSD: [] },
    totalSwapCount: 0,
    totalSwapCountByDate: [],
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const FACTORY_FEE = 75n; // 0.75% fee
  const CREATOR_FEE = 25n; // 0.25% fee
  const TOTAL_FEE = FACTORY_FEE + CREATOR_FEE;
  const BASIS_POINTS = 10000n;
  const [priceUSD] = useGetPriceInUSD(true);
  const [burstSwapDetails, burstSwapDetailsLoading, burstSwapDetailsError] = useGetBurstSwapsByAmount(25000, 6000000);

  const fetchAnalyticsData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (burstSwapDetails) {
        const priceUSDNumber = Number(priceUSD);
        const groupedSwaps: Record<string, BurstSwapDetails[]> = burstSwapDetails.reduce(
          (acc, swap) => {
            if (!acc[swap.token]) acc[swap.token] = [];
            acc[swap.token].push(swap);
            return acc;
          },
          {} as Record<string, BurstSwapDetails[]>,
        );

        const totalAnalytics = {
          totalVolume: 0n,
          totalVolumeUSD: 0,
          totalFees: 0n,
          totalFeesUSD: 0,
          totalSwapCount: 0,
          volumeByDate: {} as Record<string, bigint>,
          feesByDate: {} as Record<string, bigint>,
          totalSwapCountByDate: {} as Record<string, number>,
        };

        const burstTokenAnalytics = Object.entries(groupedSwaps).map(([token, swaps]) => {
          const totalVolumeNative = swaps.reduce((sum, swap) => sum + (swap.amount1In + swap.amount1Out), 0n);
          const totalFeesNative = swaps.reduce(
            (sum, swap) => sum + ((swap.amount1In + swap.amount1Out) * TOTAL_FEE) / BASIS_POINTS,
            0n,
          );

          const totalVolumeUSD = swaps.reduce((sum, swap) => {
            const amountUSDSwapped = swap.amountUSDSwapped ?? 0;
            const amountUSDSwappedBySwapAmounts =
              Number(formatEther(swap.amount1In + swap.amount1Out)) * priceUSDNumber;
            const volumeUSD = amountUSDSwapped === 0 ? amountUSDSwappedBySwapAmounts : amountUSDSwapped;
            return sum + volumeUSD;
          }, 0);

          const totalFeesUSD = swaps.reduce((sum, swap) => {
            const amountUSDFees = ((swap.amountUSDSwapped ?? 0) * Number(TOTAL_FEE)) / Number(BASIS_POINTS);
            const amountUSDFeesBySwapAmounts =
              Number(formatEther(((swap.amount1In + swap.amount1Out) * TOTAL_FEE) / BASIS_POINTS)) * priceUSDNumber;
            const feesUSD = amountUSDFees === 0 ? amountUSDFeesBySwapAmounts : amountUSDFees;
            return sum + feesUSD;
          }, 0);

          const volumeByDate = swaps.reduce(
            (acc, swap) => {
              const date = new Date(swap.timestamp).toISOString().split('T')[0];
              if (!acc[date]) acc[date] = 0n;
              acc[date] += swap.amount1In + swap.amount1Out;
              totalAnalytics.volumeByDate[date] =
                (totalAnalytics.volumeByDate[date] || 0n) + swap.amount1In + swap.amount1Out;
              return acc;
            },
            {} as Record<string, bigint>,
          );

          const volumeByDateUSD = swaps.reduce(
            (acc, swap) => {
              const date = new Date(swap.timestamp).toISOString().split('T')[0];
              if (!acc[date]) acc[date] = 0;
              const amountUSDSwapped = swap.amountUSDSwapped ?? 0;
              const amountUSDSwappedBySwapAmounts =
                Number(formatEther(swap.amount1In + swap.amount1Out)) * priceUSDNumber;
              const volumeUSD = amountUSDSwapped === 0 ? amountUSDSwappedBySwapAmounts : amountUSDSwapped;
              acc[date] += volumeUSD;
              return acc;
            },
            {} as Record<string, number>,
          );

          const feesByDate = swaps.reduce(
            (acc, swap) => {
              const date = new Date(swap.timestamp).toISOString().split('T')[0];
              if (!acc[date]) acc[date] = 0n;
              acc[date] += ((swap.amount1In + swap.amount1Out) * TOTAL_FEE) / BASIS_POINTS;
              totalAnalytics.feesByDate[date] =
                (totalAnalytics.feesByDate[date] || 0n) +
                ((swap.amount1In + swap.amount1Out) * TOTAL_FEE) / BASIS_POINTS;
              return acc;
            },
            {} as Record<string, bigint>,
          );

          const feesByDateUSD = swaps.reduce(
            (acc, swap) => {
              const date = new Date(swap.timestamp).toISOString().split('T')[0];
              if (!acc[date]) acc[date] = 0;
              const amountUSDFees = ((swap.amountUSDSwapped ?? 0) * Number(TOTAL_FEE)) / Number(BASIS_POINTS);
              const amountUSDFeesBySwapAmounts =
                Number(formatEther(((swap.amount1In + swap.amount1Out) * TOTAL_FEE) / BASIS_POINTS)) * priceUSDNumber;
              const feesUSD = amountUSDFees === 0 ? amountUSDFeesBySwapAmounts : amountUSDFees;
              acc[date] += feesUSD;
              return acc;
            },
            {} as Record<string, number>,
          );

          const swapCountByDate = swaps.reduce(
            (acc, swap) => {
              const date = new Date(swap.timestamp).toISOString().split('T')[0];
              if (!acc[date]) acc[date] = 0;
              acc[date] += 1;
              totalAnalytics.totalSwapCountByDate[date] = (totalAnalytics.totalSwapCountByDate[date] || 0) + 1;
              return acc;
            },
            {} as Record<string, number>,
          );

          totalAnalytics.totalVolume += totalVolumeNative;
          totalAnalytics.totalVolumeUSD += totalVolumeUSD;
          totalAnalytics.totalFees += totalFeesNative;
          totalAnalytics.totalFeesUSD += totalFeesUSD;
          totalAnalytics.totalSwapCount += swaps.length;

          return {
            burstTokenAddress: token,
            volumeAnalytics: {
              totalVolume: totalVolumeNative,
              totalVolumeUSD: Number(formatEther(totalVolumeNative)) * priceUSDNumber,
              volumeByDate: Object.entries(volumeByDate).map(([date, volume]) => ({ date, volume })),
              volumeByDateUSD: Object.entries(volumeByDateUSD).map(([date, volume]) => ({
                date,
                volume,
              })),
            },
            feeAnalytics: {
              totalFees: totalFeesNative,
              totalFeesUSD: Number(formatEther(totalFeesNative)) * priceUSDNumber,
              feesByDate: Object.entries(feesByDate).map(([date, fees]) => ({ date, fees })),
              feesByDateUSD: Object.entries(feesByDateUSD).map(([date, fees]) => ({
                date,
                fees,
              })),
            },
            swapCount: swaps.length,
            swapCountByDate: Object.entries(swapCountByDate).map(([date, swapCount]) => ({ date, swapCount })),
          };
        });

        const combinedAnalytics = {
          burstTokenAnalytics,
          totalVolumeAnalytics: {
            totalVolume: totalAnalytics.totalVolume,
            totalVolumeUSD: totalAnalytics.totalVolumeUSD,
            volumeByDate: Object.entries(totalAnalytics.volumeByDate).map(([date, volume]) => ({ date, volume })),
            volumeByDateUSD: Object.entries(totalAnalytics.volumeByDate).map(([date, volume]) => ({
              date,
              volume: Number(formatEther(volume)) * priceUSDNumber,
            })),
          },
          totalFeeAnalytics: {
            totalFees: totalAnalytics.totalFees,
            totalFeesUSD: totalAnalytics.totalFeesUSD,
            feesByDate: Object.entries(totalAnalytics.feesByDate).map(([date, fees]) => ({ date, fees })),
            feesByDateUSD: Object.entries(totalAnalytics.feesByDate).map(([date, fees]) => ({
              date,
              fees: Number(formatEther(fees)) * priceUSDNumber,
            })),
          },
          totalSwapCount: totalAnalytics.totalSwapCount,
          totalSwapCountByDate: Object.entries(totalAnalytics.totalSwapCountByDate).map(([date, swapCount]) => ({
            date,
            swapCount,
          })),
        };

        console.log('Combined analytics:', combinedAnalytics);
        setAnalyticsData(combinedAnalytics as BurstAnalytics);
      }
    } catch (err) {
      console.error(err);
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshAnalytics = () => {
    fetchAnalyticsData();
  };

  useEffect(() => {
    fetchAnalyticsData();
  }, [burstSwapDetails]);

  return (
    <BurstFactoryAnalyticsContext.Provider
      value={{
        analyticsData,
        refreshAnalytics,
        isLoading: isLoading || burstSwapDetailsLoading,
        error: error || burstSwapDetailsError,
      }}
    >
      {children}
    </BurstFactoryAnalyticsContext.Provider>
  );
};

export const useBurstFactoryAnalytics = (): BurstFactoryAnalyticsContextProps => {
  const context = useContext(BurstFactoryAnalyticsContext);
  if (context === undefined) {
    throw new Error('useBurstFactoryAnalytics must be used within a BurstFactoryAnalyticsProvider');
  }
  return context;
};
