import AnalyticsBase from '@/components/Analytics/AnalyticsBase';
import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';
import { BurstFactoryAnalyticsProvider } from '@/providers/BurstFactoryAnalyticsProvider';
import { StakingPoolAnalyticsProvider } from '@/providers/StakingPoolAnalyticsProvider';
import { useChainId } from 'wagmi';

const Analytics = () => {
  const activeChainId: ChainId = useChainId();

  return (
    <StakingPoolAnalyticsProvider chefAddress={ADDRESSES.BIFKNCHEFV2_ADDRESS[activeChainId]}>
      <BurstFactoryAnalyticsProvider>
        <AnalyticsBase />
      </BurstFactoryAnalyticsProvider>
    </StakingPoolAnalyticsProvider>
  );
};

export default Analytics;
