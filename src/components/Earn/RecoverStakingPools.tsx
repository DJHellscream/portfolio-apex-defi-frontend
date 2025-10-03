import React, { useState } from 'react';
import { Box, Card, CardContent, CardHeader, Grid, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import StakingCard from './StakingCard';
import { useStakingPoolInfo } from '@/providers/StakingPoolInfoProvider';
import { Address } from 'viem';

const RecoverStakingPools = ({ chefAddress }: { chefAddress: Address }) => {
  const [allFarms, setAllFarms] = useState(true);
  const [searchText, setSearchText] = useState('');
  const { stakingPoolInfo, isLoading, error } = useStakingPoolInfo();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down(1440));

  const width = isMobile ? '100%' : '80%';

  if (isLoading) return <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%', padding: '8px' }}>Loading...</Box>;
  else if (error)
    return <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%', padding: '8px' }}>Error fetching staking pools</Box>;

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: width, padding: '8px' }} justifyContent={'center'}>
      <Grid container spacing={1} justifyContent="center" marginBottom={1}>
        <Grid item xs={12} sm={12} md={12} lg={12}>
          <Card>
            <CardHeader
              title={
                <Stack spacing={1} direction={'column'}>
                  <Typography textAlign="center" fontSize={'36px'} fontWeight={'600'}>
                    Unstake from previous farms
                  </Typography>
                </Stack>
              }
            />
            <CardContent>
              <Stack spacing={1} direction={'column'}>
                <Typography variant="h1" color="yellow" textAlign={'center'}>
                  We apologize for any inconvenience. You can unstake from previous farms here.
                </Typography>
                <Typography variant="h1" color="yellow" textAlign={'center'}>
                  The new staking pools are available on the Earn page.
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={1}>
        {stakingPoolInfo.map(
          (pool, index) =>
            pool &&
            pool.stakeToken && (
              <StakingCard
                chefAddress={chefAddress}
                poolInfo={pool}
                staked={!allFarms}
                filterText={searchText}
                key={index}
              />
            ),
        )}
      </Grid>
    </Box>
  );
};

export default RecoverStakingPools;
