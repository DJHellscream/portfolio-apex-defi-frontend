import { useReadContracts } from 'wagmi';
import { bifkn314Abi } from '@/config/abi/index';
import { Address } from 'viem';
import { ChainId } from '@/config/chains';
import { useEffect, useState } from 'react';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

export type TokenSettings = {
  name?: string;
  symbol?: string;
  owner?: Address;
  feeCollector?: Address;
  metadataURI?: string;
  tradingFee?: bigint;
  tradingEnabled?: boolean;
  maxWalletPercent?: bigint;
  maxWalletEnabled?: boolean;
  accruedNativeTradingFees?: bigint;
  accruedTokenTradingFees?: bigint;
} | null;

const useGetTokenSettings = (tokenAddress?: Address): [TokenSettings | null, boolean, Error | null] => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = account.chainId;

  const [tokenSettings, setTokenSettings] = useState<TokenSettings>(null);

  const bifkn314Contract = {
    abi: bifkn314Abi,
    chainId: activeChainId,
    address: tokenAddress,
    account: accountAddress,
  };

  const result = useReadContracts({
    contracts: [
      { ...bifkn314Contract, functionName: 'owner' },
      { ...bifkn314Contract, functionName: 'feeCollector' },
      { ...bifkn314Contract, functionName: 'metadataURI' },
      { ...bifkn314Contract, functionName: 'tradingFeeRate' },
      { ...bifkn314Contract, functionName: 'tradingEnabled' },
      { ...bifkn314Contract, functionName: 'maxWalletPercent' },
      { ...bifkn314Contract, functionName: 'maxWalletEnabled' },
      { ...bifkn314Contract, functionName: 'accruedNativeTradingFees' },
      { ...bifkn314Contract, functionName: 'accruedTokenTradingFees' },
      { ...bifkn314Contract, functionName: 'name' },
      { ...bifkn314Contract, functionName: 'symbol' },
    ],
    // query: { enabled: true, refetchInterval: 30000 },
  });

  useEffect(() => {
    if (result.data) {
      setTokenSettings({
        owner: result.data[0].result,
        feeCollector: result.data[1].result,
        metadataURI: result.data[2].result,
        tradingFee: result.data[3].result,
        tradingEnabled: result.data[4].result,
        maxWalletPercent: result.data[5].result,
        maxWalletEnabled: result.data[6].result,
        accruedNativeTradingFees: result.data[7].result,
        accruedTokenTradingFees: result.data[8].result,
        name: result.data[9].result,
        symbol: result.data[10].result,
      });
    } else if (result.error) {
      console.log('Error fetching token settings:', result.error.message);
    }
  }, [result.data, result.isLoading, result.error]);

  return [tokenSettings, result.isLoading, result.error];
};

export default useGetTokenSettings;
