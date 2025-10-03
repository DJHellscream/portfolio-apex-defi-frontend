import { useReadContract } from 'wagmi';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import ADDRESSES from '@/config/constants/contracts';
import { xApexStakingAbi } from '@/config/abi';

const useGetVaultStakingTotalAvaxRewarded = (): [bigint | undefined, boolean, ReadContractErrorType | null] => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const xAPEXStakingAddress = ADDRESSES.xAPEX_STAKING_ADDRESS[activeChainId];

  const totalRewards = useReadContract({
    abi: xApexStakingAbi,
    chainId: activeChainId,
    address: xAPEXStakingAddress as Address,
    functionName: 'totalAvaxRewarded',
    args: [],
    query: { refetchInterval: 15000 },
  });

  return [totalRewards.data, totalRewards.isLoading, totalRewards.error];
};

export default useGetVaultStakingTotalAvaxRewarded;
