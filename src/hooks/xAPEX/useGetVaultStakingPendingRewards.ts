import { useReadContract } from 'wagmi';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import ADDRESSES from '@/config/constants/contracts';
import { xApexStakingAbi } from '@/config/abi';
import { useCallback } from 'react';

const useGetVaultStakingPendingRewards = (): [
  bigint | undefined,
  boolean,
  ReadContractErrorType | null,
  () => void,
] => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const xAPEXStakingAddress = ADDRESSES.xAPEX_STAKING_ADDRESS[activeChainId];

  const pendingRewards = useReadContract({
    abi: xApexStakingAbi,
    chainId: activeChainId,
    address: xAPEXStakingAddress as Address,
    functionName: 'pendingRewards',
    args: [account.address as Address],
    query: { refetchInterval: 10000 },
  });

  const refetchPendingRewards = useCallback(() => {
    try {
      pendingRewards.refetch();
    } catch (err) {
      console.error('Error refreshing staked amount:', err);
    }
  }, [account.address, pendingRewards.refetch]);

  return [pendingRewards.data, pendingRewards.isLoading, pendingRewards.error, refetchPendingRewards];
};

export default useGetVaultStakingPendingRewards;
