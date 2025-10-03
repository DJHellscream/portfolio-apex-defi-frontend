import React from 'react';
import { toDisplay } from '@/functions/toDisplayValue';
import { AccountBalanceWalletTwoTone } from '@mui/icons-material';
import { TextField, InputAdornment, Typography, Box, Skeleton } from '@mui/material';
import TokenLogo from '../Custom/TokenLogo';
import { ApexConverterToProps } from './ApexConverter';
import { formatEther, parseEther } from 'viem';
import usePreviewRedeem from '@/hooks/xAPEX/usePreviewRedeem';

const ApexConverterRedeem: React.FC<ApexConverterToProps> = ({
  inputAmount,
  tokenAddress,
  tokenSymbol,
  tokenBalance,
  tokenBalanceLoading,
}) => {
  // Use a hook to get the previewDeposit return amount
  // If deposit previewDeposit
  // if deposit is false previewWithdraw
  const [amount, ,] = usePreviewRedeem(parseEther(inputAmount));

  return (
    <>
      <TextField
        label={''}
        placeholder="0.0"
        variant="outlined"
        value={amount ? formatEther(amount) : ''}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <TokenLogo tokenAddress={tokenAddress} alt="token logo" />
              <Typography variant="body1" color={'text.primary'}>
                {tokenSymbol ?? ''}
              </Typography>
            </InputAdornment>
          ),
          readOnly: true,
        }}
        fullWidth
      />
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
        <AccountBalanceWalletTwoTone color="primary" sx={{ marginRight: 1 }} />
        {tokenBalanceLoading ? (
          <Skeleton width={'50px'} />
        ) : (
          <Typography variant="body2">{toDisplay(tokenBalance ?? 0n)}</Typography>
        )}
      </Box>
    </>
  );
};

export default ApexConverterRedeem;
