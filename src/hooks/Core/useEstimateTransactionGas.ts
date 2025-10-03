import { useEstimateGas, useGasPrice } from 'wagmi';
import { useEffect, useState } from 'react';
import { Address, encodeFunctionData, zeroAddress } from 'viem';
import { ChainId } from '@/config/chains';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

interface UseEstimateGasProps {
  chainId: ChainId;
  contractAddress: Address;
  abi: any;
  functionName: string;
  args: any[];
  value?: bigint;
}

const useEstimateTransactionGas = ({
  chainId,
  contractAddress,
  abi,
  functionName,
  args,
  value = 0n,
}: UseEstimateGasProps): [bigint | undefined, boolean, Error | null] => {
  const account = useActiveWalletContext();
  const [gasEstimate, setGasEstimate] = useState<bigint | undefined>(undefined);
  const gasPrice = useGasPrice({
    chainId: chainId,
  });
  const address = account ? account.address : zeroAddress;

  const { data, isLoading, error } = useEstimateGas({
    chainId: chainId,
    account: address,
    to: contractAddress,
    gasPrice: gasPrice.data ?? 0n,
    data: encodeFunctionData({ abi, functionName, args }),
    value,
  });

  useEffect(() => {
    if (data) {
      setGasEstimate(data * (gasPrice.data ?? 0n));
    }
    if (error) {
      console.error('Error estimating gas: ', error);
    }
  }, [data, isLoading, error]);

  return [gasEstimate, isLoading, error];
};

export default useEstimateTransactionGas;
