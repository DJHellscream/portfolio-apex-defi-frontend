import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { bifkn314FactoryAbi } from '../../config/abi';
import { Address, ReadContractErrorType } from 'viem';
import ADDRESSES from '@/config/constants/contracts';

const useGetDeterministicAddress = (
  salt: Address,
  isBurst: boolean,
): [Address, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();
  const bifknFactoryAddress = ADDRESSES.FACTORY_ADDRESS[activeChainId];

  const readSalt = useReadContract({
    abi: bifkn314FactoryAbi,
    address: bifknFactoryAddress,
    chainId: activeChainId,
    functionName: 'getDeterministicAddress',
    args: [salt, isBurst],
  });

  return [readSalt.data as Address, readSalt.isLoading, readSalt.error];
};

export default useGetDeterministicAddress;
