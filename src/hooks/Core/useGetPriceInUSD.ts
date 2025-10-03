import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';
import { useCallback, useEffect, useState } from 'react';
import { useChainId } from 'wagmi';

const useGetPriceInUSD = (refresh: boolean, quickRefresh: boolean = false): [string, boolean] => {
  const [priceUSD, setPrice] = useState('0');
  const [loadingPriceUSD, setLoadingPriceUSD] = useState(true);
  const activeChainId: ChainId = useChainId();
  let address = ADDRESSES.WNATIVE_ADDRESS[activeChainId];

  if (ChainId.AVALANCHE_FUJI === activeChainId) {
    address = ADDRESSES.WNATIVE_ADDRESS[ChainId.AVALANCHE];
  }
  if (ChainId.KIMBONET_TEST == activeChainId) {
    address = '0x184ff13B3EBCB25Be44e860163A5D8391Dd568c1';
  }
  if (ChainId.SEPOLIA == activeChainId) {
    address = '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2';
  }

  const fetchData = useCallback(async (): Promise<void> => {
    setLoadingPriceUSD(true);
    fetch(`https://api.dexscreener.com/latest/dex/tokens/${address}`)
      .then((response) => response.json())
      .then((responseJSON) => {
        if (responseJSON.pairs && responseJSON.pairs.length > 0 && responseJSON.pairs[0].priceUsd) {
          if (ChainId.MAINNET == activeChainId) {
            // find the pair with the chainId of "ethereum" to get the price in USD
            for (let i = 0; i < responseJSON.pairs.length; i++) {
              if (responseJSON.pairs[i].chainId === 'ethereum') {
                setPrice(responseJSON.pairs[i].priceUsd);
                setLoadingPriceUSD(false);
                return;
              }
            }
          }
          setPrice(responseJSON.pairs[0].priceUsd);
          setLoadingPriceUSD(false);
        } else {
          console.warn('failed to get price: ', responseJSON);
          setLoadingPriceUSD(false);
        }
      })
      .catch((error) => {
        console.error('failed to get price: ', error);
        setLoadingPriceUSD(false);
      });
  }, [address, activeChainId]);

  useEffect(() => {
    fetchData();

    let intervalId: NodeJS.Timeout | undefined;

    if (refresh) {
      const intervalTime = quickRefresh ? 30000 : 3600000; // 30 seconds : 1 hour
      intervalId = setInterval(fetchData, intervalTime);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [address, refresh, quickRefresh, fetchData]);

  return [priceUSD, loadingPriceUSD];
};

export default useGetPriceInUSD;
