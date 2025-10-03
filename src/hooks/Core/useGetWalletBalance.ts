import { useBalance, useChainId } from 'wagmi';
import { Address, GetBalanceErrorType, zeroAddress } from 'viem';
import { ChainId } from '@/config/chains';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

const useGetWalletBalance = (
  tokenAddress?: Address | undefined,
): [bigint | undefined, string | undefined, number | undefined, boolean, GetBalanceErrorType | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const account = useActiveWalletContext();
  const accountAddress = account.address;

  const tokenBalance = useBalance({
    address: accountAddress ?? zeroAddress,
    chainId: activeChainId,
    ...(tokenAddress ? { token: tokenAddress } : {}),
  });

  return [
    tokenBalance.data?.value,
    tokenBalance.data?.symbol,
    tokenBalance.data?.decimals,
    tokenBalance.isLoading,
    tokenBalance.error,
    tokenBalance.refetch,
  ];
};

export default useGetWalletBalance;
