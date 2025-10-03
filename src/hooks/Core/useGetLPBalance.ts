import { useReadContract } from 'wagmi';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { bifkn314Abi } from '@/config/abi';
import { bifknERC20Abi } from '@/config/abi/bifknerc20';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

/**
 * Custom hook to get the LP balance of a token for the connected account.
 *
 * @param tokenAddress - The address of the token.
 * @returns An array containing the token address, balance, loading state, and error.
 */
const useGetLPBalance = (
  tokenAddress?: Address | undefined,
): [Address | undefined, bigint | undefined, boolean, ReadContractErrorType | null] => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = account.chainId;

  const lpAddress = useReadContract({
    abi: bifkn314Abi,
    chainId: activeChainId,
    address: tokenAddress,
    functionName: 'liquidityToken',
    query: { enabled: !!tokenAddress },
  });

  const tokenBalance = useReadContract({
    abi: bifknERC20Abi,
    chainId: activeChainId,
    address: lpAddress?.data,
    functionName: 'balanceOf',
    args: [accountAddress],
    query: { enabled: lpAddress !== undefined },
  });

  return [lpAddress.data, tokenBalance.data, tokenBalance.isLoading, tokenBalance.error];
};

export default useGetLPBalance;
