import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';
import { toDisplay } from '@/functions/toDisplayValue';
import useGetAmountOut from '@/hooks/Core/useGetAmountOut';
import { AccountBalanceWalletTwoTone } from '@mui/icons-material';
import { Box, InputAdornment, Skeleton, TextField, Typography } from '@mui/material';
import React, { useEffect } from 'react';
import { Address, formatEther, parseUnits } from 'viem';
import TokenLogo from '@/components/Custom/TokenLogo';
import { useTokenBalance } from '@/providers/TokenBalanceProvider';
import { Reserves } from '@/config/types';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

export type SwapInputToProps = {
  tokenAddress: Address;
  isNative: boolean;
  reserves: Reserves;
  inputAmount?: string;
  onAmountOutChanged?: (amount: string) => void;
};

const SwapInputTokenTo: React.FC<SwapInputToProps> = ({
  tokenAddress,
  isNative,
  reserves,
  inputAmount,
  onAmountOutChanged,
}) => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const nativeAddress = ADDRESSES.WNATIVE_ADDRESS[activeChainId];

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

  const [amountOut, amountOutError] = useGetAmountOut(
    tokenAddress,
    inputAmount ? parseUnits(inputAmount, 18) : 0n,
    isNative ? reserves?.tokenReserve ?? 0n : reserves?.nativeReserve ?? 0n,
    isNative ? reserves?.nativeReserve ?? 0n : reserves?.tokenReserve ?? 0n,
  );

  const tokenBalanceValue = account.isConnected ? (!isNative ? balance : nativeBalance) : 0n;
  const tokenBalanceSymbol = !isNative ? tokenSymbol : nativeSymbol;
  const tokenBalanceLoading = !isNative ? isTokenBalanceLoading : nativeIsLoading;

  useEffect(() => {
    if (amountOutError) {
      console.error('Error fetching amount out:', amountOutError);
    } else {
      onAmountOutChanged?.(formatEther(amountOut ?? 0n));
    }
  }, [amountOut]);

  const textValue = () => {
    if (!inputAmount) {
      return '';
    } else if (inputAmount === '0') {
      return '0';
    } else if (amountOut) {
      return formatEther(amountOut);
    } else {
      return '';
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <TextField
        label=""
        variant="outlined"
        value={textValue()}
        fullWidth
        placeholder="0.0"
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <TokenLogo tokenAddress={isNative ? nativeAddress : tokenAddress} alt={'token logo'} />
              <Typography variant="body1" color={'text.primary'}>
                {tokenBalanceSymbol}
              </Typography>
            </InputAdornment>
          ),
          readOnly: true,
        }}
      />
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
        <AccountBalanceWalletTwoTone color="primary" sx={{ marginRight: 1 }} />
        {tokenBalanceLoading ? (
          <Skeleton width={'50px'} />
        ) : (
          <Typography variant="body2">{toDisplay(tokenBalanceValue ?? 0n)}</Typography>
        )}
      </Box>
    </Box>
  );
};

export default SwapInputTokenTo;
