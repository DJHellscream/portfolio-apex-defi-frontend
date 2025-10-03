import { useState, useEffect } from 'react';
import { ChainId } from '@/config/chains';
import { BurstAnalytics } from '@/config/types';
import { formatEther } from 'viem';
import { BLACKLIST } from '@/config/constants/constants';
import { useSupabase } from '@/providers/SupabaseProvider';

// ✅ Updated interface to match new database function
interface RealTimeTokenAnalytics {
  token: string;
  volume_today: string;
  volume_7d: string;
  volume_30d: string;
  volume_lifetime: string; // ✅ Added
  transactions_today: number;
  transactions_7d: number;
  transactions_30d: number;
  transactions_lifetime: number; // ✅ Added
}

export type TokenData = {
  token: string;
  volToday: number;
  vol7d: number;
  vol30d: number;
  feesToday: number;
  fees7d: number;
  fees30d: number;
  lifetimeFees: number;
  lifetimeVolume: number;
};

export type PastWeekData = {
  date: string;
  volumeUSD: number;
  transactions: number;
  dexVolumeUSD: number;
  dexTxns: number;
  burstVolumeUSD: number;
  burstTxns: number;
};

interface AnalyticsData {
  totalAllTimeVolumeUSD: number;
  totalAllTimeTransactions: number;
  dexTotalAllTimeVolumeUSD: number;
  dexTotalAllTimeTransactions: number;
  pastWeekData: PastWeekData[];
  tokenData: TokenData[];
  isLoading: boolean;
  error: string | null;
}

