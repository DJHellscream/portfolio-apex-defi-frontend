import { useReadContracts } from 'wagmi';
import { Address } from 'viem';
import { ChainId } from '@/config/chains';
import { bifkn314Abi } from '@/config/abi';
import { useEffect, useState } from 'react';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

const useGetTradingEnabled = (tokenAddress?: Address | undefined): [boolean | undefined, boolean, Error | null] => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = account.chainId;
  const [tradingEnabled, setTradingEnabled] = useState<boolean>(true);

  const bifkn314Contract = {
    abi: bifkn314Abi,
    chainId: activeChainId,
    address: tokenAddress,
    account: accountAddress,
  };

  const result = useReadContracts({
    contracts: [
      { ...bifkn314Contract, functionName: 'isInitialized' },
      { ...bifkn314Contract, functionName: 'tradingEnabled' },
    ],
  });

  useEffect(() => {
    if (result.data) {
      setTradingEnabled((result.data[0].result && result.data[1].result) ?? false);
    } else if (result.error) {
      console.log('Error fetching trading enabled info:', result.error.message);
    }
  }, [result.data, result.error]);

  return [tradingEnabled, result.isLoading, result.error];
};

export default useGetTradingEnabled;
