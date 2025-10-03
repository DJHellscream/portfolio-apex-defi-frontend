import React, { useEffect } from 'react';
import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';
import { InfoBox } from '@/config/types';
import { calculatePriceUSD } from '@/functions/calculateTokenMetrics';
import { bigIntToShortScale, numberToShortScale } from '@/functions/toDisplayValue';
import useGetPriceInUSD from '@/hooks/Core/useGetPriceInUSD';
import useGetReserves from '@/hooks/Core/useGetReserves';
import usePreviewRedeem from '@/hooks/xAPEX/usePreviewRedeem';
import { InfoOutlined } from '@mui/icons-material';
import {
  ClickAwayListener,
  IconButton,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useMemo, useState } from 'react';
import { formatEther } from 'viem';
import { useChainId } from 'wagmi';
import useGetVaultStakingTotalStaked from '@/hooks/xAPEX/useGetVaultStakingTotalStaked';
import useGetVaultStakingTotalAvaxRewarded from '@/hooks/xAPEX/useGetVaultStakingTotalAvaxRewarded';
import useGetVaultStakingStartTime from '@/hooks/xAPEX/useGetVaultStakingStartTime';

interface ApexRevenueStatsProps {
  pendingRewards: bigint | undefined;
  stakedAmount: bigint | undefined;
  isLoading: boolean;
}

