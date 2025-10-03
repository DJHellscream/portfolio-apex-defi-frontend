import { useChainId, useReadContracts, UseReadContractsReturnType } from 'wagmi';
import { burstFactoryAbi } from '@/config/abi/index';
import { useCallback, useEffect, useState } from 'react';
import { ChainId } from '@/config/chains';
import { Address } from 'viem';
import { BurstTokenInfo } from '@/config/types';
import { dexSelectableChainList } from '@/config/constants/constants';

const useGetAllBurstTokensInfo = (
  burstFactoryAddress: Address,
  addresses: Address[],
): [BurstTokenInfo[], boolean, Error | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [allBurstTokenInfo, setAllBurstTokenInfo] = useState<BurstTokenInfo[]>([]);

  const functionName = dexSelectableChainList.includes(activeChainId) ? 'getToken' : 'tokens';

  // Prepare the contracts array for useReadContracts
  const contracts = addresses.map((address) => ({
    address: burstFactoryAddress,
    abi: burstFactoryAbi,
    functionName: functionName,
    args: [address],
    chainId: activeChainId,
    burstTokenAddress: address,
  }));

  // Call useReadContracts with the prepared contracts array
  const {
    data,
    isLoading,
    error: readError,
    refetch,
  }: UseReadContractsReturnType<BurstTokenInfo[]> = useReadContracts({
    contracts,
  });

  const refetchBurstTokenInfo = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (data) {
      const tokenInfo: BurstTokenInfo[] = data.map((tokenInfo, index) => {
        if (Array.isArray(tokenInfo.result)) {
          return {
            burstTokenAddress: contracts[index].burstTokenAddress,
            creator: tokenInfo.result[0],
            curveIndex: tokenInfo.result[1],
            currentIndex: tokenInfo.result[2],
            currentValue: tokenInfo.result[3],
            initialSupply: tokenInfo.result[4],
            hasLaunched: tokenInfo.result[5],
            launchTimestamp: Number(tokenInfo.result[6] ?? 0),
            dexAllocations: dexSelectableChainList.includes(activeChainId) ? tokenInfo.result[7] : [],
          };
        } else {
          return null;
        }
      });

      setAllBurstTokenInfo(tokenInfo.filter((token) => token !== null));
    }
    if (readError) {
      console.error('Error fetching burst token infos:', readError);
    }
  }, [data, isLoading, readError]);

  return [allBurstTokenInfo, isLoading, readError, refetchBurstTokenInfo];
};

export default useGetAllBurstTokensInfo;
