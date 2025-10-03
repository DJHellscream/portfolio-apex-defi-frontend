import { useState, useEffect } from 'react';
import { BaseTokenScreenerData } from '@/providers/contexts/TokenScreenerContext';
import { ChainId } from '@/config/chains';
import { useSupabase } from '@/providers/SupabaseProvider';
import { APEX_EXPLOIT_LIST } from '@/config/constants/constants';
import { candlePeriods } from '@/functions/candlestickHelpers';
// ✅ Import the shared analytics calculation
import { calculateTokenAnalyticsStatic } from './useTokenAnalytics';

const useGetTokenScreenerData = (chain: ChainId = ChainId.AVALANCHE) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<BaseTokenScreenerData[]>([]);
  const [timestamp, setTimestamp] = useState<number>(0);

  const supabase = useSupabase();

  const fetchData = async () => {
    try {
      setLoading(true);
      console.log('🔍 Fetching token screener data for chain:', chain);

      const currentTime = Math.floor(Date.now() / 1000);
      const timeIntervals = {
        '1M': currentTime - candlePeriods['1M'],
      };

      // ✅ Get unique tokens (keep this logic as is for now)
      const { data: uniqueTokensResult, error: tokensError } = await supabase
        .from('swaps')
        .select('token')
        .eq('chain_id', chain)
        .gte('timestamp', timeIntervals['1M'])
        .not('token', 'in', `(${APEX_EXPLOIT_LIST.map((addr) => `"${addr.toLowerCase()}"`).join(',')})`);

      if (tokensError) throw tokensError;

      const uniqueTokens = [...new Set(uniqueTokensResult?.map((row) => row.token) || [])];
      console.log(`✅ Found ${uniqueTokens.length} unique tokens`);

      if (uniqueTokens.length === 0) {
        setData([]);
        setTimestamp(currentTime);
        setError(null);
        return;
      }

      // ✅ Use the SHARED analytics calculation from useTokenAnalytics
      const tokenDataPromises = uniqueTokens.map(async (tokenAddress) => {
        try {
          const analytics = await calculateTokenAnalyticsStatic(tokenAddress, chain, supabase, {
            includeWeekly: true, // Include 1W for token screener
          });

          if (!analytics || analytics.transactions24h === 0) {
            return null;
          }

          return {
            address: tokenAddress,
            price: analytics.currentPrice.toFixed(18),
            priceChanges: {
              '1H': analytics.priceChanges['1H'],
              '4H': analytics.priceChanges['4H'],
              '24H': analytics.priceChanges['24H'],
              '1W': analytics.priceChanges['1W'] || 0,
            },
            volume24h: analytics.volume24h.toString(),
            transactions24h: analytics.transactions24h,
            uniqueTraders24h: analytics.uniqueTraders24h,
            lastUpdate: currentTime,
          };
        } catch (error) {
          console.warn(`⚠️ Failed to process token ${tokenAddress}:`, error);
          return null;
        }
      });

      const tokenDataResults = await Promise.all(tokenDataPromises);
      const validTokenData = tokenDataResults.filter((data): data is BaseTokenScreenerData => data !== null);

      console.log(`✅ Processed ${validTokenData.length} valid tokens`);

      setData(validTokenData);
      setTimestamp(currentTime);
      setError(null);
    } catch (err: unknown) {
      console.error('❌ Error fetching token screener data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch token data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [chain, supabase]);

  return { data, loading, error, timestamp, refetch: fetchData };
};

export default useGetTokenScreenerData;
