import { useReadContract } from 'wagmi';
import { Address, ReadContractErrorType, zeroAddress } from 'viem';
import { ChainId } from '@/config/chains';
import { bifknERC20Abi } from '@/config/abi/bifknerc20';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

const useGetAllowance = (
  tokenAddress?: Address | undefined,
  spenderAddress?: Address | undefined,
): [bigint | undefined, boolean, ReadContractErrorType | null, () => void] => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = account.chainId;

  const isValid =
    tokenAddress !== undefined &&
    tokenAddress !== zeroAddress &&
    spenderAddress !== undefined &&
    spenderAddress !== zeroAddress;

  const tokenAllowance = useReadContract({
    abi: bifknERC20Abi,
    chainId: activeChainId,
    address: tokenAddress,
    functionName: 'allowance',
    args: [accountAddress, spenderAddress as Address],
    query: {
      enabled: isValid,
      refetchInterval: isValid ? 30000 : false,
    },
  });

  return [tokenAllowance.data, tokenAllowance.isLoading, tokenAllowance.error, tokenAllowance.refetch];
};

export default useGetAllowance;
