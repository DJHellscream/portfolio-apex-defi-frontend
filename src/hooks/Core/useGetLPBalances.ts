import { useReadContracts } from 'wagmi';
import { Address } from 'viem';
import { ChainId } from '@/config/chains';
import { bifkn314LPAbi } from '@/config/abi';
import { DeployedTokenInfo, DeployedTokenInfoWithLPBalance } from '@/config/types';
import { useEffect, useState } from 'react';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

/**
 * Custom hook to get the LP balance of a token for the connected account.
 *
 * @param tokenAddress - The address of the token.
 * @returns An array containing the token address, balance, loading state, and error.
 */
const useGetLPBalances = (
  AllDeployedTokenInfo?: DeployedTokenInfo[] | null,
): [DeployedTokenInfoWithLPBalance[], boolean, Error | null] => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = account.chainId;
  const [allDeployedTokenInfoWithLPBalance, setAllDeployedTokenInfoWithLPBalance] = useState<
    DeployedTokenInfoWithLPBalance[]
  >([]);

  const contracts = AllDeployedTokenInfo?.map((tokenInfo) => ({
    address: tokenInfo?.lpAddress,
    abi: bifkn314LPAbi,
    functionName: 'balanceOf',
    args: [accountAddress],
    chainId: activeChainId,
  }));

  const {
    data,
    isLoading,
    error: readError,
  } = useReadContracts({
    contracts,
    query: { refetchInterval: 60000 },
  });

  useEffect(() => {
    if (data) {
      const tokenInfoWithBalance: DeployedTokenInfoWithLPBalance[] = data.map((tokenInfo, index) => {
        if (tokenInfo && tokenInfo.status === 'success') {
          return {
            name: AllDeployedTokenInfo?.[index]?.name,
            symbol: AllDeployedTokenInfo?.[index]?.symbol,
            totalSupply: AllDeployedTokenInfo?.[index]?.totalSupply,
            tokenAddress: AllDeployedTokenInfo?.[index]?.tokenAddress,
            lpAddress: AllDeployedTokenInfo?.[index]?.lpAddress,
            deployer: AllDeployedTokenInfo?.[index]?.deployer,
            balance: tokenInfo.result as bigint,
          };
        } else {
          return null;
        }
      });

      setAllDeployedTokenInfoWithLPBalance(tokenInfoWithBalance.filter((token) => token !== null));
    }
    if (readError) {
      console.error('Error fetching LP balances:', readError);
    }
  }, [data, isLoading, readError]);

  return [allDeployedTokenInfoWithLPBalance, isLoading, readError];
};

export default useGetLPBalances;
