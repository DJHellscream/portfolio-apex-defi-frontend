import { useChainId, useReadContract } from 'wagmi';
import { PREMIER_ABI } from '@/config/abi/index';
import { useCallback, useEffect, useState } from 'react';
import { ChainId } from '@/config/chains';
import { Address, zeroAddress } from 'viem';
import { PremierParticipant } from '@/config/types';

const useGetParticipantInfo = (
  participantAddress: Address,
  premierAddress: Address,
): [PremierParticipant | null, boolean, Error | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [participantInfo, setParticipantInfo] = useState<PremierParticipant | null>(null);

  const readParticipantInfo = useReadContract({
    address: premierAddress,
    abi: PREMIER_ABI,
    functionName: 'participants',
    args: [participantAddress],
    chainId: activeChainId,
    query: {
      enabled:
        premierAddress !== undefined &&
        premierAddress !== zeroAddress &&
        participantAddress !== undefined &&
        participantAddress !== zeroAddress,
    },
  });

  const refetchParticipantInfo = useCallback(() => {
    readParticipantInfo.refetch();
  }, [readParticipantInfo.refetch]);

  useEffect(() => {
    if (readParticipantInfo.data) {
      setParticipantInfo({
        participant: readParticipantInfo.data[0] as Address,
        amountTokenBought: readParticipantInfo.data[1],
        amountAvaxContributed: readParticipantInfo.data[2],
        tokensReleased: readParticipantInfo.data[3],
      });
    } else {
      setParticipantInfo(null);
    }
    if (readParticipantInfo.error) {
      console.error('Error fetching premier infos:', readParticipantInfo.error);
    }
  }, [readParticipantInfo.data, readParticipantInfo.error]);

  return [participantInfo, readParticipantInfo.isLoading, readParticipantInfo.error, refetchParticipantInfo];
};

export default useGetParticipantInfo;
