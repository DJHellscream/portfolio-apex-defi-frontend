import { useState, useEffect } from 'react';
import { Address } from 'viem';
import { formatEther } from 'viem';
import { ChainId } from '@/config/chains';
import { useSupabase } from '@/providers/SupabaseProvider';
import { calculatePriceChange, fillMissingCandlesForAllIntervals, candlePeriods } from '@/functions/candlestickHelpers';
import { SupabaseClient } from '@supabase/supabase-js';

export interface TokenAnalytics {
  address: string;
  currentPrice: number;
  priceChanges: {
    '5m'?: number;
    '1H': number;
    '4H': number;
    '24H': number;
    '1W'?: number;
  };
  volume24h: number;
  transactions24h: number;
  uniqueTraders24h: number;
  isLoading: boolean;
  error: string | null;
}

interface UseTokenAnalyticsOptions {
  includeWeekly?: boolean;
  include5Minute?: boolean;
  refreshInterval?: number; // in milliseconds
}

// ✅ SHARED static function that both hooks can use
export const calculateTokenAnalyticsStatic = async (
  tokenAddress: string,
  chainId: ChainId,
  supabase: SupabaseClient,
  options: { includeWeekly?: boolean; include5Minute?: boolean } = {},
) => {
  const { includeWeekly = false, include5Minute = false } = options;

  const currentTime = Math.floor(Date.now() / 1000);

  // ✅ Build time intervals based on options
  const timeIntervals: Record<string, number> = {
    '1H': currentTime - candlePeriods['1H'],
    '4H': currentTime - candlePeriods['4H'],
    '24H': currentTime - candlePeriods['24H'],
    '2D': currentTime - candlePeriods['2D'],
  };

  if (include5Minute) {
    timeIntervals['5m'] = currentTime - candlePeriods['5m'];
  }

  if (includeWeekly) {
    timeIntervals['1W'] = currentTime - candlePeriods['1W'];
    timeIntervals['1M'] = currentTime - candlePeriods['1M'];
  }

  // ✅ Determine how far back to fetch candles
  const lookbackTime = includeWeekly ? timeIntervals['1M'] : timeIntervals['2D'];

  // ✅ Parallel fetch candle data and swap data
  const [candleResult, swapResult] = await Promise.all([
    supabase
      .from('candles')
      .select('*')
      .eq('token', tokenAddress.toLowerCase())
      .eq('chain_id', chainId)
      .gte('time', lookbackTime)
      .order('time', { ascending: false }),

    supabase
      .from('swaps')
      .select('timestamp, amountUSDSwapped, sender')
      .eq('token', tokenAddress.toLowerCase())
      .eq('chain_id', chainId)
      .gte('timestamp', timeIntervals['24H']),
  ]);

  if (candleResult.error) throw candleResult.error;
  if (swapResult.error) throw swapResult.error;

  const candleData = candleResult.data || [];
  const swapData = swapResult.data || [];

  if (!candleData.length) {
    return null; // No candle data available
  }

  // ✅ Shared candle processing logic
  const filledCandles = fillMissingCandlesForAllIntervals(candleData, timeIntervals, currentTime);
  const currentPrice = parseFloat(candleData[0].close);

  // ✅ Shared closest candle finding logic
  const findClosestCandle = (interval: string) => {
    const intervalCandles = filledCandles[interval];
    const targetTime = timeIntervals[interval];
    const closestCandle = intervalCandles.find((candle) => candle.time <= targetTime);
    return closestCandle ? parseFloat(closestCandle.close) : parseFloat(candleData[candleData.length - 1].close);
  };

  // ✅ Calculate price changes based on options
  const priceChanges: any = {
    '1H': calculatePriceChange(currentPrice, findClosestCandle('1H')),
    '4H': calculatePriceChange(currentPrice, findClosestCandle('4H')),
    '24H': calculatePriceChange(currentPrice, findClosestCandle('24H')),
  };

  if (include5Minute) {
    priceChanges['5m'] = calculatePriceChange(currentPrice, findClosestCandle('5m'));
  }

  if (includeWeekly) {
    priceChanges['1W'] = calculatePriceChange(currentPrice, findClosestCandle('1W'));
  }

  // ✅ Shared trading stats calculation
  interface SwapData {
    timestamp: number;
    amountUSDSwapped: string;
    sender: string;
  }

  const volume24h = swapData.reduce(
    (acc: number, swap: SwapData) => acc + Number(formatEther(BigInt(parseInt(swap.amountUSDSwapped)))),
    0,
  );

  const uniqueTraders: Set<string> = new Set(swapData.map((swap: SwapData) => swap.sender));

  return {
    currentPrice,
    priceChanges,
    volume24h,
    transactions24h: swapData.length,
    uniqueTraders24h: uniqueTraders.size,
  };
};

export const useTokenAnalytics = (
  tokenAddress: Address | undefined,
  chainId: ChainId,
  options: UseTokenAnalyticsOptions = {},
): TokenAnalytics => {
  const {
    includeWeekly = false,
    include5Minute = false,
    refreshInterval = 0, // 0 = no auto-refresh
  } = options;

  const [analytics, setAnalytics] = useState<TokenAnalytics>({
    address: tokenAddress || '',
    currentPrice: 0,
    priceChanges: { '1H': 0, '4H': 0, '24H': 0 },
    volume24h: 0,
    transactions24h: 0,
    uniqueTraders24h: 0,
    isLoading: true,
    error: null,
  });

  const supabase = useSupabase();

  const calculateAnalytics = async () => {
    if (!tokenAddress || !chainId) {
      setAnalytics((prev) => ({
        ...prev,
        isLoading: false,
        error: 'Missing token address or chain ID',
      }));
      return;
    }

    try {
      setAnalytics((prev) => ({ ...prev, isLoading: true, error: null }));

      // ✅ Use the SHARED static function
      const result = await calculateTokenAnalyticsStatic(tokenAddress, chainId, supabase, {
        includeWeekly,
        include5Minute,
      });

      if (!result) {
        setAnalytics({
          address: tokenAddress,
          currentPrice: 0,
          priceChanges: { '1H': 0, '4H': 0, '24H': 0 },
          volume24h: 0,
          transactions24h: 0,
          uniqueTraders24h: 0,
          isLoading: false,
          error: null,
        });
        return;
      }

      setAnalytics({
        address: tokenAddress,
        currentPrice: result.currentPrice,
        priceChanges: result.priceChanges,
        volume24h: result.volume24h,
        transactions24h: result.transactions24h,
        uniqueTraders24h: result.uniqueTraders24h,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('Error calculating token analytics:', error);
      setAnalytics((prev) => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to calculate analytics',
      }));
    }
  };

  useEffect(() => {
    calculateAnalytics();

    // ✅ Set up refresh interval if specified
    let intervalId: NodeJS.Timeout | undefined;
    if (refreshInterval > 0) {
      intervalId = setInterval(calculateAnalytics, refreshInterval);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [tokenAddress, chainId, include5Minute, includeWeekly, refreshInterval]);

  return analytics;
};
