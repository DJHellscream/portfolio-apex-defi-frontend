import { ChainId } from '@/config/chains';
import { useEffect, useState } from 'react';
import { Address } from 'viem';
import { useChainId } from 'wagmi';

const useGetTokenPriceInUSD = (tokenAddress: Address | null, longRefresh: boolean): [string, boolean] => {
  const [priceUSD, setPrice] = useState('0');
  const [loadingPriceUSD, setLoadingPriceUSD] = useState(true);
  const activeChainId: ChainId = useChainId();

  const fetchData = async (): Promise<void> => {
    if (!tokenAddress) {
      setLoadingPriceUSD(false);
      return;
    }
    setLoadingPriceUSD(true);
    fetch(`https://api.dexscreener.com/latest/dex/tokens/${tokenAddress}`)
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
  };

  useEffect(() => {
    if (!tokenAddress) {
      setLoadingPriceUSD(false);
      return;
    }

    fetchData();

    const intervalId = setInterval(
      () => {
        fetchData();
      },
      longRefresh ? 3600000 : 30000,
    ); // 30 seconds

    // Cleanup function to clear the interval
    return () => clearInterval(intervalId);
  }, [tokenAddress]);

  return [priceUSD, loadingPriceUSD];
};

export default useGetTokenPriceInUSD;
