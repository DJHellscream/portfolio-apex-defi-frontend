import { useReadContracts, UseReadContractsReturnType } from 'wagmi';
import { bifkn314Abi } from '@/config/abi/index';
import { useEffect, useState } from 'react';
import { ChainId } from '@/config/chains';
import { Address } from 'viem';
import { BLACKLIST } from '@/config/constants/constants';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

interface ContractResult {
  result: Address | undefined;
}

const useGetTokensByOwner = (chainId: ChainId, addresses: Address[]): [Address[] | null, boolean, Error | null] => {
  const accountAddress = useActiveWalletContext().address as Address;
  const [tokensByOwner, setTokensByOwner] = useState<Address[] | null>(null);

  // Prepare the contracts array for useReadContracts
  const contracts = addresses.map((address) => ({
    address: address,
    abi: bifkn314Abi,
    functionName: 'owner',
    chainId: chainId,
  }));

  // Call useReadContracts with the prepared contracts array
  const {
    data,
    isLoading,
    error: readError,
  }: UseReadContractsReturnType<ContractResult[]> = useReadContracts({
    contracts,
  });

  useEffect(() => {
    if (data) {
      const ownedAddresses = data
        .map((contract, index) => (contract?.result === accountAddress ? addresses[index] : undefined))
        .filter((address): address is Address => address !== undefined);

      setTokensByOwner(ownedAddresses.filter((token: Address) => !BLACKLIST.ADDRESSES[chainId].includes(token)));
    }

    if (readError) {
      console.error('useGetTokensByOwner', readError);
      setTokensByOwner(null);
    }
  }, [data, isLoading, readError, chainId, accountAddress]);

  return [tokensByOwner, isLoading, readError];
};

export default useGetTokensByOwner;
