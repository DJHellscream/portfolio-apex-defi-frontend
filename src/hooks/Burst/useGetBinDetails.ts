import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { burstFactoryAbi } from '../../config/abi';
import { Address, ReadContractErrorType } from 'viem';
import { useCallback, useEffect, useState } from 'react';
import { BinDetails } from '@/config/types';

const useGetBinDetails = (
  burstFactoryAddress: Address,
  tokenAddress: Address,
): [BinDetails, boolean, ReadContractErrorType | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [binDetails, setBinDetails] = useState<BinDetails>(null);

  const tokenBinDetails = useReadContract({
    abi: burstFactoryAbi,
    address: burstFactoryAddress,
    chainId: activeChainId,
    functionName: 'getBinDetails',
    args: [tokenAddress],
  });

  const refreshBinDetails = useCallback(() => {
    tokenBinDetails.refetch();
  }, [tokenAddress, tokenBinDetails.refetch]);

  useEffect(() => {
    if (tokenBinDetails.data) {
      setBinDetails({
        binTokens: tokenBinDetails.data[0] as bigint[],
        binAvax: tokenBinDetails.data[1] as bigint[],
      });
    }
  }, [tokenBinDetails.data]);

  return [binDetails, tokenBinDetails.isLoading, tokenBinDetails.error, refreshBinDetails];
};

export default useGetBinDetails;
