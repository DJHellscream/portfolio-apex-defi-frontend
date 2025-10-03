import { ChainId } from '@/config/chains';
import { useEffect, useState } from 'react';
import { Address } from 'viem';
import { useChainId } from 'wagmi';

// Define a type for your configuration object
export type DexPair = {
  dexId: string;
  pairAddress: Address;
};

const useGetPairAddresses = (tokenAddress: Address): [DexPair[], boolean] => {
  const [dexPairs, setDexPairs] = useState<DexPair[]>([]);
  const [loadingDexPairs, setLoadingDexPairs] = useState(true);
  const activeChainId: ChainId = useChainId();

  const fetchData = async (): Promise<void> => {
    setLoadingDexPairs(true);
    fetch(`https://api.dexscreener.com/latest/dex/tokens/${tokenAddress}`)
      .then((response) => response.json())
      .then((responseJSON) => {
        if (responseJSON.pairs && responseJSON.pairs.length > 0) {
          // Only add the pair if it's different from one we already have
          // and make sure we don't add duplicates
          // Also map it to our DexPair type
          const newPairs = responseJSON.pairs
            .filter(
              (pair: { pairAddress: Address; dexId: string }) =>
                !dexPairs.some((dexPair) => dexPair.pairAddress === pair.pairAddress),
            )
            .map((pair: { pairAddress: Address; dexId: string }) => ({
              dexId: pair.dexId,
              pairAddress: pair.pairAddress,
            }));

          setDexPairs((prevDexPairs) => [...prevDexPairs, ...newPairs]);
          setLoadingDexPairs(false);
        } else {
          console.warn('failed to get price: ', responseJSON);
          setLoadingDexPairs(false);
        }
      })
      .catch((error) => {
        console.error('failed to get price: ', error);
        setLoadingDexPairs(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, [tokenAddress, activeChainId]);

  return [dexPairs, loadingDexPairs];
};

export default useGetPairAddresses;
