import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { burstFactoryAbi } from '../../config/abi';
import { Address, ReadContractErrorType } from 'viem';

const useGetDistributorAddress = (
  burstFactoryAddress: Address,
  tokenAddress: Address,
): [Address, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();

  const distributorAddress = useReadContract({
    abi: burstFactoryAbi,
    address: burstFactoryAddress,
    chainId: activeChainId,
    functionName: 'tokenToNursery',
    args: [tokenAddress],
  });

  return [distributorAddress.data as Address, distributorAddress.isLoading, distributorAddress.error];
};

export default useGetDistributorAddress;
