import { useReadContracts, UseReadContractsReturnType } from 'wagmi';
import { bifkn314Abi, bifkn314FactoryAbi } from '@/config/abi/index';
import { useEffect, useState } from 'react';
import { ChainId } from '@/config/chains';
import { Address } from 'viem';
import ADDRESSES from '@/config/constants/contracts';
import { DeployedTokenInfo } from '@/config/types';

const useGetAllDeployedTokenInfo = (
  chainId: ChainId,
  addresses: Address[],
): [DeployedTokenInfo[] | null, boolean, Error | null] => {
  const [allDeployedTokenInfo, setAllDeployedTokenInfo] = useState<DeployedTokenInfo[] | null>(null);

  // Prepare the contracts array for useReadContracts
  const contracts = addresses.map((address) => ({
    address: ADDRESSES.FACTORY_ADDRESS[chainId],
    abi: bifkn314FactoryAbi,
    functionName: 'tokenInfoByTokenAddress',
    args: [address],
    chainId: chainId,
  }));

  const contractsTotalSupply = addresses.map((address) => ({
    address: address,
    abi: bifkn314Abi,
    functionName: 'totalSupply',
    args: [],
    chainId: chainId,
  }));

  // Call useReadContracts with the prepared contracts array
  const {
    data,
    isLoading,
    error: readError,
  } = useReadContracts({
    contracts,
  });

  const {
    data: totalSupplyData,
    isLoading: totalSupplyIsLoading,
    error: totalSupplyError,
  }: UseReadContractsReturnType<bigint[]> = useReadContracts({
    contracts: contractsTotalSupply,
  });

  useEffect(() => {
    if (data && totalSupplyData) {
      const tokenInfo: DeployedTokenInfo[] = data.map((tokenInfo, index) => {
        if (Array.isArray(tokenInfo.result)) {
          return {
            name: tokenInfo.result[0],
            symbol: tokenInfo.result[1],
            totalSupply: totalSupplyData[index].result as bigint,
            tokenAddress: tokenInfo.result[3],
            lpAddress: tokenInfo.result[4],
            deployer: tokenInfo.result[5],
          };
        } else {
          return null;
        }
      });

      setAllDeployedTokenInfo(tokenInfo.filter((token) => token !== null));
    }
    if (readError) {
      console.error('Error fetching deployed token infos:', readError);
    }
  }, [data, totalSupplyData]);

  return [allDeployedTokenInfo, isLoading || totalSupplyIsLoading, readError || totalSupplyError];
};

export default useGetAllDeployedTokenInfo;
