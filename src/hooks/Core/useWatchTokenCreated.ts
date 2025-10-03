import { useChainId, useWatchContractEvent } from 'wagmi';
import { bifkn314FactoryAbi } from '@/config/abi/index';
import ADDRESSES from '@/config/constants/contracts';
import { ChainId } from '@/config/chains';
import { useEffect, useState } from 'react';
import { Log } from 'viem';

const useWatchTokenCreated = () => {
  const activeChainId: ChainId = useChainId();
  const FACTORY_ADDRESS = ADDRESSES.FACTORY_ADDRESS[activeChainId];
  const [events, setEvents] = useState([]);

//   const handleNewEvent = (log: Log<bigint, number, false, { readonly anonymous: false; readonly inputs: readonly [{ readonly indexed: true; readonly internalType: "address"; readonly name: "deployer"; readonly type: "address"; }, { readonly indexed: false; readonly internalType: "string"; readonly name: "name"; readonly type: "string"; }, { readonly indexed: false; readonly internalType: "string"; readonly name: "symbol"; readonly type: "string"; }, { readonly indexed: false; readonly internalType: "address"; readonly name: "ammAddress"; readonly type: "address"; }, { readonly indexed: false; readonly internalType: "address"; readonly name: "lpAddress"; readonly type: "address"; }, { readonly indexed: false; readonly internalType: "uint256"; readonly name: "allAMMLength"; readonly type: "uint256"; }]; readonly name: "TokenCreated"; readonly type: "event"; }, undefined>[]) => {
//     // Add the new log to the existing array of events
//     setEvents((currentEvents) => [...currentEvents, log]);
//   };

  useWatchContractEvent({
    address: FACTORY_ADDRESS,
    abi: bifkn314FactoryAbi,
    eventName: 'TokenCreated',
    pollingInterval: 60000, // 1 minute
    onError(error) {
      console.error('Error watching TokenCreated event:', error);
    },
    onLogs(logs) {
    //   handleNewEvent(logs);
      console.log('TokenCreated logs:', logs);
    },
  });

  return events;
};

export default useWatchTokenCreated;
