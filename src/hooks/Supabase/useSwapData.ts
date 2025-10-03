import { useState, useEffect } from 'react';
import { Address } from 'viem';
import { ChainId } from '@/config/chains';
import { SwapData } from '@/config/types';
import { SUPABASE_ROW_LIMIT } from '@/config/constants/constants';
import { useSupabase } from '@/providers/SupabaseProvider';

export const useSwapData = (tokenAddress: Address | undefined, chainId: ChainId) => {
  const supabase = useSupabase();

  const [data, setData] = useState<{
    swaps: SwapData[];
    isLoading: boolean;
    error: string | null;
    hasMore: boolean;
  }>({
    swaps: [],
    isLoading: true,
    error: null,
    hasMore: false,
  });

  useEffect(() => {
    setData({ swaps: [], isLoading: true, error: null, hasMore: false });

    if (!tokenAddress || !chainId) {
      setData({ swaps: [], isLoading: false, error: null, hasMore: false });
      return;
    }

    const loadAllSwaps = async () => {
      try {
        const pageSize = SUPABASE_ROW_LIMIT;
        const allSwaps: SwapData[] = [];
        let page = 0;
        let hasMore = true;

        while (hasMore) {
          const { data: swapData, error } = await supabase
            .from('swaps')
            .select('*')
            .eq('token', tokenAddress.toLowerCase())
            .eq('chain_id', chainId)
            .order('timestamp', { ascending: false })
            .range(page * pageSize, (page + 1) * pageSize - 1);

          if (error) throw new Error(error.message);

          if (swapData && swapData.length > 0) {
            allSwaps.push(...swapData);
            hasMore = swapData.length === pageSize;
            page++;
          } else {
            hasMore = false;
          }
        }

        setData({
          swaps: allSwaps,
          isLoading: false,
          error: null,
          hasMore: false,
        });
      } catch (error) {
        console.error('Error loading swap data:', error);
        setData({
          swaps: [],
          isLoading: false,
          error: error instanceof Error ? error.message : 'Unknown error',
          hasMore: false,
        });
      }
    };

    loadAllSwaps();

    const subscription = supabase
      .channel(`swaps-${tokenAddress}-${chainId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'swaps',
          filter: `token=eq.${tokenAddress.toLowerCase()}`,
        },
        (payload) => {
          const newSwap = payload.new as SwapData;
          // verify it's for the right chain
          if (newSwap.chain_id !== chainId) return;
          setData((prev) => ({
            ...prev,
            swaps: [newSwap, ...prev.swaps],
          }));
        },
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [tokenAddress, chainId]);

  const loadMore = async () => {
    return Promise.resolve();
  };

  return { ...data, loadMore };
};
