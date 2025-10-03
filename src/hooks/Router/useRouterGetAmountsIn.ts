import { useReadContract } from 'wagmi';
import { bifkn314RouterV2Abi } from '@/config/abi/index';
import ADDRESSES from '@/config/constants/contracts';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

const useRouterGetAmountsIn = (
  amountIn: bigint,
  path: Address[],
  enabled: boolean,
): { amounts: bigint[]; isLoading: boolean; error: ReadContractErrorType | null } => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const ROUTER_V2_ADDRESS = ADDRESSES.ROUTER_V2_ADDRESS[activeChainId];

  const {
    data: amountsIn,
    isLoading: isGetAmountsInLoading,
    error: getAmountsInError,
  } = useReadContract({
    abi: bifkn314RouterV2Abi,
    address: ROUTER_V2_ADDRESS,
    chainId: activeChainId,
    functionName: 'getAmountsIn',
    args: [amountIn, path],
    query: {
      enabled: enabled,
    },
  });

  return {
    amounts: amountsIn as bigint[],
    isLoading: isGetAmountsInLoading,
    error: getAmountsInError as ReadContractErrorType | null,
  };
};

export default useRouterGetAmountsIn;
