import { useChainId, useReadContract } from 'wagmi';
import { burstFactoryAbi } from '@/config/abi/index';
import { useCallback, useEffect, useState } from 'react';
import { ChainId } from '@/config/chains';
import { Address } from 'viem';
import { BurstTokenInfo } from '@/config/types';

const useGetBurstTokenInfo = (
  burstFactoryAddress: Address,
  tokenAddress: Address,
): [BurstTokenInfo, boolean, Error | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [burstTokenInfo, setBurstTokenInfo] = useState<BurstTokenInfo>({});

  const readBurstTokenInfo = useReadContract({
    address: burstFactoryAddress,
    abi: burstFactoryAbi,
    functionName: 'tokens',
    args: [tokenAddress],
    chainId: activeChainId,
  });

  const refetchBurstTokenInfo = useCallback(() => {
    readBurstTokenInfo.refetch();
  }, [tokenAddress]);

  useEffect(() => {
    if (readBurstTokenInfo.data) {
      setBurstTokenInfo({
        burstTokenAddress: tokenAddress,
        creator: readBurstTokenInfo.data[0] as Address,
        curveIndex: readBurstTokenInfo.data[1] as number,
        currentIndex: readBurstTokenInfo.data[2] as bigint,
        currentValue: readBurstTokenInfo.data[3] as bigint,
        initialSupply: readBurstTokenInfo.data[4] as bigint,
        hasLaunched: readBurstTokenInfo.data[5] as boolean,
        launchTimestamp: Number(readBurstTokenInfo.data[6] ?? 0),
      });
    }
    if (readBurstTokenInfo.isError) {
      console.error('Error fetching burst token infos:', readBurstTokenInfo.error);
    }
  }, [readBurstTokenInfo.data, readBurstTokenInfo.isLoading, readBurstTokenInfo.error, tokenAddress]);

  return [burstTokenInfo, readBurstTokenInfo.isLoading, readBurstTokenInfo.error, refetchBurstTokenInfo];
};

export default useGetBurstTokenInfo;
