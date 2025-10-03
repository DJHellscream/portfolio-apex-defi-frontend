import { AccountBalanceWalletTwoTone, ArrowDownwardOutlined } from '@mui/icons-material';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  InputAdornment,
  Skeleton,
  Slider,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { Address, formatEther, parseUnits } from 'viem';
import { bifkn314Abi } from '@/config/abi';
import { ChainId } from '@/config/chains';
import { SetStateAction, useEffect, useState } from 'react';
import { getCurrentTimestampPlusSomeMinutes } from '@/functions/timestamp';
import { toDisplay } from '@/functions/toDisplayValue';
import useGetReserves from '@/hooks/Core/useGetReserves';
import ADDRESSES from '@/config/constants/contracts';
import { useLocation } from 'react-router-dom';
import { removeLiquidityMarks } from '@/config/constants/constants';
import useGetAmountsForLP from '@/hooks/Core/useGetAmountsForLP';
import useGetLPBalance from '@/hooks/Core/useGetLPBalance';
import useGetAllowance from '@/hooks/Core/useGetAllowance';
import TokenLogo from '@/components/Custom/TokenLogo';
import { useTokenBalance } from '@/providers/TokenBalanceProvider';
import useGetOwner from '@/hooks/Core/useGetOwner';
import CustomApproveButton from '../Custom/CustomApproveButton';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';
import { ThirdwebTransactionData } from '@/config/types';

