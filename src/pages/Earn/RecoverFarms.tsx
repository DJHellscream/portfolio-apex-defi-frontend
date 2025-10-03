import RecoverStakingPools from '@/components/Earn/RecoverStakingPools';
import { StakingPoolInfoProvider } from '@/providers/StakingPoolInfoProvider';
import { Box } from '@mui/material';

const RecoverFarms = () => {
  const chefAddress = '0x317828cBE7AC8707743BaE02A2bAB8219AEa4573';

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%', padding: '8px' }} justifyContent={'center'}>
      <StakingPoolInfoProvider chefAddress={chefAddress}>
        <RecoverStakingPools chefAddress={chefAddress} />
      </StakingPoolInfoProvider>
    </Box>
  );
};

export default RecoverFarms;
