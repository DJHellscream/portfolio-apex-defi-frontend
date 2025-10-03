import { API_BASE_URL } from '@/client';
import { BurstSwapDetails } from '@/config/types';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useChainId } from 'wagmi';

const useGetBurstSwapsLatest = (): [BurstSwapDetails[] | null, string | null, boolean] => {
  const [burstSwapDetails, setBurstSwapDetails] = useState<BurstSwapDetails[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const activeChainId = useChainId();

  useEffect(() => {
    const fetchSwaps = async () => {
      try {
        const url = `${API_BASE_URL}/bursts/${activeChainId}/latest`;
        const response = await axios.get(url);

        if (response.data && response.data.length > 0) {
          const swapDetails: BurstSwapDetails[] = response.data.map((swap: any) => ({
            _id: swap._id,
            token: swap.args.token,
            sender: swap.args.sender,
            amount0In: BigInt(swap.args.amount0In),
            amount0Out: BigInt(swap.args.amount0Out),
            amount1In: BigInt(swap.args.amount1In),
            amount1Out: BigInt(swap.args.amount1Out),
            transactionHash: swap.transactionHash,
            timestamp: swap.timestamp,
            type: swap.type,
            amountUSDSwapped: swap.amountUSDSwapped ?? 0,
          }));
          setBurstSwapDetails(swapDetails);
          setError(null);
        } else {
          setError('No swaps found for this token address.');
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch swaps.');
      } finally {
        setLoading(false);
      }
    };

    fetchSwaps();
  }, [activeChainId]);

  return [burstSwapDetails, error, loading];
};

export default useGetBurstSwapsLatest;
