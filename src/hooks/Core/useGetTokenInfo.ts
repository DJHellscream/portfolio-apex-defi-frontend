import { useReadContracts } from 'wagmi';
import { bifkn314Abi } from '@/config/abi/index';
import { Address } from 'viem';
import { ChainId } from '@/config/chains';
import { useEffect, useState } from 'react';
import { TokenInfo } from '@/config/types';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

const useGetTokenInfo = (tokenAddress?: Address): [TokenInfo | null, boolean, Error | null] => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = account.chainId;

  const [tokenInfo, setTokenInfo] = useState<TokenInfo>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const bifkn314Contract = {
    abi: bifkn314Abi,
    chainId: activeChainId,
    address: tokenAddress,
    account: accountAddress,
  };

  const result = useReadContracts({
    contracts: [
      { ...bifkn314Contract, functionName: 'name' },
      { ...bifkn314Contract, functionName: 'symbol' },
      { ...bifkn314Contract, functionName: 'totalSupply' },
      { ...bifkn314Contract, functionName: 'getReserves' },
      { ...bifkn314Contract, functionName: 'decimals' },
      { ...bifkn314Contract, functionName: 'FLASHSWAP_FEE_RATE' },
      { ...bifkn314Contract, functionName: 'metadataURI' },
      { ...bifkn314Contract, functionName: 'tradingEnabled' },
      { ...bifkn314Contract, functionName: 'maxWalletPercent' },
      { ...bifkn314Contract, functionName: 'maxWalletEnabled' },
      { ...bifkn314Contract, functionName: 'tradingFeeRate' },
      { ...bifkn314Contract, functionName: 'owner' },
      { ...bifkn314Contract, functionName: 'feeCollector' },
      { ...bifkn314Contract, functionName: 'accruedNativeTradingFees' },
      { ...bifkn314Contract, functionName: 'accruedTokenTradingFees' },
      { ...bifkn314Contract, functionName: 'isInitialized' },
      { ...bifkn314Contract, functionName: 'liquidityToken' },
    ],
    query: { enabled: !!tokenAddress },
  });

  useEffect(() => {
    setIsLoading(true);
    if (!tokenAddress) {
      setTokenInfo(null);
      setIsLoading(false);
      return;
    }
    if (result.data) {
      setTokenInfo({
        name: result.data[0].result,
        symbol: result.data[1].result,
        totalSupply: result.data[2].result,
        reserves: {
          nativeReserve: result.data[3].result?.[0],
          tokenReserve: result.data[3].result?.[1],
        },
        decimals: result.data[4].result,
        flashswapFeeRate: result.data[5].result,
        metadataURI: result.data[6].result,
        tradingEnabled: result.data[7].result,
        maxWalletPercent: result.data[8].result,
        maxWalletEnabled: result.data[9].result,
        tradingFee: result.data[10].result,
        owner: result.data[11].result,
        feeCollector: result.data[12].result,
        accruedNativeTradingFees: result.data[13].result,
        accruedTokenTradingFees: result.data[14].result,
        isInitialized: result.data[15].result,
        liquidityToken: result.data[16].result,
      });
    } else if (result.error) {
      console.log('Error fetching token info:', result.error.message);
    }
    setIsLoading(false);
  }, [result.data, result.isLoading, result.error, tokenAddress]);

  return [tokenInfo, isLoading, result.error];
};

export default useGetTokenInfo;
