import React, { useState, useEffect } from 'react';
import { Stack, Typography, styled, StackProps } from '@mui/material';
import { WarningRounded } from '@mui/icons-material';
import { ApexToken } from './types';

// Styled component for our enhanced info row
const InfoRow = styled(Stack)<StackProps & { severity?: 'normal' | 'warning' | 'danger' }>(
  ({ theme, severity = 'normal' }) => ({
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: severity !== 'normal' ? theme.shape.borderRadius : 0,
    backgroundColor:
      severity === 'danger'
        ? theme.palette.error.main
        : severity === 'warning'
          ? theme.palette.secondary.main
          : 'transparent',
    padding: severity !== 'normal' ? theme.spacing(1, 1.5) : theme.spacing(0.5, 0),
    color: severity !== 'normal' ? theme.palette.common.white : 'inherit',
  }),
);

interface PriceImpactProps {
  inputToken: ApexToken | null;
  outputToken: ApexToken | null;
  inputAmount: string;
  outputAmount: string;
  showWarningThreshold?: number; // Threshold for showing warning (absolute value)
  dangerThreshold?: number; // Threshold for showing danger color (absolute value)
}

const PriceImpact: React.FC<PriceImpactProps> = ({
  inputToken,
  outputToken,
  inputAmount,
  outputAmount,
  showWarningThreshold = 2, // Default to 2%
  dangerThreshold = 5, // Default to 5%
}) => {
  const [priceImpact, setPriceImpact] = useState<number>(0);

  // Calculate price impact whenever inputs change
  useEffect(() => {
    if (
      !inputToken ||
      !outputToken ||
      !inputAmount ||
      !outputAmount ||
      parseFloat(inputAmount) <= 0 ||
      parseFloat(outputAmount) <= 0
    ) {
      setPriceImpact(0);
      return;
    }

    try {
      // Get input amount in USD
      const inputValueUSD = parseFloat(inputAmount) * (inputToken.pricePerTokenInUSD || 0);

      // Get output amount in USD
      const outputValueUSD = parseFloat(outputAmount) * (outputToken.pricePerTokenInUSD || 0);

      // Skip if either price is missing
      if (!inputValueUSD || !outputValueUSD) {
        setPriceImpact(0);
        return;
      }

      // Calculate price impact as percentage difference
      const impact = ((outputValueUSD - inputValueUSD) / inputValueUSD) * 100;
      setPriceImpact(impact);
    } catch (error) {
      console.error('Error calculating price impact:', error);
      setPriceImpact(0);
    }
  }, [inputToken, outputToken, outputAmount]);

  // Format the price impact for display
  const formattedImpact = priceImpact.toFixed(2);
  const impactDirection = priceImpact > 0 ? '+' : '';
  const absImpact = Math.abs(priceImpact);

  // Determine severity based on impact
  const getSeverity = () => {
    if (absImpact >= dangerThreshold) return 'danger';
    if (absImpact >= showWarningThreshold) return 'warning';
    return 'normal';
  };

  // Determine text color when not in warning mode
  const getTextColor = () => {
    if (absImpact >= dangerThreshold) return 'error.main';
    if (absImpact >= showWarningThreshold) return 'warning.main';
    return 'text.primary';
  };

  const severity = getSeverity();

  return (
    <InfoRow severity={severity}>
      {/* Label side */}
      <Stack direction="row" spacing={1} alignItems="center">
        <Typography variant="body2" color={severity !== 'normal' ? 'inherit' : 'text.secondary'}>
          Price Impact
        </Typography>
        {severity !== 'normal' && <WarningRounded fontSize="small" />}
      </Stack>

      {/* Value side */}
      <Typography variant="body2" color={severity !== 'normal' ? 'inherit' : getTextColor()}>
        {impactDirection}
        {formattedImpact}%
      </Typography>
    </InfoRow>
  );
};

export default PriceImpact;
