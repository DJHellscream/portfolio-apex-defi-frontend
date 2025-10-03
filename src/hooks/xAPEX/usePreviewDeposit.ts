import { useReadContract } from 'wagmi';
import { ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import ADDRESSES from '@/config/constants/contracts';
import { xBifkn314Abi } from '@/config/abi';

const usePreviewDeposit = (assets: bigint): [bigint | undefined, boolean, ReadContractErrorType | null] => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const xAPEXAddress = ADDRESSES.xAPEX_ADDRESS[activeChainId];

  const deposit = useReadContract({
    abi: xBifkn314Abi,
    chainId: activeChainId,
    address: xAPEXAddress,
    functionName: 'previewDeposit',
    args: [assets],
  });

  return [deposit.data, deposit.isLoading, deposit.error];
};

export default usePreviewDeposit;
