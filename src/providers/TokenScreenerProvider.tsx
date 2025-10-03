import { ReactNode, useEffect, useState, useMemo } from 'react';
import TokenScreenerContext, { TokenScreenerContextType, TokenScreenerData } from './contexts/TokenScreenerContext';
import useGetTokenScreenerData from '../hooks/Supabase/useGetTokenScreenerData';
import useGetAllTokenInfo from '@/hooks/Core/useGetAllTokenInfo';
import { Address } from 'viem';
import useGetPriceInUSD from '@/hooks/Core/useGetPriceInUSD';
import {
  calculateLiquidityUSDToNumber,
  calculateMarketCapUSDToNumber,
  calculatePriceUSDToNumber,
} from '@/functions/calculateTokenMetrics';
import { toEther } from 'thirdweb/utils';
import { ChainId } from '@/config/chains';

const TokenScreenerProvider = ({ children, chain }: { children: ReactNode; chain: ChainId }) => {
  const [enrichedData, setEnrichedData] = useState<TokenScreenerData[]>([]);
  const [priceUSD] = useGetPriceInUSD(false); // Using long refresh to reduce updates
  const baseData = useGetTokenScreenerData(chain);

  // Memoize the addresses array to prevent unnecessary re-renders
  const tokenAddresses = useMemo(() => baseData.data.map((token) => token.address as Address), [baseData.data]);

  const [tokenInfoMap, isLoading, error] = useGetAllTokenInfo(tokenAddresses, chain);

  // Memoize the enriched data calculations
  const newEnrichedData = useMemo(() => {
    if (!baseData.data || !tokenInfoMap || !priceUSD) return [];

    return baseData.data.map((baseToken) => {
      const tokenInfo = tokenInfoMap[baseToken.address as Address];
      if (!tokenInfo) return baseToken;

      const liquidity = calculateLiquidityUSDToNumber(tokenInfo, priceUSD);
      const tokenPriceUSD = calculatePriceUSDToNumber(tokenInfo, priceUSD);
      const marketCap = calculateMarketCapUSDToNumber(tokenInfo, priceUSD, undefined, undefined);

      return {
        ...baseToken,
        name: tokenInfo.name,
        symbol: tokenInfo.symbol,
        underlyingAddress: tokenInfo.underlyingTokenAddress,
        totalSupply: toEther(tokenInfo.totalSupply ?? 0n),
        priceUSD: tokenPriceUSD,
        marketCap,
        liquidity,
        holders: 0, // TODO: Add holders Will probably need to figure out how to INDEX this myself...
        metadataURI: tokenInfo.metadataURI,
      };
    });
  }, [baseData.data, tokenInfoMap, priceUSD]);

  useEffect(() => {
    setEnrichedData(newEnrichedData);
  }, [newEnrichedData]);

  const contextValue = useMemo<TokenScreenerContextType>(
    () => ({
      ...baseData,
      data: enrichedData,
      loading: baseData.loading || isLoading,
      error: error || baseData.error,
    }),
    [baseData, enrichedData, isLoading, error],
  );

  return <TokenScreenerContext.Provider value={contextValue}>{children}</TokenScreenerContext.Provider>;
};

export default TokenScreenerProvider;
