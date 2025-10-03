import { useChainId, useReadContracts } from 'wagmi';
import { ChainId } from '@/config/chains';
import { bifkn314Abi } from '@/config/abi';
import { DeployedTokenInfo, DeployedTokenInfoWithReserves } from '@/config/types';
import { useEffect, useState } from 'react';

/**
 * Custom hook to get the LP balance of a token for the connected account.
 *
 * @param tokenAddress - The address of the token.
 * @returns An array containing the token address, balance, loading state, and error.
 */
const useGetAllDeployedTokenInfoWithReserves = (
  AllDeployedTokenInfo?: DeployedTokenInfo[] | null,
): [DeployedTokenInfoWithReserves[], boolean, Error | null] => {
  const activeChainId: ChainId = useChainId();
  const [allDeployedTokenInfoWithReserves, setAllDeployedTokenInfoWithReserves] = useState<
    DeployedTokenInfoWithReserves[]
  >([]);

  const contracts = AllDeployedTokenInfo?.map((tokenInfo) => ({
    address: tokenInfo?.tokenAddress,
    abi: bifkn314Abi,
    functionName: 'getReserves',
    chainId: activeChainId,
  }));

  const {
    data,
    isLoading,
    error: readError,
  } = useReadContracts({
    contracts,
  });

  useEffect(() => {
    if (data) {
      const tokenInfoWithReserves: DeployedTokenInfoWithReserves[] = data.map((tokenInfo, index) => {
        if (tokenInfo && tokenInfo.status === 'success' && Array.isArray(tokenInfo.result)) {
          return {
            name: AllDeployedTokenInfo?.[index]?.name,
            symbol: AllDeployedTokenInfo?.[index]?.symbol,
            totalSupply: AllDeployedTokenInfo?.[index]?.totalSupply,
            tokenAddress: AllDeployedTokenInfo?.[index]?.tokenAddress,
            lpAddress: AllDeployedTokenInfo?.[index]?.lpAddress,
            deployer: AllDeployedTokenInfo?.[index]?.deployer,
            reserves: {
              nativeReserve: tokenInfo.result[0] as bigint,
              tokenReserve: tokenInfo.result[1] as bigint,
            },
          };
        } else {
          return null;
        }
      });

      setAllDeployedTokenInfoWithReserves(tokenInfoWithReserves.filter((token) => token !== null));
    }
    if (readError) {
      console.error('Error fetching reserves:', readError);
    }
  }, [data, isLoading, readError, activeChainId, AllDeployedTokenInfo]);

  return [allDeployedTokenInfoWithReserves, isLoading, readError];
};

export default useGetAllDeployedTokenInfoWithReserves;
