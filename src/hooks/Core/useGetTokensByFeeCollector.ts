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

const useGetTokensByFeeCollector = (
  chainId: ChainId,
  addresses: Address[],
): [Address[] | null, boolean, Error | null] => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const [tokensByFeeCollector, setTokensByFeeCollector] = useState<Address[] | null>(null);

  // Prepare the contracts array for useReadContracts
  const contracts = addresses.map((address) => ({
    address: address,
    abi: bifkn314Abi,
    functionName: 'feeCollector',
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

      setTokensByFeeCollector(ownedAddresses.filter((token: Address) => !BLACKLIST.ADDRESSES[chainId].includes(token)));
    }

    if (readError) {
      console.error('useGetTokensByFeeCollector', readError);
      setTokensByFeeCollector(null);
    }
  }, [data, isLoading, readError, chainId, accountAddress]);

  return [tokensByFeeCollector, isLoading, readError];
};

export default useGetTokensByFeeCollector;