const Liquidity = ({ tokenAddress }: { tokenAddress: Address }) => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = account.chainId;
  const nativeAddress = ADDRESSES.WNATIVE_ADDRESS[activeChainId];
  const location = useLocation();

  const [inputAmount0, setInputAmount0] = useState<string>('');
  const [inputAmount1, setInputAmount1] = useState<string>('');
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [isOwner, setIsOwner] = useState<boolean>(true);
  const [liquidityMode, setLiquidityMode] = useState('add');
  const [removeLiquidityPercent, setRemoveLiquidityPercent] = useState(0);
  const [lpAddress, lpBalance, isLPBalanceLoading] = useGetLPBalance(tokenAddress);
  const [totalAmountsOut] = useGetAmountsForLP(tokenAddress, lpBalance ?? 0n);
  const [amountsOut] = useGetAmountsForLP(tokenAddress, getLPTokenAmountToRemove());
  const [reserves, , , refreshReserves] = useGetReserves(tokenAddress);
  const [allowance] = useGetAllowance(lpAddress, tokenAddress);
  const [owner] = useGetOwner(tokenAddress);
  const {
    balance: tokenBalance,
    symbol: tokenSymbol,
    isLoading: tokenIsLoading,
    error,
    refreshBalance: refreshTokenBalance,
    nativeBalance,
    nativeSymbol,
    nativeIsLoading,
    nativeError,
    nativeRefreshBalance,
  } = useTokenBalance();

  const handleAddLiquidity = (): ThirdwebTransactionData => {
    const amountIn0 = parseUnits(inputAmount0, 18);
    const amountIn1 = parseUnits(inputAmount1, 18);
    const deadline = BigInt(getCurrentTimestampPlusSomeMinutes(5));

    return {
      address: tokenAddress,
      abi: bifkn314Abi,
      chain: account.chain,
      method: 'addLiquidity',
      params: [amountIn1, accountAddress, deadline],
      value: amountIn0,
      preparingMessage: 'Adding liquidity...',
      pendingMessage: 'Adding liquidity...',
      successMessage: 'Added liquidity successfully!',
    };
  };

  const handleRemoveLiquidity = (): ThirdwebTransactionData => {
    const deadline = BigInt(getCurrentTimestampPlusSomeMinutes(5));

    return {
      address: tokenAddress,
      abi: bifkn314Abi,
      chain: account.chain,
      method: 'removeLiquidity',
      params: [getLPTokenAmountToRemove(), accountAddress, deadline],
      preparingMessage: 'Removing liquidity...',
      pendingMessage: 'Removing liquidity...',
      successMessage: 'Removed liquidity successfully!',
    };
  };

  function getLPTokenAmountToRemove(): bigint {
    return ((lpBalance ?? 0n) * BigInt(removeLiquidityPercent)) / 100n;
  }

  function needsApproval(): boolean {
    const amount = getLPTokenAmountToRemove();

    if (amount === 0n) return false;

    return allowance !== undefined && allowance < amount;
  }

  function hasReserves(): boolean {
    return Boolean(
      reserves &&
        reserves.tokenReserve &&
        reserves.nativeReserve &&
        reserves.tokenReserve > 0 &&
        reserves.nativeReserve > 0,
    );
  }

  const clearInputs = () => {
    setInputAmount0('');
    setInputAmount1('');
    refreshBalance();
    refreshReserves();
  };

  const clearLiquidityPercent = () => {
    setRemoveLiquidityPercent(0);
    refreshBalance();
  };

  function refreshBalance() {
    refreshTokenBalance();
    nativeRefreshBalance();
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleLiquidityModeChange = (_: any, newMode: SetStateAction<string> | null) => {
    if (newMode !== null) {
      setLiquidityMode(newMode);
    }
  };

  const handleInputAmount0Changed = (amount: string) => {
    setInputAmount0(amount);
    if (reserves && hasReserves()) {
      const amountIn1 = (parseUnits(amount, 18) * reserves.tokenReserve) / reserves.nativeReserve;
      setInputAmount1(formatEther(amountIn1));
    }
  };

  const handleInputAmount1Changed = (amount: string) => {
    setInputAmount1(amount);
    if (reserves && hasReserves()) {
      const amountIn0 = (parseUnits(amount, 18) * reserves.nativeReserve) / reserves.tokenReserve;
      setInputAmount0(formatEther(amountIn0));
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleRemoveAmountChanged = (event: { target: { value: any } }) => {
    const newValue = parseInt(event.target.value, 10);
    if (isNaN(newValue)) {
      setRemoveLiquidityPercent(0);
      return;
    }
    // Check if the input is a number and within the 0-100 range
    if (!newValue || (Number(newValue) >= 0 && Number(newValue) <= 100)) {
      setRemoveLiquidityPercent(newValue);
    }
  };

  useEffect(() => {
    setInputAmount0('');
    setInputAmount1('');
    setRemoveLiquidityPercent(0);
    setLiquidityMode('add');
  }, [tokenAddress]);

  useEffect(() => {
    if (hasReserves()) {
      setIsInitialized(true);
    } else {
      if (reserves && reserves.tokenReserve === 0n && reserves.nativeReserve === 0n) setIsInitialized(false);
    }
  }, [reserves]);

  useEffect(() => {
    if (owner) {
      setIsOwner(owner === accountAddress);
    }
  }, [owner, accountAddress]);

  const handleBalanceClick = (balance: bigint, isNative: boolean) => {
    const formattedBalance = formatEther(balance);
    if (isNative) {
      handleInputAmount0Changed(formattedBalance);
    } else {
      handleInputAmount1Changed(formattedBalance);
    }
  };

  const initialPricePerNative = () =>
    inputAmount0 && inputAmount1 ? parseFloat(inputAmount0) / parseFloat(inputAmount1) : '-';

  const initialPricePerToken = () =>
    inputAmount0 && inputAmount1 ? parseFloat(inputAmount1) / parseFloat(inputAmount0) : '-';

  const isDashBoard = () => {
    if (location.pathname.startsWith('/dashboard')) return true;
    else return false;
  };

  if (isDashBoard() && isInitialized) {
    console.log('[Liquidity] dashboard and initialized');
    return null;
  }

  if (!isInitialized && !isDashBoard()) {
    console.log('[Liquidity] trade page and not initialized');
    return null;
  }

  return (
    <Card sx={{ margin: 'auto', mb: isDashBoard() ? 1 : 2 }}>
      <CardHeader
        sx={{ paddingBottom: 0 }}
        title={
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="h5">Liquidity</Typography>
            {!isInitialized && (
              <>
                <Typography color="error" variant="subtitle2">
                  This pool has no reserves.
                </Typography>
                <Typography color="error" variant="subtitle2">
                  Double-check the price you are setting.
                </Typography>
              </>
            )}
            <ToggleButtonGroup
              color="primary"
              value={liquidityMode}
              exclusive
              onChange={handleLiquidityModeChange}
              fullWidth
            >
              <ToggleButton value="add">Add</ToggleButton>
              <ToggleButton value="remove">Remove</ToggleButton>
            </ToggleButtonGroup>
          </Box>
        }
      />
      <CardContent>
        <Stack gap={1}>
          {liquidityMode === 'add' ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box title="add-liquidity" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <TextField
                  label=""
                  variant="outlined"
                  value={inputAmount0}
                  fullWidth
                  placeholder="0.0"
                  onChange={(event) => {
                    // Use a regex to check if the input value is numeric or contains only a single decimal point
                    const value = event.target.value;
                    if (/^\d*\.?\d*$/.test(value)) {
                      handleInputAmount0Changed(value);
                    }
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <TokenLogo tokenAddress={nativeAddress} alt="token logo" />
                        <Typography variant="body1" color={'text.primary'}>
                          {nativeSymbol}
                        </Typography>
                      </InputAdornment>
                    ),
                  }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                  {/* <AddCircleOutlineTwoTone fontSize="small" color="primary" /> */}
                  <AccountBalanceWalletTwoTone color="primary" sx={{ marginRight: 1 }} />
                  {nativeIsLoading ? (
                    <Skeleton width={'50px'} />
                  ) : (
                    <Typography
                      sx={{
                        cursor: 'pointer',
                        '&:hover': { textDecoration: 'underline', color: 'primary.main' },
                        color: 'text.primary',
                      }}
                      variant="body2"
                      onClick={() => handleBalanceClick(nativeBalance ?? 0n, true)}
                    >
                      {toDisplay(nativeBalance ?? 0n)}
                    </Typography>
                  )}
                </Box>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <TextField
                  label=""
                  variant="outlined"
                  value={inputAmount1}
                  fullWidth
                  placeholder="0.0"
                  onChange={(event) => {
                    // Use a regex to check if the input value is numeric or contains only a single decimal point
                    const value = event.target.value;
                    if (/^\d*\.?\d*$/.test(value)) {
                      handleInputAmount1Changed(value);
                    }
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <TokenLogo tokenAddress={tokenAddress} alt="token logo" />
                        <Typography variant="body1" color={'text.primary'}>
                          {tokenSymbol}
                        </Typography>
                      </InputAdornment>
                    ),
                  }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                  <AccountBalanceWalletTwoTone color="primary" sx={{ marginRight: 1 }} />
                  {tokenIsLoading ? (
                    <Skeleton width={'50px'} />
                  ) : (
                    <Typography
                      sx={{
                        cursor: 'pointer',
                        '&:hover': { textDecoration: 'underline', color: 'primary.main' },
                        color: 'text.primary',
                      }}
                      variant="body2"
                      onClick={() => handleBalanceClick(tokenBalance ?? 0n, false)}
                    >
                      {toDisplay(tokenBalance ?? 0n)}
                    </Typography>
                  )}
                </Box>
              </Box>
              <CustomTransactionButton
                client={client}
                getTransactionData={handleAddLiquidity}
                buttonLabel="Add Liquidity"
                disabled={inputAmount0 === '' || inputAmount1 === '' || tokenBalance === 0n || nativeBalance === 0n}
                onTransactionConfirmed={clearInputs}
              />
              {!isInitialized && (
                <Card>
                  <CardContent>
                    <Stack direction={'column'} gap={1} sx={{ width: '100%' }}>
                      <Typography variant="h2" color="text.primary" textAlign={'center'}>
                        Initial Price
                      </Typography>

                      <Stack direction={'row'} gap={1} justifyContent={'center'}>
                        <Typography variant="subtitle2" color="text.primary">
                          {initialPricePerToken()}
                        </Typography>
                        <Typography variant="subtitle2" color="text.secondary">
                          {tokenSymbol} per {nativeSymbol}
                        </Typography>
                      </Stack>

                      <Stack direction={'row'} gap={1} justifyContent={'center'}>
                        <Typography variant="subtitle2" color="text.primary">
                          {initialPricePerNative()}
                        </Typography>
                        <Typography variant="subtitle2" color="text.secondary">
                          {nativeSymbol} per {tokenSymbol}
                        </Typography>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              )}
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Stack flexDirection={'column'} gap={2}>
                <Typography variant="h5" color="text.primary">
                  Deposit Balance
                </Typography>
                {isLPBalanceLoading ? (
                  <Skeleton variant="rectangular" width={'100%'} />
                ) : (
                  <Box
                    sx={{
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      borderRadius: '5px',
                      padding: '10px',
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      gap: 1,
                    }}
                  >
                    <Stack direction="row" alignItems={'center'} justifyContent={'left'} spacing={1}>
                      <TokenLogo tokenAddress={nativeAddress} alt="token logo" />
                      <Stack direction={'column'}>
                        <Typography variant="body3" color="text.secondary">
                          {nativeSymbol}
                        </Typography>
                        <Typography variant="body3">
                          {totalAmountsOut ? toDisplay(totalAmountsOut.nativeAmount) : '-'}
                        </Typography>
                      </Stack>
                    </Stack>

                    <Stack direction="row" alignItems={'center'} justifyContent={'left'} spacing={1}>
                      <TokenLogo tokenAddress={tokenAddress} alt={'token logo'} />
                      <Stack direction={'column'}>
                        <Typography variant="body3" color="text.secondary">
                          {tokenSymbol}
                        </Typography>
                        <Typography variant="body3">
                          {totalAmountsOut ? toDisplay(totalAmountsOut.tokenAmount) : '-'}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Box>
                )}
              </Stack>
              <Stack flexDirection={'row'} justifyContent={'space-between'}>
                <Typography variant="body3" color="text.secondary" alignSelf={'end'}>
                  Percentage to withdraw:
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                  <AccountBalanceWalletTwoTone color="primary" sx={{ marginRight: 1 }} />
                  {isLPBalanceLoading ? (
                    <Skeleton width={'50px'} />
                  ) : (
                    <Typography variant="body3" color="text.secondary">
                      {toDisplay(lpBalance ?? 0n)} BLP
                    </Typography>
                  )}
                </Box>
              </Stack>
              <TextField
                label=""
                variant="outlined"
                fullWidth
                placeholder="Amount"
                value={removeLiquidityPercent > 0 ? removeLiquidityPercent : ''}
                onChange={handleRemoveAmountChanged}
              />
              <Slider
                step={1}
                min={0}
                max={100}
                marks={removeLiquidityMarks}
                value={removeLiquidityPercent}
                onChange={(_, value) => setRemoveLiquidityPercent(value as number)}
                valueLabelDisplay="auto"
                aria-labelledby="custom-slider"
              />

              <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
                <ArrowDownwardOutlined color="primary" fontSize="small" />
              </Box>

              <Stack
                sx={{
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '5px',
                  padding: '10px',
                  marginBottom: '5px',
                }}
                direction="column"
                spacing={1}
                justifyContent={'space-between'}
              >
                <Stack direction="row" alignItems={'center'} spacing={1} justifyContent={'space-between'}>
                  <Typography variant="body2">{amountsOut ? toDisplay(amountsOut.nativeAmount) : '-'}</Typography>
                  <Typography alignSelf={'end'} variant="body2">
                    {nativeSymbol}
                  </Typography>
                </Stack>
                <Stack direction="row" alignItems={'center'} spacing={1} justifyContent={'space-between'}>
                  <Typography variant="body2">{amountsOut ? toDisplay(amountsOut.tokenAmount) : '-'}</Typography>
                  <Typography alignSelf={'end'} variant="body2">
                    {tokenSymbol}
                  </Typography>
                </Stack>
              </Stack>
              {needsApproval() && (
                <CustomApproveButton
                  tokenAddress={lpAddress as Address}
                  tokenSymbol={''}
                  tokenDecimals={18}
                  contractAddress={tokenAddress}
                  amount={formatEther(getLPTokenAmountToRemove())}
                />
              )}
              <CustomTransactionButton
                client={client}
                getTransactionData={handleRemoveLiquidity}
                buttonLabel="Remove Liquidity"
                disabled={needsApproval() || getLPTokenAmountToRemove() === 0n}
                onTransactionConfirmed={clearLiquidityPercent}
              />
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default Liquidity;
