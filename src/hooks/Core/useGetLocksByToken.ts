import { useChainId, useReadContract } from 'wagmi';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { bifkn314lockerAbi } from '@/config/abi';
import ADDRESSES from '@/config/constants/contracts';

const useGetLocksByToken = (
  tokenAddress?: Address,
): [
  {
    token: Address;
    amount: bigint;
    unlockTime: bigint;
    totalLockDuration: bigint;
    owner: Address;
    lockId: bigint;
    claimed: boolean;
  }[],
  boolean,
  ReadContractErrorType | null,
] => {
  const activeChainId: ChainId = useChainId();

  const lockedTokens = useReadContract({
    abi: bifkn314lockerAbi,
    chainId: activeChainId,
    address: ADDRESSES.LOCKER_ADDRESS[activeChainId],
    functionName: 'getLockDetailsByToken',
    args: [tokenAddress as Address],
    query: { enabled: tokenAddress !== undefined },
  });

  return [lockedTokens.data ?? [], lockedTokens.isLoading, lockedTokens.error] as [
    {
      token: `0x${string}`;
      amount: bigint;
      unlockTime: bigint;
      totalLockDuration: bigint;
      owner: `0x${string}`;
      lockId: bigint;
      claimed: boolean;
    }[],
    boolean,
    ReadContractErrorType | null,
  ];
};

export default useGetLocksByToken;
