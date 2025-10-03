import { useReadContract } from 'wagmi';
import { ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import ADDRESSES from '@/config/constants/contracts';
import { xBifkn314Abi } from '@/config/abi';

const useGetTotalSupply = (): [bigint | undefined, boolean, ReadContractErrorType | null] => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const xAPEXAddress = ADDRESSES.xAPEX_ADDRESS[activeChainId];

  const supply = useReadContract({
    abi: xBifkn314Abi,
    chainId: activeChainId,
    address: xAPEXAddress,
    functionName: 'totalSupply',
    args: [],
  });

  return [supply.data, supply.isLoading, supply.error];
};

export default useGetTotalSupply;
