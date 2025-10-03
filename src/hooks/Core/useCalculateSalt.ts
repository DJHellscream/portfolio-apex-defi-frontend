import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { bifkn314FactoryAbi } from '../../config/abi';
import { Address, ReadContractErrorType } from 'viem';
import ADDRESSES from '@/config/constants/contracts';

const useCalculateSalt = (
  desiredPrefix: Address,
  bytesDesired: number,
  startSalt: Address,
  isBurst: boolean,
): [Address, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();
  const bifknFactoryAddress = ADDRESSES.FACTORY_ADDRESS[activeChainId];

  const salt = useReadContract({
    abi: bifkn314FactoryAbi,
    address: bifknFactoryAddress,
    chainId: activeChainId,
    functionName: 'calculateDeterministicAddress',
    args: [60000n, desiredPrefix, bytesDesired, startSalt, isBurst],
  });

  return [salt.data as Address, salt.isLoading, salt.error];
};

export default useCalculateSalt;
