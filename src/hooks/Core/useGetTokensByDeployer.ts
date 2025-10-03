import { useReadContract } from 'wagmi';
import { bifkn314FactoryAbi } from '@/config/abi/index';
import ADDRESSES from '@/config/constants/contracts';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useEffect, useState } from 'react';
import { BLACKLIST } from '@/config/constants/constants';

const useGetTokensByDeployer = (
  address: Address,
  chainId: ChainId,
): [readonly Address[] | undefined, boolean, ReadContractErrorType | null] => {
  const [addresses, setAddresses] = useState<readonly Address[] | undefined>(undefined);
  const FACTORY_ADDRESS = ADDRESSES.FACTORY_ADDRESS[chainId];

  const {
    data: deployedTokenAddresses,
    isLoading: isDeployedTokensLoading,
    error: deployedTokensError,
  } = useReadContract({
    abi: bifkn314FactoryAbi,
    address: FACTORY_ADDRESS,
    chainId: chainId,
    account: address,
    functionName: 'getTokensByDeployer',
    args: [address],
  });

  useEffect(() => {
    if (deployedTokenAddresses) {
      setAddresses(deployedTokenAddresses.filter((token: Address) => !BLACKLIST.ADDRESSES[chainId].includes(token)));
    } else if (deployedTokensError) {
      console.error('Error fetching token addresses:', deployedTokensError.message);
    }
  }, [deployedTokenAddresses, deployedTokensError, address, chainId]);

  return [addresses, isDeployedTokensLoading, deployedTokensError];
};

export default useGetTokensByDeployer;