const ApexRevenueStats: React.FC<ApexRevenueStatsProps> = ({ pendingRewards, stakedAmount, isLoading }) => {
  const activeChainId: ChainId = useChainId();
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const apexAddress = ADDRESSES.APEX_ADDRESS[activeChainId];
  const theme = useTheme();
  const secondaryColor = theme.palette.secondary.main;
  const isMobile = useMediaQuery(theme.breakpoints.down(1440));

  const [poolAPR, setPoolAPR] = useState<number>(0);
  const [TVL, setTVL] = useState<number>(0);

  const [avaxPriceUSD] = useGetPriceInUSD(false);
  const [reserves] = useGetReserves(apexAddress);
  const [totalStaked, isLoadingTotalStaked] = useGetVaultStakingTotalStaked();
  const [totalAvaxRewarded, isLoadingTotalAvaxRewarded] = useGetVaultStakingTotalAvaxRewarded();
  const [startTime, isLoadingStartTime] = useGetVaultStakingStartTime();
  const [stakedApex, isLoadingStakedApex] = usePreviewRedeem(totalStaked ?? 0n);
  const [stakedAmountAsApex, isLoadingStakedAmountAsApex] = usePreviewRedeem(stakedAmount ?? 0n);

  const apexPriceUSD = useMemo(
    () => calculatePriceUSD(reserves ? { reserves: reserves } : null, avaxPriceUSD),
    [reserves, avaxPriceUSD],
  );

  const totalRewarded = () => {
    return Number(formatEther(totalAvaxRewarded ?? 0n));
  };

  const pendingRewardsUSD = () =>
    (Number(avaxPriceUSD) * Number(formatEther(pendingRewards ?? 0n))).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const stakedAmountFormatted = () => {
    return Number(formatEther(stakedAmount ?? 0n)).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const stakedAmountAsApexUSD = () =>
    (Number(apexPriceUSD) * Number(formatEther(stakedAmountAsApex ?? 0n))).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  useEffect(() => {
    if (!stakedApex || !apexPriceUSD) setTVL(0);

    setTVL(Number(formatEther(stakedApex ?? 0n)) * Number(apexPriceUSD));
  }, [stakedApex, apexPriceUSD]);

  useEffect(() => {
    if (!apexPriceUSD || !avaxPriceUSD || !totalStaked || !totalAvaxRewarded || !startTime) {
      setPoolAPR(0);
    }

    // Convert total AVAX rewards to USD
    const totalRewardsUSD = Number(formatEther(totalAvaxRewarded ?? 0n)) * Number(avaxPriceUSD);

    // Calculate elapsed time in days
    const elapsedTime = Math.max(Date.now() / 1000 - Number(startTime), 1); // Seconds
    const elapsedDays = elapsedTime / (24 * 60 * 60);

    // Calculate annualized rewards
    const annualizedRewardsUSD = (totalRewardsUSD / elapsedDays) * 365;
    // Calculate APR
    setPoolAPR(TVL > 0 ? (annualizedRewardsUSD / TVL) * 100 : 0);
  }, [apexPriceUSD, avaxPriceUSD, totalStaked, totalAvaxRewarded, startTime, TVL]);

  const handleTooltipOpen = () => {
    setTooltipOpen(true);
  };

  const handleTooltipClose = () => {
    setTooltipOpen(false);
  };

  const handleToolTip = () => {
    if (tooltipOpen) {
      handleTooltipClose();
    } else {
      handleTooltipOpen();
    }
  };

  isLoading =
    isLoading ||
    isLoadingTotalStaked ||
    isLoadingStakedApex ||
    isLoadingTotalAvaxRewarded ||
    isLoadingStartTime ||
    isLoadingStakedAmountAsApex ||
    isLoadingStakedApex;

  const renderContent = (content: React.ReactNode) => {
    return isLoading ? <Skeleton width="100%" /> : content;
  };

  const aprInfoBoxStyle = poolAPR > 0 ? { border: '1px solid rgba(0, 255, 0, 0.7)', color: 'green' } : {};
  const aprText = poolAPR > 0 ? 'green' : 'text.secondary';
  const infoBoxTypographyVariant = 'body1';
  pendingRewards = pendingRewards ?? 0n;
  stakedAmount = stakedAmount ?? 0n;
  const hasPendingRewards = pendingRewards > 0n;
  const pendingRewardsStyle = hasPendingRewards
    ? {
        border: '1px solid rgba(0, 255, 0, 0.7)',
      }
    : {};

  return (
    <>
      <Stack spacing={1} direction={'row'}>
        <Tooltip
          title={
            <Stack>
              <Typography variant="body1" color="secondary.main">
                {'xAPEX: '}
                {renderContent(numberToShortScale(Number(formatEther(totalStaked ?? 0n))))}
              </Typography>
              <Typography variant="body1">{'$' + TVL.toLocaleString()}</Typography>
            </Stack>
          }
        >
          <InfoBox>
            <Typography variant={infoBoxTypographyVariant} color="text.secondary">
              TVL
            </Typography>
            <Typography variant={infoBoxTypographyVariant}>{renderContent('$' + numberToShortScale(TVL))}</Typography>
          </InfoBox>
        </Tooltip>
        <ClickAwayListener onClickAway={handleTooltipClose}>
          <Tooltip
            title={
              <Stack spacing={1} direction={'column'}>
                <Stack spacing={1} direction={'row'}>
                  <Typography variant="body1" color="primary.main">
                    APR
                  </Typography>
                  <Typography variant="body1">{poolAPR.toLocaleString() + '%'}</Typography>
                </Stack>
                <Typography variant="subtitle2" color={secondaryColor}>
                  The APR displays an annualized return that is forecasted based on the AVAX distributed since the pool
                  start time.
                </Typography>
              </Stack>
            }
            open={tooltipOpen}
            onClose={handleTooltipClose}
            onMouseEnter={handleTooltipOpen}
            onMouseLeave={handleTooltipClose}
            disableFocusListener
            disableTouchListener
          >
            <InfoBox sx={aprInfoBoxStyle}>
              <Stack direction={'row'} spacing={0} alignItems={'center'}>
                <Typography variant={infoBoxTypographyVariant} fontWeight={'bold'} color={aprText}>
                  APR
                </Typography>
                <IconButton size="small" onClick={handleToolTip}>
                  <InfoOutlined sx={{ color: 'text.secondary', fontSize: 'small' }} />
                </IconButton>
              </Stack>
              <Typography variant={infoBoxTypographyVariant} fontWeight={'bold'}>
                {renderContent(numberToShortScale(poolAPR) + '%')}
              </Typography>
            </InfoBox>
          </Tooltip>
        </ClickAwayListener>
        <InfoBox>
          <Stack direction={'row'} spacing={0} alignItems={'center'}>
            <Typography variant={infoBoxTypographyVariant} color="text.secondary">
              AVAX Distributed
            </Typography>
          </Stack>
          <Typography variant={infoBoxTypographyVariant}>
            {renderContent(numberToShortScale(totalRewarded()))}
          </Typography>
        </InfoBox>
      </Stack>
      <InfoBox>
        <Typography variant={infoBoxTypographyVariant} color="text.secondary">
          My Deposit
        </Typography>
        <Stack direction={'row'} spacing={0.5} justifyContent={'center'} flexWrap="wrap">
          <Typography variant="body1">{renderContent(stakedAmountFormatted())}</Typography>
          <Typography variant={infoBoxTypographyVariant} color="text.secondary">
            {renderContent('(' + '$' + stakedAmountAsApexUSD() + ')')}
          </Typography>
          <Typography variant="body1">{' xAPEX'}</Typography>
        </Stack>
      </InfoBox>

      <Stack spacing={1} direction={'row'}>
        <InfoBox sx={pendingRewardsStyle}>
          <Typography variant={infoBoxTypographyVariant} color={'text.secondary'}>
            Pending Rewards
          </Typography>
          <Stack direction={'row'} spacing={0.5} justifyContent={'center'} flexWrap="wrap">
            <Typography variant="body1">{renderContent(bigIntToShortScale(pendingRewards))}</Typography>
            <Typography variant={infoBoxTypographyVariant} color="text.secondary">
              {renderContent('(' + '$' + pendingRewardsUSD() + ')')}
            </Typography>
            <Typography variant="body1">{`AVAX`}</Typography>
          </Stack>
        </InfoBox>
      </Stack>
    </>
  );
};

export default ApexRevenueStats;
