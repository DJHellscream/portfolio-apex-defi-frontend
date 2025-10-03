import React, { useRef, useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  ToggleButton,
  ToggleButtonGroup,
  TextField,
  Button,
  Stack,
  InputAdornment,
  useMediaQuery,
  useTheme,
  Box,
  Skeleton,
} from '@mui/material';
import { BinDetails, BurstTokenInfo, CurveDetails, ThirdwebTransactionData } from '@/config/types';
import { Address, formatEther, parseEther, parseUnits } from 'viem';
import TokenLogo from '../Custom/TokenLogo';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';
import { useTokenBalance } from '@/providers/TokenBalanceProvider';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';
import { burstFactoryAbi } from '@/config/abi';
import CustomApproveButton from '../Custom/CustomApproveButton';
import useGetAllowance from '@/hooks/Core/useGetAllowance';
import { numberToDisplay, toDisplay } from '@/functions/toDisplayValue';
import { AccountBalanceWalletTwoTone } from '@mui/icons-material';
import { quoteAvaxForTokens, quoteTokensForAvax } from '@/functions/burstHelpers';
import useGetBurstAudio from '@/hooks/Burst/useGetBurstAudio';

interface BurstSwapProps {
  burstFactoryAddress: Address;
  token: BurstTokenInfo;
  curveDetails: CurveDetails | null;
  binDetails: BinDetails | null;
  onSwapComplete: () => void;
}

