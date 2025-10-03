import React from 'react';
import { Box, Typography, Stack, Divider, styled, BoxProps } from '@mui/material';
import { ApexToken, isWrappedToken } from './types';
import PriceImpact from './PriceImpact';

// Styled component for the info container
const InfoContainer = styled(Box)<BoxProps>(({ theme }) => ({
  padding: theme.spacing(1.5),
  borderRadius: '12px',
  backgroundColor: 'transparent',
  border: `1px solid ${theme.palette.primary.main}`,
  marginTop: theme.spacing(1.5),
  marginBottom: theme.spacing(1.5),
}));

// Styled component for individual info rows
export const InfoRow = styled(Stack)(({ theme }) => ({
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: theme.spacing(0.5, 0),
}));

interface SwapInfoBoxProps {
  inputToken: ApexToken | null;
  outputToken: ApexToken | null;
  inputAmount: string;
  outputAmount: string;
  slippagePercentage: number; // e.g., 0.5 for 0.5%
}

const SwapInfoBox: React.FC<SwapInfoBoxProps> = ({
  inputToken,
  outputToken,
  inputAmount,
  outputAmount,
  slippagePercentage,
}) => {
  const isWrapUnwrap =
    inputToken &&
    outputToken &&
    inputToken.address === outputToken.address &&
    inputToken.selectedVersion !== outputToken.selectedVersion;
  // Calculate exchange rate
  const getExchangeRate = () => {
    if (!inputToken || !outputToken || !inputAmount || !outputAmount || parseFloat(inputAmount) <= 0) {
      return '0';
    }

    if (isWrapUnwrap) {
      return '1';
    }

    const rate = parseFloat(outputAmount) / parseFloat(inputAmount);
    return rate.toLocaleString(undefined, {
      maximumFractionDigits: 6,
      minimumFractionDigits: 6,
    });
  };

  // Calculate minimum received amount after slippage
  const getMinimumReceived = () => {
    if (!outputAmount || parseFloat(outputAmount) <= 0) {
      return '0';
    }

    const minimumAmount = parseFloat(outputAmount) * (1 - slippagePercentage / 100);
    return minimumAmount.toLocaleString(undefined, {
      maximumFractionDigits: 6,
      minimumFractionDigits: 6,
    });
  };

  // Don't render the box if we don't have valid data
  if (
    !inputToken ||
    !outputToken ||
    !inputAmount ||
    !outputAmount ||
    parseFloat(inputAmount) <= 0 ||
    parseFloat(outputAmount) <= 0
  ) {
    return null;
  }

  const inputTokenSymbol =
    isWrappedToken(inputToken) && inputToken.selectedVersion === 'erc20'
      ? inputToken.underlyingToken.symbol
      : inputToken.symbol;
  const outputTokenSymbol =
    isWrappedToken(outputToken) && outputToken.selectedVersion === 'erc20'
      ? outputToken.underlyingToken.symbol
      : outputToken.symbol;
  return (
    <InfoContainer>
      {/* Exchange Rate */}
      <InfoRow>
        <Typography variant="body2" color="text.secondary">
          Rate
        </Typography>
        <Typography variant="body2">
          1 {inputTokenSymbol} = {getExchangeRate()} {outputTokenSymbol}
        </Typography>
      </InfoRow>

      {/* Minimum Received */}
      {!isWrapUnwrap && (
        <>
          <InfoRow>
            <Typography variant="body2" color="text.secondary">
              Minimum Received (Slippage {slippagePercentage}%)
            </Typography>
            <Typography variant="body2">
              {getMinimumReceived()} {outputTokenSymbol}
            </Typography>
          </InfoRow>

          {/* Divider before Price Impact */}
          <Divider sx={{ my: 1 }} />

          {/* Price Impact */}
          <PriceImpact
            inputToken={inputToken}
            outputToken={outputToken}
            inputAmount={inputAmount}
            outputAmount={outputAmount}
            showWarningThreshold={2}
            dangerThreshold={5}
          />
        </>
      )}
    </InfoContainer>
  );
};

export default SwapInfoBox;
