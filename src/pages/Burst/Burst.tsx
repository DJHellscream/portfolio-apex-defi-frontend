import BurstMain from '@/components/Burst/BurstMain';
import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';
import { useChainId } from 'wagmi';

const Burst = () => {
  const activeChainId: ChainId = useChainId();
  const burstFactoryAddress = ADDRESSES.BURST_FACTORY_ADDRESS[activeChainId];

  return <BurstMain burstFactoryAddress={burstFactoryAddress} />;
};

export default Burst;
