import { useReadContract } from 'wagmi';
import { useEffect, useState } from 'react';
import { Address, ReadContractErrorType, getAddress } from 'viem';
import { ChainId } from '@/config/chains';
import { bifkn314lockerAbi } from '@/config/abi';
import ADDRESSES from '@/config/constants/contracts';
import axios from 'axios';
import { getEvmChainHex } from '@/functions/helpers';
import { EvmChain } from '@moralisweb3/common-evm-utils';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

type LockedToken = {
  token: Address;
  amount: bigint;
  unlockTime: bigint;
  totalLockDuration: bigint;
  owner: Address;
  lockId: bigint;
  claimed: boolean;
  logo?: string;
};

const useGetLockedTokens = (): [LockedToken[], boolean, ReadContractErrorType | null] => {
  const account = useActiveWalletContext();
  const accountAddress = account.address;
  const activeChainId: ChainId = account.chainId;

  const [tokensWithLogos, setTokensWithLogos] = useState<LockedToken[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<ReadContractErrorType | null>(null);

  const lockedTokens = useReadContract({
    abi: bifkn314lockerAbi,
    chainId: activeChainId,
    address: ADDRESSES.LOCKER_ADDRESS[activeChainId],
    functionName: 'getAllLockDetailsForUser',
    args: [accountAddress as Address],
    query: { enabled: accountAddress !== undefined, refetchInterval: 60000 },
  });

  useEffect(() => {
    const fetchTokenMetadata = async (addresses: Address[], chain: EvmChain) => {
      try {
        const response = await axios.post('/.netlify/functions/getTokenMetadata', {
          chain,
          addresses,
        });

        return response.data;
      } catch (error) {
        console.error('Error fetching token metadata:', error);
        return [];
      }
    };

    const enrichTokensWithLogos = async () => {
      if (!lockedTokens.data || lockedTokens.data.length === 0) {
        setTokensWithLogos([]);
        setLoading(false);
        return;
      }

      const addresses = lockedTokens.data.map((token) => token.token);
      const metadata = await fetchTokenMetadata(addresses, getEvmChainHex(activeChainId));

      const tokensWithLogos = lockedTokens.data.map((token) => {
        const tokenMetadata = metadata.find((meta: any) => {
          return getAddress(meta.address) === getAddress(token.token);
        });
        return {
          ...token,
          logo: tokenMetadata?.logo || null,
        };
      });

      setTokensWithLogos(tokensWithLogos);
      setLoading(false);
    };

    if (lockedTokens.data) {
      enrichTokensWithLogos();
    } else {
      setLoading(lockedTokens.isLoading);
      setError(lockedTokens.error);
    }
  }, [lockedTokens.data, activeChainId]);

  return [tokensWithLogos, loading, error];
};

export default useGetLockedTokens;
