import { API_BASE_URL } from '@/client';
import { BurstSwapDetails } from '@/config/types';
import { useEffect, useState, useRef } from 'react';
import { useChainId } from 'wagmi';

const useGetBurstSwapsSSE = (): [BurstSwapDetails[], boolean] => {
  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<BurstSwapDetails[]>([]);
  const activeChainId = useChainId();
  const url = `${API_BASE_URL}/events/${activeChainId}`;
  const eventSourceRef = useRef<EventSource | null>(null); // Use ref to manage EventSource across renders
  const isMounted = useRef(true); // Track component mount status

  useEffect(() => {
    const connect = () => {
      eventSourceRef.current = new EventSource(url);

      eventSourceRef.current.onopen = () => {
        console.log('SSE connection opened.');
      };

      eventSourceRef.current.onmessage = (event) => {
        console.log('SSE message:', event.data);
        try {
          const swaps = JSON.parse(event.data);
          console.log('Parsed swaps:', swaps); // Add log for parsed swaps
          const newSwaps: BurstSwapDetails[] = swaps.map((swap: any) => ({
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

          if (isMounted.current) {
            console.log('New swaps:', newSwaps); // Add log for new swaps
            setData((prevData) => [...prevData, ...newSwaps]);
            setLoading(false); // Set loading false only once
          }
        } catch (error) {
          console.error('Error parsing SSE data:', error);
        }
      };

      eventSourceRef.current.onerror = () => {
        console.error('SSE connection error. Reconnecting in 3 seconds...');
        eventSourceRef.current?.close();

        // Reconnect after 3 seconds
        if (isMounted.current) {
          setTimeout(connect, 3000);
        }
      };
    };

    // Establish initial connection
    connect();

    // Cleanup on unmount
    return () => {
      isMounted.current = false;
      console.log('Cleaning up SSE connection...');
      eventSourceRef.current?.close();
    };
  }, [url, activeChainId]);

  return [data, loading];
};

export default useGetBurstSwapsSSE;
