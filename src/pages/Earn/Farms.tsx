import ApexVault from '@/components/Earn/ApexVault';
import StakingPools from '@/components/Earn/StakingPools';
import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';
import { StakingPoolInfoProvider } from '@/providers/StakingPoolInfoProvider';
import { TokenBalanceProvider } from '@/providers/TokenBalanceProvider';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { useChainId } from 'wagmi';

const Farms = () => {
  const activeChainId: ChainId = useChainId();
  const chefAddress = ADDRESSES.BIFKNCHEFV2_ADDRESS[activeChainId];
  const xAPEXAddress = ADDRESSES.xAPEX_ADDRESS[activeChainId];
  const [selection, setSelection] = useState<'farms' | 'xAPEX'>('xAPEX');

  function handleSelectionChange(selection: 'farms' | 'xAPEX') {
    setSelection(selection);
  }

  if (activeChainId !== ChainId.AVALANCHE && activeChainId !== ChainId.AVALANCHE_FUJI) {
    return (
      <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%', padding: '0px' }}>
        <Typography variant="h1" color="primary.main" textAlign={'center'}>
          Farms are currently only available on Avalanche.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%', padding: '0px' }}>
      <Stack direction="column" justifyContent="center" spacing={1}>
        <Stack direction="row" justifyContent="center" spacing={1}>
          <Button
            sx={{ textTransform: 'none' }}
            onClick={() => handleSelectionChange('xAPEX')}
            variant="contained"
            color="primary"
          >
            xAPEX
          </Button>
          <Button onClick={() => handleSelectionChange('farms')} variant="contained" color="primary">
            FARMS
          </Button>
        </Stack>
        {selection === 'xAPEX' ? (
          <Box justifyContent={'center'}>
            <TokenBalanceProvider tokenAddress={xAPEXAddress}>
              <ApexVault />
            </TokenBalanceProvider>
          </Box>
        ) : (
          <Box justifyContent={'center'}>
            <StakingPoolInfoProvider chefAddress={chefAddress}>
              <StakingPools chefAddress={chefAddress} />
            </StakingPoolInfoProvider>
          </Box>
        )}
      </Stack>
    </Box>
  );
};

export default Farms;