const BurstSwap: React.FC<BurstSwapProps> = ({
  burstFactoryAddress,
  token,
  curveDetails,
  binDetails,
  onSwapComplete,
}) => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down(375));
  const [mode, setMode] = useState<'buy' | 'sell'>('buy');
  const [swapAmount, setSwapAmount] = useState<string>('');
  const [slippage, setSlippage] = useState<string>(''); // Default slippage
  const burstAudioRef = useRef<HTMLAudioElement>(null);
  const nativeAddress = ADDRESSES.WNATIVE_ADDRESS[activeChainId];

  const {
    balance: tokenBalance,
    symbol: tokenSymbol,
    isLoading: isTokenBalanceLoading,
    refreshBalance,
    nativeBalance: nBalance,
    nativeSymbol,
    nativeRefreshBalance,
  } = useTokenBalance();

  const balance = tokenBalance ?? 0n;
  const nativeBalance = nBalance ?? 0n;

  const tokenAddress = token?.burstTokenAddress as Address;

  const [burstAudio, isBurstAudioLoading] = useGetBurstAudio(tokenAddress);
  const [allowance] = useGetAllowance(tokenAddress, burstFactoryAddress);
  const amountAvaxButtons = isMobile ? [0.5, 1, 5, 10] : [0.5, 1.0, 2.5, 5.0, 10];
  const slippageButtons = isMobile ? [0, 1, 2, 3] : [0, 1, 2, 3, 4];
  const percentageButtons = isMobile ? [25, 50, 75, 100] : [10, 25, 50, 75, 100];

  const getTransactionData = (): ThirdwebTransactionData => {
    const isSellMode = mode === 'sell';

    if (isSellMode) {
      if (parseFloat(formatEther(balance)) < parseFloat(swapAmount)) {
        throw new Error('Insufficient token balance');
      }
    } else {
      if (parseFloat(formatEther(nativeBalance)) < parseFloat(swapAmount)) {
        throw new Error('Insufficient native balance');
      }
    }

    const amount = parseUnits(swapAmount, 18);
    // If it's a buy it's currentIndex + slippage
    // If it's a sell it's currentIndex - slippage
    const currentIndex = Number(token?.currentIndex);
    const slippageToUse = isSellMode ? currentIndex - Number(slippage) : currentIndex + Number(slippage);

    const method = isSellMode ? 'sell' : 'buy';
    const params = isSellMode ? [tokenAddress, amount, slippageToUse] : [tokenAddress, slippageToUse];

    const preparingMessage = isSellMode ? 'Preparing sell transaction...' : 'Preparing purchase transaction...';
    const pendingMessage = isSellMode ? 'Selling tokens...' : 'Purchasing tokens...';
    const successMessage = isSellMode ? 'Sold tokens successfully!' : 'Purchased tokens successfully!';

    return {
      address: burstFactoryAddress,
      abi: burstFactoryAbi,
      chain: account.chain,
      method,
      params,
      value: isSellMode ? BigInt(0) : amount,
      preparingMessage: preparingMessage,
      pendingMessage: pendingMessage,
      successMessage: successMessage,
    };
  };

  const handleSwapComplete = async () => {
    try {
      setSwapAmount(''); // Reset the swap amount
      setSlippage(''); // Reset the slippage
      refreshBalance(); // Refresh the token balance
      nativeRefreshBalance(); // Refresh the native balance
      onSwapComplete(); // Call the callback to refresh bin details

      playAudio();
    } catch (error) {
      console.error('Transaction failed', error);
    }
  };

  const handleModeChange = (event: React.MouseEvent<HTMLElement>, newMode: 'buy' | 'sell' | null) => {
    if (newMode !== null) setMode(newMode);
    setSwapAmount('');
  };

  const handleAmountChange = (value: string) => {
    setSwapAmount(value);
  };

  const handleSlippageChange = (binValue: string) => {
    const value = Math.min(10, Math.max(0, Number(binValue))); // Clamp between 0-10
    setSlippageState(value);
  };

  const handleBinSelection = (bin: number) => {
    const value = Math.min(10, Math.max(0, bin));
    setSlippageState(value);
  };

  function setSlippageState(value: number) {
    setSlippage(value.toString());
  }

  const handleDefaultAmount = (value: string) => setSwapAmount(value);

  const handlePercentageAmount = (percent: number) => {
    const amount = ((balance ?? 0n) * BigInt(percent)) / 100n;
    setSwapAmount(formatEther(amount));
  };

  const quoteTokenPurchase = () => {
    if (!binDetails || !token || !curveDetails) return 0;
    if (swapAmount === '' || Number(swapAmount) === 0) return 0;

    const quoteAmount = quoteTokensForAvax(parseEther(swapAmount), token, curveDetails, binDetails);
    const displayValue = numberToDisplay(Number(formatEther(quoteAmount)), 4);

    return displayValue;
  };

  const quoteTokenSell = () => {
    if (!binDetails || !token || !curveDetails) return 0;
    if (swapAmount === '' || Number(swapAmount) === 0) return 0;

    const quoteAmount = quoteAvaxForTokens(parseUnits(swapAmount, 18), token, curveDetails, binDetails);
    const displayValue = numberToDisplay(Number(formatEther(quoteAmount)), 4);

    return displayValue;
  };

  function needsApproval(): boolean {
    const txnAmount = swapAmount === '' ? 0n : parseEther(swapAmount);

    if (mode === 'buy') return false;
    if (txnAmount === 0n) return false;

    return allowance !== undefined && allowance < txnAmount;
  }

  const playAudio = (): void => {
    const audio = burstAudioRef.current;

    if (audio) {
      audio.currentTime = 0;
      audio.volume = 0.75;
      audio.play();
      setTimeout(() => {
        audio.pause();
      }, 3000);
    }
  };

  const displayApproval = needsApproval();

  const tokenBalanceSymbol = (mode === 'buy' ? nativeSymbol : tokenSymbol) ?? '';

  return (
    <Card sx={{ height: '100%', contentVisibility: 'auto' }}>
      <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-evenly' }}>
        <audio id="burstAudio" ref={burstAudioRef} src={burstAudio} />
        {/* Buy/Sell Toggle */}
        <ToggleButtonGroup color="primary" value={mode} exclusive onChange={handleModeChange} fullWidth sx={{ mb: 2 }}>
          <ToggleButton value="buy">Buy</ToggleButton>
          <ToggleButton value="sell">Sell</ToggleButton>
        </ToggleButtonGroup>

        {/* Amount Input */}
        <TextField
          label={``}
          placeholder="0.0"
          value={swapAmount}
          onChange={(event) => {
            // Use a regex to check if the input value is numeric or contains only a single decimal point
            const value = event.target.value;
            if (value === '' || value === '0' || /^\d*\.?\d*$/.test(value)) {
              handleAmountChange(value);
            }
          }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <TokenLogo tokenAddress={mode == 'buy' ? nativeAddress : tokenAddress} alt="token logo" />
                <Typography variant="body1" color={'text.primary'}>
                  {tokenBalanceSymbol}
                </Typography>
              </InputAdornment>
            ),
          }}
          fullWidth
          sx={{ mb: 2 }}
        />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mb: 1 }}>
          <AccountBalanceWalletTwoTone color="primary" sx={{ marginRight: 1 }} />
          {isTokenBalanceLoading ? (
            <Skeleton width={'50px'} />
          ) : (
            <Typography
              sx={{
                cursor: 'pointer',
                '&:hover': { textDecoration: 'underline', color: 'primary.main' },
                color: 'text.primary',
              }}
              variant="body2"
              onClick={() => setSwapAmount(formatEther(mode === 'buy' ? nativeBalance : balance))}
            >
              {toDisplay(mode === 'buy' ? nativeBalance : balance)}
            </Typography>
          )}
        </Box>

        {/* Default Amount Buttons */}
        <Stack direction="row" spacing={1} sx={{ mb: 2 }} justifyContent="center" paddingLeft={1} paddingRight={1}>
          {mode === 'buy'
            ? amountAvaxButtons.map((value) => (
                <Button
                  key={value}
                  variant="contained"
                  onClick={() => handleDefaultAmount(value.toString())}
                  sx={{
                    height: '24px',
                    width: 'auto',
                  }}
                >
                  {value}
                </Button>
              ))
            : percentageButtons.map((percent) => (
                <Button
                  key={percent}
                  variant="contained"
                  onClick={() => handlePercentageAmount(percent)}
                  sx={{
                    height: '24px',
                  }}
                >
                  {percent}%
                </Button>
              ))}
        </Stack>

        {/* Slippage Input */}
        <TextField
          type="number"
          label=""
          placeholder="Slippage in # of Bins (0-10)"
          value={slippage}
          onChange={(event) => {
            let value = event.target.value;

            // Ensure input is numeric and whole numbers only
            if (/^\d*$/.test(value)) {
              // If user types a non-zero value, replace the default '0'
              if (slippage === '0') {
                value = value.replace(/^0+/, ''); // Remove leading zeros
              }
              handleSlippageChange(value);
            }
          }}
          fullWidth
          inputProps={{ min: 0, max: 10, step: 1 }}
          sx={{ mb: 2 }}
        />

        {/* Bin Selection Buttons */}
        <Stack direction="row" spacing={1} sx={{ mb: 2 }} justifyContent="center">
          {slippageButtons.map((bin) => (
            <Button
              variant="contained"
              key={bin}
              onClick={() => handleBinSelection(bin)}
              sx={{
                height: '24px',
                textTransform: 'none',
              }}
            >
              {bin === 0 ? '0' : bin}
            </Button>
          ))}
        </Stack>
        {}
        {/* Quote */}
        <Stack direction="row" spacing={0.5} justifyContent="center">
          <Typography variant="body2" color="text.secondary">
            Quote: ~
          </Typography>
          <Typography variant="body2" color="text.primary">
            {mode === 'buy' ? quoteTokenPurchase() + ' ' + tokenSymbol : quoteTokenSell() + ' ' + nativeSymbol}
          </Typography>
        </Stack>

        {/* Action Button */}
        <Stack gap={1} direction={'column'} width={'100%'} paddingTop={0}>
          {account.isConnected && displayApproval && (
            <CustomApproveButton
              tokenAddress={tokenAddress}
              tokenSymbol={tokenBalanceSymbol}
              tokenDecimals={18}
              contractAddress={burstFactoryAddress}
              amount={swapAmount}
            />
          )}
          {account.isConnected && !displayApproval && (
            <CustomTransactionButton
              client={client}
              getTransactionData={getTransactionData}
              buttonLabel="Swap"
              disabled={swapAmount === '' || swapAmount === '0' || !account.isConnected}
              onTransactionConfirmed={handleSwapComplete}
            />
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default BurstSwap;
