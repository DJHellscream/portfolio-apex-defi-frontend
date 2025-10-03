import { RefreshOutlined, SwapVert, WarningRounded } from '@mui/icons-material';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  IconButton,
  Slider,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import { Address, formatUnits, parseUnits } from 'viem';
import SwapInputTokenFrom from './SwapInputTokenFrom';
import SwapInputTokenTo from './SwapInputTokenTo';
import { useEffect, useState } from 'react';
import { getCurrentTimestampPlusSomeMinutes } from '@/functions/timestamp';
import { bifkn314Abi, bifkn314RouterV2Abi } from '@/config/abi';
import useGetTradingEnabled from '@/hooks/Core/useGetTradingEnabled';
import { slippageMarks } from '@/config/constants/constants';
import { useTokenBalance } from '@/providers/TokenBalanceProvider';
import useGetReserves from '@/hooks/Core/useGetReserves';
import GasFeeDifference from '../Custom/GasFeeDifference';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';
import { InfoBox, ThirdwebTransactionData } from '@/config/types';
import ADDRESSES from '@/config/constants/contracts';
import { ChainId } from '@/config/chains';

const Swap = ({ tokenAddress }: { tokenAddress: Address }) => {
  const account = useActiveWalletContext();
  const activeChainId = account.chainId as ChainId;
  const wNATIVE = ADDRESSES.WNATIVE_ADDRESS[activeChainId];
  const bifkn314RouterV2 = ADDRESSES.ROUTER_V2_ADDRESS[activeChainId];
  const theme = useTheme();
  const secondaryColor = theme.palette.secondary.main;
  const [flip, setFlip] = useState<boolean>(false);
  const [inputAmount, setInputAmount] = useState<string>('');
  const [expectedOutputAmount, setExpectedOutputAmount] = useState<string>('');
  const [priceImpact, setPriceImpact] = useState<number>(0);
  const [slippage, setSlippage] = useState<number>(0.5);

  const [tradingEnabled] = useGetTradingEnabled(tokenAddress);
  const { refreshBalance, nativeRefreshBalance } = useTokenBalance();
  const [reserves, , , refetchReserves] = useGetReserves(tokenAddress);

  const getTransactionData = (): ThirdwebTransactionData => {
    const toNative = flip;
    const amount = parseUnits(inputAmount, 18);
    const minOutAsString = ((Number(expectedOutputAmount) * (100 - slippage)) / 100).toFixed(18);
    const minimumAmountOut = parseUnits(minOutAsString, 18);
    const deadline = BigInt(getCurrentTimestampPlusSomeMinutes(5));

    const method = toNative ? 'swapTokenToNative' : 'swapNativeToToken';
    const params = toNative ? [amount, minimumAmountOut, deadline] : [minimumAmountOut, deadline];

    return {
      address: tokenAddress,
      abi: bifkn314Abi,
      chain: account.chain,
      method,
      params,
      value: toNative ? BigInt(0) : amount,
      preparingMessage: 'Preparing swap transaction...',
      pendingMessage: 'Swapping tokens...',
      successMessage: 'Swapped tokens successfully!',
    };
  };

  function setSlippageValue(value: number) {
    // If the value is in the marks, set it directly
    if (value <= 10) {
      setSlippage(value);
      return;
    }
    // Otherwise, find the closest mark
    const closestMark = slippageMarks.reduce((prev, curr) =>
      Math.abs(curr.value - value) < Math.abs(prev.value - value) ? curr : prev,
    );

    setSlippage(closestMark.value);
  }

  const getColorBySlippage = (slippage: number) => {
    const greenToRedPercentage = slippage / 100;
    const red = Math.floor(255 * greenToRedPercentage);
    const green = 255 - red;
    return `rgb(${red}, ${green}, 0)`;
  };

  // Function to flip the inputs
  const flipInputs = () => {
    if (tradingEnabled) setFlip(!flip);
  };

  const updateInputAmount = (amount: string) => {
    setInputAmount(amount);
  };

  const updateExpectedOutput = (amount: string) => {
    setExpectedOutputAmount(amount);
  };

  const refreshData = () => {
    if (refreshBalance && nativeRefreshBalance && refetchReserves) {
      refreshBalance();
      refetchReserves();
      nativeRefreshBalance();
    }
  };

  useEffect(() => {
    if (
      reserves &&
      inputAmount &&
      expectedOutputAmount &&
      Number(inputAmount) > 0 &&
      Number(expectedOutputAmount) > 0
    ) {
      const nativeReserveFormatted = Number(formatUnits(reserves.nativeReserve, 18));
      const tokenReserveFormatted = Number(formatUnits(reserves.tokenReserve, 18));

      const isBuy = !flip;
      // Calculate the current market price
      const marketPrice = nativeReserveFormatted / tokenReserveFormatted;

      const inputAmountInUnits = parseFloat(inputAmount);
      const expectedOutputAmountInUnits = parseFloat(expectedOutputAmount);

      // Simulate the swap
      const newNativeReserve = isBuy
        ? nativeReserveFormatted + inputAmountInUnits
        : nativeReserveFormatted - expectedOutputAmountInUnits;
      const newTokenReserve = isBuy
        ? tokenReserveFormatted - expectedOutputAmountInUnits
        : tokenReserveFormatted + inputAmountInUnits;

      // Calculate the new price after the swap
      const newPrice = newNativeReserve / newTokenReserve;

      // Calculate price impact
      const impact = ((newPrice - marketPrice) / marketPrice) * 100;

      setPriceImpact(Math.abs(impact));
    } else {
      setPriceImpact(0);
    }
  }, [inputAmount, expectedOutputAmount, reserves]);

  return (
    <Card sx={{ margin: 'auto', minHeight: '307px', height: '100%' }}>
      <CardHeader
        title={
          <Stack spacing={0} direction={'column'} justifyContent={'space-between'}>
            <Stack spacing={1} direction={'row'} justifyContent={'space-between'}>
              <Typography variant="h5">
                Swap
                {tradingEnabled === false && (
                  <Typography component="span" color="error" variant="h5">
                    {' (trading not enabled)'}
                  </Typography>
                )}
              </Typography>
              <Tooltip title="Refresh">
                <IconButton onClick={() => refreshData()} sx={{ padding: 0 }}>
                  <RefreshOutlined
                    sx={{
                      color: 'primary.main',
                      '&:hover': {
                        color: secondaryColor,
                      },
                    }}
                  />
                </IconButton>
              </Tooltip>
            </Stack>
            {account.isConnected && <GasFeeDifference />}
          </Stack>
        }
        sx={{ paddingBottom: 0 }}
      />
      <CardContent sx={{ paddingTop: '5px !important' }}>
        <Stack>
          <SwapInputTokenFrom
            readOnly={!tradingEnabled}
            tokenAddress={!flip ? null : tokenAddress}
            onInputChanged={updateInputAmount}
          />

          <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%', paddingBottom: 1 }}>
            <IconButton onClick={flipInputs} sx={{ '&:hover': {}, padding: 0 }}>
              <SwapVert color="primary" fontSize="medium" />
            </IconButton>
          </Box>

          <SwapInputTokenTo
            tokenAddress={tokenAddress}
            isNative={!flip ? false : true}
            inputAmount={inputAmount}
            reserves={reserves}
            onAmountOutChanged={updateExpectedOutput}
          />
          {/* Price Impact */}
          {(priceImpact > 2 || priceImpact < -2) && (
            <InfoBox sx={{ backgroundColor: secondaryColor }}>
              <Stack direction={'row'} alignItems={'center'}>
                <WarningRounded sx={{ color: 'white', marginRight: 0 }} />
                <Typography variant="body2" sx={{ marginLeft: '1px !important' }}>
                  Price Impact {priceImpact.toPrecision(2)}%
                </Typography>
              </Stack>
            </InfoBox>
          )}

          {/* Slippage Slider */}
          <Stack flexDirection={'row'} justifyContent={'space-between'}>
            <Typography variant="body2">Slippage</Typography>
            <Typography variant="body2" style={{ color: getColorBySlippage(slippage) }}>
              {slippage.toString()}%
            </Typography>
          </Stack>
          <Slider
            style={{ color: getColorBySlippage(slippage) }}
            step={1}
            min={0.5}
            max={100}
            marks={slippageMarks}
            value={slippage}
            onChange={(_, value) => setSlippageValue(value as number)}
            valueLabelDisplay="auto"
            aria-labelledby="custom-slider"
          />
          {account.isConnected && (
            <CustomTransactionButton
              style={{ marginTop: '9px' }}
              client={client}
              getTransactionData={getTransactionData}
              buttonLabel="Swap"
              disabled={inputAmount === '' || !tradingEnabled || !account.isConnected}
              onTransactionConfirmed={refreshData}
            />
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};
export default Swap;
