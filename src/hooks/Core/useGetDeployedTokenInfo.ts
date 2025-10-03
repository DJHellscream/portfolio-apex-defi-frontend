import { useChainId, useReadContract } from 'wagmi';
import { Address, ReadContractErrorType, zeroAddress } from 'viem';
import { ChainId } from '@/config/chains';
import { bifkn314FactoryAbi } from '@/config/abi';
import ADDRESSES from '@/config/constants/contracts';
import { useEffect, useState } from 'react';
import { DeployedTokenInfo } from '@/config/types';

const useGetDeployedTokenInfo = (
  tokenAddress: Address | undefined,
): [DeployedTokenInfo | null, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();
  const [tokenInfo, setTokenInfo] = useState<DeployedTokenInfo | null>(null);

  const deployedTokenInfo = useReadContract({
    abi: bifkn314FactoryAbi,
    address: ADDRESSES.FACTORY_ADDRESS[activeChainId],
    functionName: 'tokenInfoByTokenAddress',
    args: [tokenAddress as Address],
    query: { enabled: tokenAddress !== zeroAddress && tokenAddress !== undefined },
  });

  useEffect(() => {
    if (deployedTokenInfo.data) {
      const info: DeployedTokenInfo = {
        name: deployedTokenInfo.data[0],
        symbol: deployedTokenInfo.data[1],
        totalSupply: deployedTokenInfo.data[2],
        tokenAddress: deployedTokenInfo.data[3],
        lpAddress: deployedTokenInfo.data[4],
        deployer: deployedTokenInfo.data[5],
      };

      setTokenInfo(info);
    }
  }, [deployedTokenInfo.data]);

  return [tokenInfo, deployedTokenInfo.isLoading, deployedTokenInfo.error];
};

export default useGetDeployedTokenInfo;
