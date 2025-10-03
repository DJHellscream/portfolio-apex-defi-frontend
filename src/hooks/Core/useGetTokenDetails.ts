import { useReadContracts } from 'wagmi';
import { bifkn314Abi } from '@/config/abi/index';
import { Address } from 'viem';
import { ChainId } from '@/config/chains';
import { useEffect, useState } from 'react';
import { TokenReserves } from '@/config/types';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

export type TokenDetails = {
  name?: string;
  symbol?: string;
  decimals?: number;
  totalSupply?: bigint;
  reserves?: TokenReserves;
  flashswapFeeRate?: bigint;
  isInitialized?: boolean;
  feeCollector?: Address;
  owner?: Address;
} | null;

const useGetTokenDetails = (tokenAddress?: Address): [TokenDetails | null, boolean, Error | null] => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = account.chainId;

  const [tokenDetails, setTokenDetails] = useState<TokenDetails>(null);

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
      { ...bifkn314Contract, functionName: 'isInitialized' },
      { ...bifkn314Contract, functionName: 'feeCollector' },
      { ...bifkn314Contract, functionName: 'owner' },
    ],
    // query: { refetchInterval: 3000 },
  });

  useEffect(() => {
    if (!tokenAddress) {
      setTokenDetails(null);
    }
  }, [tokenAddress]);

  useEffect(() => {
    if (result.data) {
      setTokenDetails({
        name: result.data[0].result,
        symbol: result.data[1].result,
        totalSupply: result.data[2].result,
        reserves: {
          nativeReserve: result.data[3].result?.[0],
          tokenReserve: result.data[3].result?.[1],
        },
        decimals: result.data[4].result,
        flashswapFeeRate: result.data[5].result,
        isInitialized: result.data[6].result,
        feeCollector: result.data[7].result,
        owner: result.data[8].result,
      });
    } else if (result.error) {
      console.log('Error fetching token info:', result.error.message);
    }
  }, [result.data, result.isLoading, result.error]);

  return [tokenDetails, result.isLoading, result.error];
};

export default useGetTokenDetails;
