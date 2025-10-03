import React, { useState, useMemo, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  LinearProgress,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import StakingCard from './StakingCard';
import { useStakingPoolInfo } from '@/providers/StakingPoolInfoProvider';
import { Address } from 'viem';
import { secondaryColor } from '@/themes/AppThemeProvider';
import { ExpandMore, ExpandLess } from '@mui/icons-material';

const StakingPools = ({ chefAddress }: { chefAddress: Address }) => {
  const [allFarms, setAllFarms] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [showInactivePools, setShowInactivePools] = useState(false);
  const { stakingPoolInfo, isLoading, error } = useStakingPoolInfo();

  // Memoize static values and index calculations
  const priorityTokenAddresses = useMemo(
    () => ({
      xAPEX: '0xEf6bF66474AEaDc5bBD1544bB412396de1B74806' as Address,
      aBTCb: '0xFa42537F5DC50dfb93e75BfF4e3F1d77372D9886' as Address,
      USDC: '0x2E68E2e6C6EB881Efef0C1469DF1de19c15c63b7' as Address,
      USDt: '0xd8876bF945bC6a0c342B4EAbB2Af3cf455A4dA65' as Address,
      WETH: '0xfe8f742abf6E9446A98408A95E2E724AF1214E8A' as Address,
      sAVAX: '0x50572B49Af886c27D7A8756769F794D36f854082' as Address,
      ggAVAX: '0x3810E445a39E24B86B2ecfA9bE68F76BD714215D' as Address,
      AUSD: '0xd4C6BA250bFF38218937422d7aCCf55552916558' as Address,
      PHAR: '0x85DE082075E7102f9dc6CEa4D26d086CfDc2F2A7' as Address,
    }),
    [],
  );

  // Memoize index calculations
  const { aBTCbIndex, xAPEXIndex, USDCIndex, USDtIndex, WETHIndex, sAVAXIndex, ggAVAXIndex, AUSDIndex, PHARIndex } =
    useMemo(
      () => ({
        xAPEXIndex: stakingPoolInfo.findIndex((pool) => pool?.stakeToken === priorityTokenAddresses.xAPEX),
        aBTCbIndex: stakingPoolInfo.findIndex((pool) => pool?.stakeToken === priorityTokenAddresses.aBTCb),
        USDCIndex: stakingPoolInfo.findIndex((pool) => pool?.stakeToken === priorityTokenAddresses.USDC),
        USDtIndex: stakingPoolInfo.findIndex((pool) => pool?.stakeToken === priorityTokenAddresses.USDt),
        WETHIndex: stakingPoolInfo.findIndex((pool) => pool?.stakeToken === priorityTokenAddresses.WETH),
        sAVAXIndex: stakingPoolInfo.findIndex((pool) => pool?.stakeToken === priorityTokenAddresses.sAVAX),
        ggAVAXIndex: stakingPoolInfo.findIndex((pool) => pool?.stakeToken === priorityTokenAddresses.ggAVAX),
        AUSDIndex: stakingPoolInfo.findIndex((pool) => pool?.stakeToken === priorityTokenAddresses.AUSD),
        PHARIndex: stakingPoolInfo.findIndex((pool) => pool?.stakeToken === priorityTokenAddresses.PHAR),
      }),
      [stakingPoolInfo, priorityTokenAddresses],
    );

  // Memoize priority indices
  const priorityIndices = useMemo(
    () => [
      0,
      1,
      xAPEXIndex,
      aBTCbIndex,
      USDCIndex,
      USDtIndex,
      WETHIndex,
      sAVAXIndex,
      ggAVAXIndex,
      AUSDIndex,
      PHARIndex,
    ],
    [xAPEXIndex, aBTCbIndex, USDCIndex, USDtIndex, WETHIndex, sAVAXIndex, ggAVAXIndex, AUSDIndex, PHARIndex],
  );

  // Memoize sorted pools
  const { activePools, inactivePools } = useMemo(() => {
    const sorted = stakingPoolInfo.slice().sort((a, b) => {
      const aIndex = stakingPoolInfo.indexOf(a);
      const bIndex = stakingPoolInfo.indexOf(b);

      const aHasZeroAllocation = a?.allocationPoints === 0n;
      const bHasZeroAllocation = b?.allocationPoints === 0n;

      if (aHasZeroAllocation && !bHasZeroAllocation) return 1;
      if (!aHasZeroAllocation && bHasZeroAllocation) return -1;

      const aPriority = priorityIndices.includes(aIndex) ? priorityIndices.indexOf(aIndex) : Infinity;
      const bPriority = priorityIndices.includes(bIndex) ? priorityIndices.indexOf(bIndex) : Infinity;

      return aPriority - bPriority || aIndex - bIndex;
    });

    return {
      activePools: sorted.filter((a) => a?.allocationPoints !== 0n),
      inactivePools: sorted.filter((a) => a?.allocationPoints === 0n),
    };
  }, [stakingPoolInfo, priorityIndices]);

  // Memoize handlers
  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchText(e.target.value);
  }, []);

  const toggleAllFarms = useCallback(() => {
    setAllFarms((prev) => !prev);
  }, []);

  const toggleInactivePools = useCallback(() => {
    setShowInactivePools((prev) => !prev);
  }, []);

  // Memoize StakingCard render function
  const renderStakingCard = useCallback(
    (pool: (typeof stakingPoolInfo)[0], index: number, isInactive = false) => {
      if (!pool || !pool.stakeToken) return null;

      return (
        <StakingCard
          chefAddress={chefAddress}
          poolInfo={pool}
          staked={!allFarms}
          filterText={searchText}
          key={`${isInactive ? 'inactive-' : ''}${index}`}
        />
      );
    },
    [chefAddress, allFarms, searchText],
  );

  if (error) return <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%' }}>Error fetching staking pools</Box>;

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%' }} justifyContent={'center'}>
      <Grid container spacing={1} justifyContent="center" marginBottom={1}>
        <Grid item xs={12} sm={12} md={12} lg={12}>
          <Card>
            <CardHeader
              title={
                <Stack spacing={1} direction={'column'}>
                  <Typography textAlign="center" fontSize={'36px'} fontWeight={'600'}>
                    Farms
                  </Typography>
                  <Typography textAlign={'center'} fontSize={'20px'} fontWeight={'400'}>
                    Stake tokens to earn APEX and potential bonus rewards for select pools.
                  </Typography>
                </Stack>
              }
            />
            <CardContent>
              <Box
                title="toggle"
                display="flex"
                alignItems="center"
                justifyContent="center"
                sx={{ width: '100%', marginBottom: 1 }}
              >
                <TextField
                  label=""
                  placeholder="Search ..."
                  variant="outlined"
                  value={searchText}
                  onChange={handleSearchChange}
                  sx={{ marginRight: 2, width: '410px' }}
                  helperText="Search by token name, symbol, or address"
                />
                <Typography
                  sx={{
                    cursor: 'pointer',
                    '&:hover': { textDecoration: 'underline', color: 'secondary.main' },
                    color: allFarms ? 'primary.main' : 'text.secondary',
                  }}
                  variant="h6"
                  fontWeight={'bold'}
                  onClick={toggleAllFarms}
                >
                  All Farms
                </Typography>
                <Switch checked={!allFarms} onChange={toggleAllFarms} inputProps={{ 'aria-label': 'controlled' }} />
                <Typography
                  sx={{
                    cursor: 'pointer',
                    '&:hover': { textDecoration: 'underline', color: 'secondary.main' },
                    color: !allFarms ? 'primary.main' : 'text.secondary',
                  }}
                  variant="h6"
                  fontWeight={'bold'}
                  onClick={toggleAllFarms}
                >
                  My Farms
                </Typography>
              </Box>
              <Typography textAlign="center" color={secondaryColor} fontSize={'14px'}>
                APEX rewards may be adjusted or ceased for low-activity pools to align with participation levels.
              </Typography>
              <Typography textAlign="center" color={secondaryColor} fontSize={'14px'}>
                This is to ensure that rewards are distributed fairly and efficiently for active participants.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {!isLoading ? (
        <>
          <Grid container spacing={1}>
            {activePools.map((pool, index) => renderStakingCard(pool, index))}
          </Grid>

          {inactivePools.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Card>
                <CardHeader
                  onClick={toggleInactivePools}
                  sx={{
                    cursor: 'pointer',
                    '&:hover': { bgcolor: 'action.hover' },
                    transition: 'background-color 0.3s',
                  }}
                  title={
                    <Stack direction="row" alignItems="center" spacing={1} justifyContent="center">
                      <Typography variant="h6">Inactive Pools ({inactivePools.length})</Typography>
                      {showInactivePools ? <ExpandLess /> : <ExpandMore />}
                    </Stack>
                  }
                />
                {showInactivePools && (
                  <CardContent>
                    <Grid container spacing={1}>
                      {inactivePools.map((pool, index) => renderStakingCard(pool, index, true))}
                    </Grid>
                  </CardContent>
                )}
              </Card>
            </Box>
          )}
        </>
      ) : (
        <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%', padding: '8px' }}>
          <LinearProgress />
        </Box>
      )}
    </Box>
  );
};

// Memoize the entire component if its props rarely change
export default React.memo(StakingPools);
