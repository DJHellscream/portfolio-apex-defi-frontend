import { useChainId, useReadContract } from 'wagmi';
import { Address } from 'viem';
import { ChainId } from '../../config/chains';
import { bifkn314Abi } from '@/config/abi';

const useGetTradingFee = (tokenAddress?: Address | undefined): [bigint | undefined] => {
  const activeChainId: ChainId = useChainId();

  const tradingFee = useReadContract({
    abi: bifkn314Abi,
    address: tokenAddress,
    chainId: activeChainId,
    functionName: 'tradingFeeRate',
    query: {
      enabled: !!tokenAddress,
    }, // Only query if all values are truthy
  });

  return [tradingFee.data];
};

export default useGetTradingFee;
