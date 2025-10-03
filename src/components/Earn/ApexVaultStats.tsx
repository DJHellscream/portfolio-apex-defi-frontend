import React from 'react';
import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';
import { InfoBox } from '@/config/types';
import { calculatePriceUSD } from '@/functions/calculateTokenMetrics';
import { numberToShortScale } from '@/functions/toDisplayValue';
import useGetPriceInUSD from '@/hooks/Core/useGetPriceInUSD';
import useGetReserves from '@/hooks/Core/useGetReserves';
import useGetTotalAssets from '@/hooks/xAPEX/useGetTotalAssets';
import useGetTotalSupply from '@/hooks/xAPEX/useGetTotalSupply';
import useGetVaultAPR from '@/hooks/xAPEX/useGetVaultAPR';
// import useGetVaultRewards from '@/hooks/xAPEX/useGetVaultRewards';
import usePreviewRedeem from '@/hooks/xAPEX/usePreviewRedeem';
import { secondaryColor } from '@/themes/AppThemeProvider';
import { InfoOutlined } from '@mui/icons-material';
import { ClickAwayListener, IconButton, Skeleton, Stack, Tooltip, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { formatEther, parseEther } from 'viem';
import { useChainId } from 'wagmi';

interface ApexVaultStatsProps {
  xAPEXBalance: bigint | undefined;
}

// Calculate startTime as 30 days ago
const START_TIME = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

const ApexVaultStats: React.FC<ApexVaultStatsProps> = ({ xAPEXBalance }) => {
  const activeChainId: ChainId = useChainId();
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const apexAddress = ADDRESSES.APEX_ADDRESS[activeChainId];

  const [priceUSD] = useGetPriceInUSD(false);
  const [reserves] = useGetReserves(apexAddress);

  const apexPriceUSD = useMemo(
    () => calculatePriceUSD(reserves ? { reserves: reserves } : null, priceUSD),
    [reserves, priceUSD],
  );

  const [userApexBalance, isLoadingUserApexBalance] = usePreviewRedeem(xAPEXBalance ?? 0n);
  const [ratio, isLoadingRatio] = usePreviewRedeem(parseEther('1'));
  const [vaultApr, isLoadingVaultApr] = useGetVaultAPR(START_TIME);
  // const [vaultRewards, isLoadingVaultRewards] = useGetVaultRewards();
  const [assets, isLoadingAssets] = useGetTotalAssets();
  const [supply, isLoadingSupply] = useGetTotalSupply();

  const formattedApexRatio = Number(formatEther(ratio ?? 0n));

  const poolAPR = () => {
    return vaultApr?.apr ?? 0;
  };

  const userApexBalanceUSD = () => {
    return (Number(formatEther(userApexBalance ?? 0n)) * Number(apexPriceUSD)).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const userApexBalanceFormatted = () => {
    return Number(formatEther(userApexBalance ?? 0n)).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const totalVaultRewards = () => {
    return ((formattedApexRatio - 1) * Number(formatEther(supply ?? 0n))).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    // return vaultRewards?.totalRewardedApex ?? 0;
  };

  const TVL = () => {
    const totalAssets = formatEther(assets ?? 0n);
    return Number(totalAssets) * Number(apexPriceUSD);
  };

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

  const isLoading =
    isLoadingRatio || isLoadingVaultApr || isLoadingAssets || isLoadingSupply || isLoadingUserApexBalance;

  const renderContent = (content: React.ReactNode) => {
    return isLoading ? <Skeleton width="100%" /> : content;
  };

  const aprInfoBoxStyle = poolAPR() > 0 ? { border: '1px solid rgba(0, 255, 0, 0.7)', color: 'green' } : {};
  const aprText = poolAPR() > 0 ? 'green' : 'text.secondary';
  const infoBoxTypographyVariant = 'body1';

  return (
    <>
      <Stack spacing={1} direction={'row'}>
        <Tooltip
          title={
            <Stack>
              <Typography variant="body1" color="primary.main">
                {'APEX: '}
                {renderContent(numberToShortScale(Number(formatEther(assets ?? 0n))))}
              </Typography>
              <Typography variant="body1">{'$' + TVL().toLocaleString()}</Typography>
            </Stack>
          }
        >
          <InfoBox>
            <Typography variant={infoBoxTypographyVariant} color="text.secondary">
              TVL
            </Typography>
            <Typography variant={infoBoxTypographyVariant}>${renderContent(numberToShortScale(TVL()))}</Typography>
          </InfoBox>
        </Tooltip>
        <ClickAwayListener onClickAway={handleTooltipClose}>
          <Tooltip
            title={
              <Stack spacing={1} direction={'column'}>
                <Stack spacing={1} direction={'row'}>
                  <Typography variant="body1" color="primary.main">
                    APR (30D):
                  </Typography>
                  <Typography variant="body1">{poolAPR().toLocaleString() + '%'}</Typography>
                </Stack>
                <Typography variant="subtitle2" color={secondaryColor}>
                  The APR displays an annualized return that is forecasted based on the APEX distributed over the
                  previous thirty (30) days.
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
                  APR (30D)
                </Typography>
                <IconButton size="small" onClick={handleToolTip}>
                  <InfoOutlined sx={{ color: 'text.secondary', fontSize: 'small' }} />
                </IconButton>
              </Stack>
              <Typography variant={infoBoxTypographyVariant} fontWeight={'bold'}>
                {renderContent(numberToShortScale(poolAPR()) + '%')}
              </Typography>
            </InfoBox>
          </Tooltip>
        </ClickAwayListener>
      </Stack>

      <Stack spacing={1} direction={'row'}>
        <InfoBox>
          <Typography variant={infoBoxTypographyVariant} color="text.secondary">
            Ratio
          </Typography>
          <Typography variant={infoBoxTypographyVariant}>
            {renderContent(
              formattedApexRatio.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 8 }),
            )}
          </Typography>
        </InfoBox>

        <InfoBox>
          <Typography variant={infoBoxTypographyVariant} color="text.secondary">
            APEX Distributed
          </Typography>
          <Typography variant={infoBoxTypographyVariant}>{renderContent(totalVaultRewards())}</Typography>
        </InfoBox>
      </Stack>
      <InfoBox>
        <Typography variant={infoBoxTypographyVariant} color="text.secondary">
          Your Stake
        </Typography>
        <Stack direction={'row'} spacing={0.5} justifyContent={'center'}>
          <Typography variant={infoBoxTypographyVariant}>{renderContent(userApexBalanceFormatted())}</Typography>
          <Typography variant={infoBoxTypographyVariant} color="text.secondary">
            {renderContent('(' + '$' + userApexBalanceUSD() + ')')}
          </Typography>
          <Typography variant="body1">{'APEX'}</Typography>
        </Stack>
      </InfoBox>
    </>
  );
};

export default ApexVaultStats;
