import { useState, useEffect } from 'react';
import { Address } from 'viem';
import { ChainId } from '@/config/chains';
import { CandleData } from '@/config/types';
import { SUPABASE_ROW_LIMIT } from '@/config/constants/constants';
import { useSupabase } from '@/providers/SupabaseProvider';

export const useCandleData = (tokenAddress: Address | undefined, chainId: ChainId, period: number) => {
  const supabase = useSupabase();

  const [data, setData] = useState<{
    candles: CandleData[];
    isLoading: boolean;
    error: string | null;
  }>({
    candles: [],
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    setData({ candles: [], isLoading: true, error: null });

    if (!tokenAddress || !chainId || !period) {
      setData({ candles: [], isLoading: false, error: null });
      return;
    }

    const loadAllCandles = async () => {
      try {
        const pageSize = SUPABASE_ROW_LIMIT;
        const allCandles: CandleData[] = [];
        let page = 0;
        let hasMore = true;

        while (hasMore) {
          const { data: candleData, error } = await supabase
            .from('candles')
            .select('*')
            .eq('token', tokenAddress.toLowerCase())
            .eq('chain_id', chainId)
            .eq('period', period)
            .order('time', { ascending: true })
            .range(page * pageSize, (page + 1) * pageSize - 1);

          if (error) throw new Error(error.message);

          if (candleData && candleData.length > 0) {
            allCandles.push(...candleData);
            hasMore = candleData.length === pageSize;
            page++;
          } else {
            hasMore = false;
          }
        }

        setData({
          candles: allCandles,
          isLoading: false,
          error: null,
        });
      } catch (error) {
        console.error('Error loading candle data:', error);
        setData({
          candles: [],
          isLoading: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    };

    loadAllCandles();

    const subscription = supabase
      .channel(`candles-${tokenAddress}-${chainId}-${period}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'candles',
          filter: `token=eq.${tokenAddress.toLowerCase()}`,
        },
        (payload) => {
          const newCandle = payload.new as CandleData;
          // Verify it's for the right chain and period
          if (newCandle.chain_id !== chainId || newCandle.period !== period) return;
          setData((prev) => ({
            ...prev,
            candles: [...prev.candles, newCandle].sort((a, b) => a.time - b.time),
          }));
        },
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [tokenAddress, chainId, period]);

  return data;
};
