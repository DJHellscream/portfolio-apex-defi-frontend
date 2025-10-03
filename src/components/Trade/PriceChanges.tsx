import React from 'react';
import { Address } from 'viem';
import { InfoBox } from '@/config/types';
import { Divider, Stack, Typography, Skeleton } from '@mui/material';
import { numberToShortScale } from '@/functions/toDisplayValue';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { useTokenAnalytics } from '@/hooks/Supabase/useTokenAnalytics';

interface PriceChangesProps {
  tokenAddress?: Address;
}

const PriceChanges: React.FC<PriceChangesProps> = ({ tokenAddress }) => {
  const account = useActiveWalletContext();

  // ✅ Use shared hook with 5m intervals and 30s refresh
  const analytics = useTokenAnalytics(tokenAddress, account.chainId, {
    include5Minute: true,
    refreshInterval: 30000, // 30 seconds
  });

  const getTextColor = (value: number): string => {
    if (value > 0) return 'success.main';
    if (value < 0) return 'error.main';
    return 'text.secondary';
  };

  const renderContent = (content: React.ReactNode) => {
    return analytics.isLoading ? <Skeleton width="100%" /> : content;
  };

  return (
    <>
      <Divider />
      <Stack direction={'row'} spacing={0}>
        <InfoBox sx={{ borderRadius: '4px 0px 0px 0px' }}>
          <Typography variant="body3" color="text.secondary">
            5M
          </Typography>
          <Typography variant="body2" color={getTextColor(analytics.priceChanges['5m'] || 0)}>
            {renderContent(`${(analytics.priceChanges['5m'] || 0).toFixed(2)}%`)}
          </Typography>
        </InfoBox>
        <InfoBox sx={{ borderLeft: 'none', borderRadius: '0' }}>
          <Typography variant="body3" color="text.secondary">
            1H
          </Typography>
          <Typography variant="body2" color={getTextColor(analytics.priceChanges['1H'])}>
            {renderContent(`${analytics.priceChanges['1H'].toFixed(2)}%`)}
          </Typography>
        </InfoBox>
        <InfoBox sx={{ borderLeft: 'none', borderRadius: '0' }}>
          <Typography variant="body3" color="text.secondary">
            4H
          </Typography>
          <Typography variant="body2" color={getTextColor(analytics.priceChanges['4H'])}>
            {renderContent(`${analytics.priceChanges['4H'].toFixed(2)}%`)}
          </Typography>
        </InfoBox>
        <InfoBox sx={{ borderLeft: 'none', borderRadius: '0px 4px 0px 0px' }}>
          <Typography variant="body3" color="text.secondary">
            24H
          </Typography>
          <Typography variant="body2" color={getTextColor(analytics.priceChanges['24H'])}>
            {renderContent(`${analytics.priceChanges['24H'].toFixed(2)}%`)}
          </Typography>
        </InfoBox>
      </Stack>
      <Stack direction={'row'} spacing={0} sx={{ marginTop: '0px !important' }}>
        <InfoBox sx={{ borderRadius: '0px 0px 0px 4px', borderTop: 'none' }}>
          <Typography variant="body3" color="text.secondary">
            TXNS (24H)
          </Typography>
          <Typography variant="body2">{renderContent(analytics.transactions24h)}</Typography>
        </InfoBox>
        <InfoBox sx={{ borderLeft: 'none', borderRadius: '0', borderTop: 'none' }}>
          <Typography variant="body3" color="text.secondary">
            Volume (24H)
          </Typography>
          <Typography variant="body2">{renderContent(`$${numberToShortScale(analytics.volume24h)}`)}</Typography>
        </InfoBox>
        <InfoBox sx={{ borderLeft: 'none', borderRadius: '0px 0px 4px 0px', borderTop: 'none' }}>
          <Typography variant="body3" color="text.secondary">
            MAKERS
          </Typography>
          <Typography variant="body2">{renderContent(analytics.uniqueTraders24h)}</Typography>
        </InfoBox>
      </Stack>
    </>
  );
};

export default PriceChanges;
