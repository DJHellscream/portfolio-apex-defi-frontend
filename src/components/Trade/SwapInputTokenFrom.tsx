import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';
import { toDisplay } from '@/functions/toDisplayValue';
import { AccountBalanceWalletTwoTone } from '@mui/icons-material';
import { Box, InputAdornment, Skeleton, TextField, Typography } from '@mui/material';
import React, { useCallback, useState } from 'react';
import { Address, formatEther } from 'viem';
import TokenLogo from '@/components/Custom/TokenLogo';
import { useTokenBalance } from '@/providers/TokenBalanceProvider';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

export type SwapInputFromProps = {
  onInputChanged?: (amount: string) => void;
  tokenAddress?: Address | null;
  readOnly?: boolean;
};

const SwapInputTokenFrom: React.FC<SwapInputFromProps> = ({ onInputChanged, tokenAddress, readOnly }) => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const nativeAddress = ADDRESSES.WNATIVE_ADDRESS[activeChainId];
  const [inputAmount, setInputAmount] = useState<string>('');

  const {
    balance,
    symbol: tokenSymbol,
    isLoading: isTokenBalanceLoading,
    error,
    nativeBalance,
    nativeSymbol,
    nativeIsLoading,
    nativeError,
  } = useTokenBalance();

  const handleOnInputChanged = useCallback(
    (amount: string) => {
      setInputAmount(amount);
      onInputChanged?.(amount);
    },
    [onInputChanged],
  );

  const handleBalanceClick = (balance: bigint) => {
    const formattedBalance = formatEther(balance);
    handleOnInputChanged(formattedBalance);
  };

  const tokenBalanceValue = account.isConnected ? (tokenAddress ? balance : nativeBalance) : 0n;
  const tokenBalanceSymbol = tokenAddress ? tokenSymbol : nativeSymbol;
  const tokenBalanceError = tokenAddress ? error : nativeError;
  const tokenBalanceLoading = tokenAddress ? isTokenBalanceLoading : nativeIsLoading;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <TextField
        label=""
        variant="outlined"
        value={inputAmount}
        fullWidth
        placeholder="0.0"
        onChange={(event) => {
          // Use a regex to check if the input value is numeric or contains only a single decimal point
          const value = event.target.value;
          if (value === '' || value === '0' || /^\d*\.?\d*$/.test(value)) {
            handleOnInputChanged(value);
          }
        }}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <TokenLogo tokenAddress={tokenAddress ?? nativeAddress} alt="token logo" />
              <Typography variant="body1" color={'text.primary'}>
                {tokenBalanceSymbol}
              </Typography>
            </InputAdornment>
          ),
          readOnly: readOnly,
        }}
      />
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
        <AccountBalanceWalletTwoTone color="primary" sx={{ marginRight: 1 }} />
        {tokenBalanceLoading ? (
          <Skeleton width={'50px'} />
        ) : (
          <Typography
            sx={{
              cursor: 'pointer',
              '&:hover': { textDecoration: 'underline', color: 'primary.main' },
              color: 'text.primary',
            }}
            variant="body2"
            onClick={() => handleBalanceClick(tokenBalanceValue ?? 0n)}
          >
            {toDisplay(tokenBalanceValue ?? 0n)}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default SwapInputTokenFrom;
