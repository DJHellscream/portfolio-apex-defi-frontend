import { useReadContract } from 'wagmi';
import { ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import ADDRESSES from '@/config/constants/contracts';
import { xApexStakingAbi } from '@/config/abi';

const useGetVaultStakingTotalStaked = (): [bigint | undefined, boolean, ReadContractErrorType | null] => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const xAPEXStakingAddress = ADDRESSES.xAPEX_STAKING_ADDRESS[activeChainId];

  const totalStaked = useReadContract({
    abi: xApexStakingAbi,
    chainId: activeChainId,
    address: xAPEXStakingAddress,
    functionName: 'totalStaked',
    args: [],
    query: { refetchInterval: 60000 },
  });

  return [totalStaked.data, totalStaked.isLoading, totalStaked.error];
};

export default useGetVaultStakingTotalStaked;