export const useAnalytics = (chainId: ChainId, burstAnalytics?: BurstAnalytics) => {
  const supabase = useSupabase();
  const [data, setData] = useState<AnalyticsData>({
    totalAllTimeVolumeUSD: 0,
    totalAllTimeTransactions: 0,
    dexTotalAllTimeVolumeUSD: 0,
    dexTotalAllTimeTransactions: 0,
    pastWeekData: [],
    tokenData: [],
    isLoading: true,
    error: null,
  });

  const loadAnalyticsData = async () => {
    if (!chainId) return;

    setData((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      console.log(`📊 Loading real-time analytics for chain ${chainId}`);
      console.time('Real-time analytics query');

      const nowUTC = new Date();
      const todayUTC = new Date(Date.UTC(nowUTC.getUTCFullYear(), nowUTC.getUTCMonth(), nowUTC.getUTCDate()));
      const todayStr = todayUTC.toISOString().split('T')[0];

      // ✅ Calculate timestamps for real-time function
      const todayStart = Math.floor(todayUTC.getTime() / 1000);
      const weekStart = Math.floor((todayUTC.getTime() - 7 * 24 * 60 * 60 * 1000) / 1000);
      const monthStart = Math.floor((todayUTC.getTime() - 30 * 24 * 60 * 60 * 1000) / 1000);

      // ✅ Get real-time token analytics with lifetime data
      const { data: realtimeTokenData, error: tokenError } = await supabase.rpc('get_token_analytics', {
        p_chain_id: chainId,
        p_today_start: todayStart,
        p_week_start: weekStart,
        p_month_start: monthStart,
      });

      console.timeEnd('Real-time analytics query');

      if (tokenError) {
        throw new Error(`Real-time analytics error: ${tokenError.message}`);
      }

      // ✅ Get daily analytics for the chart
      const oneWeekAgoUTC = new Date(todayUTC.getTime() - 6 * 24 * 60 * 60 * 1000);
      const { data: dailyAnalytics, error: dailyError } = await supabase
        .from('daily_analytics')
        .select('*')
        .eq('chain_id', chainId)
        .gte('date', oneWeekAgoUTC.toISOString().split('T')[0])
        .lte('date', todayStr)
        .order('date', { ascending: true });

      if (dailyError) {
        throw new Error(`Daily analytics error: ${dailyError.message}`);
      }

      console.log(
        `📊 Real-time: ${realtimeTokenData?.length || 0} tokens, Daily: ${dailyAnalytics?.length || 0} records`,
      );

      // ✅ Calculate REAL all-time totals using lifetime fields
      const dexTotalVolumeUSD =
        realtimeTokenData?.reduce((acc: number, token: RealTimeTokenAnalytics) => {
          const volume = parseFloat(token.volume_lifetime || '0');
          return acc + (isNaN(volume) ? 0 : volume);
        }, 0) || 0;

      const dexTotalTransactions =
        realtimeTokenData?.reduce((acc: number, token: RealTimeTokenAnalytics) => {
          const transactions = token.transactions_lifetime || 0;
          return acc + transactions;
        }, 0) || 0;

      // ✅ Add burst analytics
      const burstAllTimeVolume = burstAnalytics?.totalVolumeAnalytics?.totalVolumeUSD || 0;
      const burstAllTimeTransactions = burstAnalytics?.totalSwapCount || 0;
      const totalAllTimeVolumeUSD = dexTotalVolumeUSD + burstAllTimeVolume;
      const totalAllTimeTransactions = dexTotalTransactions + burstAllTimeTransactions;

      console.log(
        `📊 REAL all-time totals: DEX $${dexTotalVolumeUSD.toFixed(2)}, Burst $${burstAllTimeVolume.toFixed(2)}`,
      );

      // ✅ Build past week data from daily analytics (for charts)
      const pastWeekData: PastWeekData[] = [];
      for (let i = 6; i >= 0; i--) {
        const dayStartUTC = new Date(todayUTC.getTime() - i * 24 * 60 * 60 * 1000);
        const dateStrUTC = dayStartUTC.toISOString().split('T')[0];

        const dexData = dailyAnalytics?.find((day: any) => day.date === dateStrUTC);
        const dexVolumeWei = parseFloat(dexData?.dex_volume_usd || '0');
        const dexVolumeUSD = dexVolumeWei > 0 ? Number(formatEther(BigInt(Math.round(dexVolumeWei)))) : 0;
        const dexTxns = dexData?.dex_transactions || 0;

        const burstVolume =
          burstAnalytics?.totalVolumeAnalytics?.volumeByDateUSD?.find((data: any) => data.date === dateStrUTC)
            ?.volume || 0;
        const burstTxns =
          burstAnalytics?.totalSwapCountByDate?.find((data: any) => data.date === dateStrUTC)?.swapCount || 0;

        pastWeekData.push({
          date: dateStrUTC,
          volumeUSD: dexVolumeUSD + burstVolume,
          transactions: dexTxns + burstTxns,
          dexVolumeUSD: dexVolumeUSD,
          dexTxns: dexTxns,
          burstVolumeUSD: burstVolume,
          burstTxns: burstTxns,
        });
      }

      // ✅ Process real-time token data with proper lifetime values
      const blAddress = BLACKLIST.ADDRESSES[chainId]?.map((address: string) => address.toLowerCase()) || [];

      const tokenData: TokenData[] =
        realtimeTokenData
          ?.filter((token: RealTimeTokenAnalytics) => !blAddress.includes(token.token.toLowerCase()))
          .map((token: RealTimeTokenAnalytics): TokenData => {
            // ✅ Parse and validate all numeric values
            const volumeToday = parseFloat(token.volume_today || '0');
            const volume7d = parseFloat(token.volume_7d || '0');
            const volume30d = parseFloat(token.volume_30d || '0');
            const volumeLifetime = parseFloat(token.volume_lifetime || '0'); // ✅ Use real lifetime data

            // ✅ Ensure values are valid numbers
            const safeVolumeToday = isNaN(volumeToday) ? 0 : volumeToday;
            const safeVolume7d = isNaN(volume7d) ? 0 : volume7d;
            const safeVolume30d = isNaN(volume30d) ? 0 : volume30d;
            const safeVolumeLifetime = isNaN(volumeLifetime) ? 0 : volumeLifetime; // ✅ Safe lifetime

            return {
              token: token.token,
              // ✅ Convert to wei for consistency with your existing components
              volToday: safeVolumeToday * 1e18,
              vol7d: safeVolume7d * 1e18,
              vol30d: safeVolume30d * 1e18,
              feesToday: safeVolumeToday * 0.003 * 1e18,
              fees7d: safeVolume7d * 0.003 * 1e18,
              fees30d: safeVolume30d * 0.003 * 1e18,
              lifetimeFees: safeVolumeLifetime * 0.003 * 1e18, // ✅ Real lifetime fees
              lifetimeVolume: safeVolumeLifetime * 1e18, // ✅ Real lifetime volume
            };
          })
          .sort((a: TokenData, b: TokenData) => b.volToday - a.volToday) || [];

      // ✅ Verification log with real all-time data
      const apexToken = tokenData.find(
        (t: TokenData) => t.token.toLowerCase() === '0x98b172a09102869add73116fc92a0a60bff4778f',
      );
      if (apexToken) {
        const apexTodayUSD = apexToken.volToday / 1e18;
        const apexLifetimeUSD = apexToken.lifetimeVolume / 1e18;
        console.log(`🔍 APEX verification: $${apexTodayUSD.toFixed(2)} today, $${apexLifetimeUSD.toFixed(2)} lifetime`);
      }

      console.log(
        `📊 Real-time analytics complete: ${tokenData.length} tokens, REAL all-time total: $${dexTotalVolumeUSD.toFixed(2)}`,
      );

      setData({
        totalAllTimeVolumeUSD,
        totalAllTimeTransactions,
        dexTotalAllTimeVolumeUSD: dexTotalVolumeUSD, // ✅ Now using real lifetime data
        dexTotalAllTimeTransactions: dexTotalTransactions, // ✅ Now using real lifetime data
        pastWeekData,
        tokenData,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('❌ Error fetching real-time analytics:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch analytics data';
      setData((prev) => ({
        ...prev,
        isLoading: false,
        error: errorMessage,
      }));
    }
  };

  useEffect(() => {
    loadAnalyticsData();
  }, [chainId, burstAnalytics]);

  return {
    ...data,
    refetch: loadAnalyticsData,
  };
};
