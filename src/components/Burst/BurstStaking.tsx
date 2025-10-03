import React, { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  ClickAwayListener,
  Divider,
  IconButton,
  InputAdornment,
  Skeleton,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { BurstTokenInfo, CurveDetails, InfoBox, ThirdwebTransactionData } from '@/config/types';
import { useTokenBalance } from '@/providers/TokenBalanceProvider';
import { Address, formatEther, parseEther, parseUnits } from 'viem';
import BurstTokenCardSkeleton from '../Skeletons/BurstTokenCardSkeleton';
import CustomApproveButton from '../Custom/CustomApproveButton';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import TokenLogo from '../Custom/TokenLogo';
import useGetAllowance from '@/hooks/Core/useGetAllowance';
import { burstDistributorAbi } from '@/config/abi';
import { client } from '@/client';
import { bigIntToShortScale, numberToShortScale, toDisplay } from '@/functions/toDisplayValue';
import useGetDistributorAddress from '@/hooks/Burst/useGetDistributorAddress';
import useGetDistributorInfo from '@/hooks/Burst/useGetDistributorInfo';
import useGetReserves from '@/hooks/Core/useGetReserves';
import {
  calculateLiquidity,
  calculateLiquidityUSDToNumber,
  calculatePriceUSDToNumber,
} from '@/functions/calculateTokenMetrics';
import useGetAmountsForLP from '@/hooks/Core/useGetAmountsForLP';
import {
  AccountBalanceWalletTwoTone,
  ContentCopyOutlined,
  InfoOutlined,
  PoolOutlined,
  WarningRounded,
} from '@mui/icons-material';
import useGetTokenSupply from '@/hooks/Core/useGetTokenSupply';
import useGetEpochsToWithdraw from '@/hooks/Burst/useGetEpochsToWithdraw';
import { ApexBurstIcon } from '@/config/svgIcons';
import useGetPercentPerEpoch from '@/hooks/Burst/useGetPercentPerEpoch';
import { useBalance } from 'wagmi';
import { copyToClipboard } from '@/functions/helpers';
import { truncate } from '@/features/truncateAddress';
import { useExternalNavigation } from '@/hooks/Core/useExternalNavigation';

interface BurstStakingProps {
  burstFactoryAddress: Address;
  token: BurstTokenInfo;
  curveDetails: CurveDetails | null;
  nativePriceUSD: string;
}

const BurstStaking: React.FC<BurstStakingProps> = ({ burstFactoryAddress, token, curveDetails, nativePriceUSD }) => {
  const account = useActiveWalletContext();

  const openExternalPage = useExternalNavigation();
  const [mode, setMode] = useState<'stake' | 'unstake'>('stake');
  const [swapAmount, setSwapAmount] = useState<string>('');
  const theme = useTheme();
  const secondaryColor = theme.palette.secondary.main;
  const isMobile = useMediaQuery(theme.breakpoints.down(1440));
  const tokenAddress = token?.burstTokenAddress as Address;
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const [nextEpochTime, setNextEpochTime] = useState<string>('0s');
  const [unstakeTime, setUnstakeTime] = useState<string | 'yes'>('0s');
  // const [expanded, setExpanded] = useState(false);

  const currentTimeInSeconds = () => Math.floor(Date.now() / 1000);

  const {
    balance: tokenBalance,
    symbol: tokenSymbol,
    isLoading: isTokenBalanceLoading,
    error,
    refreshBalance,
  } = useTokenBalance();

  // const {
  //   price: moralisTokenPrice,
  //   loading: moralisTokenPriceLoading,
  //   error: moralisTokenPriceError,
  // } = useMoralisTokenPrice(tokenAddress, activeChainId);
  // console.log('moralisTokenPrice', moralisTokenPrice);
  // const [pairTotalSupply] = useGetTokenSupply(moralisTokenPrice?.pairAddress);
  // const {
  //   reserves: moralisReserves,
  //   loading: moralisReservesLoading,
  //   error: moralisReservesError,
  // } = useMoralisGetPairReserves(moralisTokenPrice?.pairAddress, activeChainId);
  // console.log('moralisReserves', moralisReserves);
  const [totalTokenSupply] = useGetTokenSupply(tokenAddress);
  const [epochsToWithdraw] = useGetEpochsToWithdraw(burstFactoryAddress);
  const [percentPerEpochFactory] = useGetPercentPerEpoch(burstFactoryAddress);
  const [distributorAddress] = useGetDistributorAddress(burstFactoryAddress, tokenAddress);
  const [distributorInfo, isDistributorInfoLoading, , refreshDistributorInfo] =
    useGetDistributorInfo(distributorAddress);
  const distributorRewardBalance = useBalance({
    address: distributorAddress,
    token: distributorInfo?.burstLP,
  });

  const [allowance] = useGetAllowance(tokenAddress, distributorAddress);
  const [reserves] = useGetReserves(tokenAddress);
  const [amountPerLP] = useGetAmountsForLP(tokenAddress, parseEther('1'));
  const percentPerEpoch = Number(distributorInfo?.percentPerEpoch ?? percentPerEpochFactory); // 0.25% of rewards per epoch
  const epochDuration = Number(distributorInfo?.epochDuration ?? 21600); // 6 hours if not set

  const updateTimes = () => {
    setNextEpochTime(calculateTimeToNextEpoch());
    setUnstakeTime(calculateTimeUntilCanUnstake());
  };

  useEffect(() => {
    updateTimes(); // Initial call to set times

    const intervalId = setInterval(updateTimes, 1000); // Update every second
    return () => clearInterval(intervalId); // Cleanup interval on unmount
  }, [distributorInfo, epochsToWithdraw]);

  if (
    !distributorInfo ||
    isDistributorInfoLoading ||
    !token ||
    !tokenSymbol ||
    !tokenAddress ||
    !burstFactoryAddress ||
    !curveDetails ||
    !nativePriceUSD ||
    !epochsToWithdraw ||
    !reserves ||
    !totalTokenSupply
  ) {
    return <BurstTokenCardSkeleton sx={{ height: '100%' }} />;
  }

  const balance = tokenBalance ?? 0n;
  const hasLaunched = token?.hasLaunched;
  const totalStaked = distributorInfo.totalShares ?? 0n;
  const stakedAmount = distributorInfo.shares?.amount ?? 0n;
  const pendingRewards = distributorInfo.pendingRewards ?? 0n;

  const avaxAtLaunch = parseFloat(formatEther(curveDetails?.avaxAtLaunch ?? 0n));
  const reservesAtLaunch = {
    reserves: { nativeReserve: curveDetails?.avaxAtLaunch ?? 0n, tokenReserve: token?.initialSupply ?? 0n },
  };
  const calculatedReserves = reserves.nativeReserve !== 0n ? { reserves: reserves } : reservesAtLaunch;
  const usdPerToken = calculatePriceUSDToNumber(calculatedReserves, nativePriceUSD);
  const initialSupply = parseFloat(formatEther(token?.initialSupply ?? 0n));
  const totalSupply = parseFloat(formatEther(totalTokenSupply ?? 0n));
  const avaxPerLPToken = calculateLiquidity(avaxAtLaunch, totalSupply - initialSupply);
  const nativeReserves = token?.hasLaunched ? amountPerLP?.nativeAmount : parseEther(avaxPerLPToken.avaxPerLpToken);

  const usdPerLP = calculateLiquidityUSDToNumber({ reserves: { nativeReserve: nativeReserves } }, nativePriceUSD);

  const totalRewards = token?.hasLaunched
    ? parseFloat(formatEther(distributorInfo.totalBurstLPRewards ?? 0n))
    : avaxPerLPToken.lpTokens / 2; // 50% of LP tokens

  const totalRewardsLeftUSD = token?.hasLaunched
    ? usdPerLP * Number(formatEther(distributorRewardBalance.data?.value ?? 0n))
    : usdPerLP * totalRewards; // 50% of LP tokens

  // const percentageButtons = isMobile ? [25, 50, 75, 100] : [10, 25, 50, 75, 100];

  function calculateTimeToNextEpoch(): string {
    if (!token?.hasLaunched || !distributorInfo) return '0s';

    const currentTime = currentTimeInSeconds();
    const epochStartTime = Number(distributorInfo.startTime);

    // Calculate the current epoch number
    const currentEpoch = Math.floor((currentTime - epochStartTime) / epochDuration);

    // Calculate the start time of the current epoch
    const currentEpochStartTime = epochStartTime + currentEpoch * epochDuration;

    // Calculate the end time of the current epoch
    const epochEndTime = currentEpochStartTime + epochDuration;

    const timeRemaining = epochEndTime - currentTime;

    if (isNaN(timeRemaining) || timeRemaining < 0) {
      refreshDistributorInfo();
      return '0s';
    }

    return new Date(timeRemaining * 1000).toISOString().substring(11, 19);
  }

  function calculateTimeUntilCanUnstake(): string {
    if (!token?.hasLaunched || !distributorInfo) return '0s';

    const lastClaimedEpoch = Number(distributorInfo.shares?.lastClaimedEpoch ?? 0);
    const epochStartTime = Number(distributorInfo.startTime);
    const currentTime = currentTimeInSeconds();
    const elapsedTime = currentTime - epochStartTime;
    const currentEpoch = Math.floor(elapsedTime / epochDuration);
    const epochsToWithdrawNumber = Number(epochsToWithdraw);
    const epochsRemaining = epochsToWithdrawNumber - (currentEpoch - lastClaimedEpoch);

    if (epochsRemaining <= 0) return 'yes';

    const targetEpoch = lastClaimedEpoch + epochsToWithdrawNumber;
    const targetTime = epochStartTime + targetEpoch * epochDuration;
    const remainingTimeInSeconds = targetTime - currentTime;

    const hours = Math.floor(remainingTimeInSeconds / 3600);
    const minutes = Math.floor((remainingTimeInSeconds % 3600) / 60);
    const seconds = remainingTimeInSeconds % 60;

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  const currentEpoch = () => {
    if (!distributorInfo) return 0;
    const epochStartTime = Number(distributorInfo.startTime);
    const currentTime = currentTimeInSeconds();
    const elapsedTime = currentTime - epochStartTime;
    return Math.floor(elapsedTime / epochDuration);
  };

  const getStakeUnstakeData = (): ThirdwebTransactionData => {
    // const epochStartTime = Number(distributorInfo.startTime);
    // const currentTime = currentTimeInSeconds();
    // const elapsedTime = currentTime - epochStartTime;
    // const currentEpoch = Math.floor(elapsedTime / epochDuration);

    const isStaking = mode === 'stake';
    // after 100 days and less than 1 USD left
    const emergencyWithdrawal = currentEpoch() > 400 && totalRewardsLeftUSD < 1;

    if (isStaking) {
      if (parseFloat(formatEther(balance ?? 0n)) < parseFloat(swapAmount)) {
        throw new Error('Insufficient token balance');
      }
    }

    const amount = parseUnits(swapAmount, 18);

    const method = isStaking ? 'deposit' : emergencyWithdrawal ? 'emergencyWithdrawal' : 'withdraw';
    const params = emergencyWithdrawal ? [] : [amount];

    return {
      address: distributorAddress,
      abi: burstDistributorAbi,
      chain: account.chain,
      method,
      params,
      preparingMessage: isStaking ? 'Preparing stake transaction...' : 'Preparing unstake transaction...',
      pendingMessage: isStaking ? 'Staking tokens...' : 'Unstaking tokens...',
      successMessage: isStaking ? 'Stake successful!' : 'Unstake successful!',
    };
  };

  const handleClaimRewards = (): ThirdwebTransactionData => {
    return {
      address: distributorAddress,
      abi: burstDistributorAbi,
      chain: account.chain,
      method: 'claimRewards',
      params: [],
      preparingMessage: 'Preparing claim rewards transaction...',
      pendingMessage: 'Claiming rewards...',
      successMessage: 'Rewards claimed successfully!',
    };
  };

  const totalValueLocked = () => {
    return usdPerToken * Number(formatEther(totalStaked));
  };

  const depositValueUSD = () => {
    return usdPerToken * Number(formatEther(stakedAmount));
  };

  const walletValueUSD = () => {
    return usdPerToken * Number(formatEther(balance ?? 0n));
  };

  const poolAPR = () => {
    const daysInYear = 365;

    const epochsToDistribute = 10000 / percentPerEpoch;
    const distributionDurationInSeconds = epochsToDistribute * epochDuration;
    const distributionDurationInDays = distributionDurationInSeconds / (60 * 60 * 24);

    const rewardTokensPerSecond = totalRewards / distributionDurationInSeconds;
    const rewardTokenPriceUSD = usdPerLP;

    const annualizationFactor = daysInYear / distributionDurationInDays;
    const totalRewardsValueUSD = rewardTokensPerSecond * rewardTokenPriceUSD * distributionDurationInSeconds;
    const annualizedRewardsValueUSD = totalRewardsValueUSD * annualizationFactor;

    // Step 5: Calculate total value staked in USD.
    const onePercentOfTotalSupply = totalSupply / 100;
    const usdValueOfOnePercentOfTotalSupply = onePercentOfTotalSupply * usdPerToken;
    const totalValueStakedUSD = totalValueLocked() === 0 ? usdValueOfOnePercentOfTotalSupply : totalValueLocked();

    // Step 6: Calculate APR.
    const apr = (annualizedRewardsValueUSD / totalValueStakedUSD) * 100;

    return apr;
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

  // const handleExpandClick = () => {
  //   setExpanded(!expanded);
  // };

  const handleModeChange = (event: React.MouseEvent<HTMLElement>, newMode: 'stake' | 'unstake' | null) => {
    if (newMode !== null) setMode(newMode);
    setSwapAmount('');
  };

  const handleAmountChange = (value: string) => {
    setSwapAmount(value);
  };

  // const handlePercentageAmount = (percent: number) => {
  //   const balanceToUse = mode === 'stake' ? balance : stakedAmount;
  //   const balanceNumber = parseFloat(formatEther(balanceToUse ?? 0n));
  //   const amount = (balanceNumber * percent) / 100;

  //   setSwapAmount(amount.toString());
  // };

  const refreshData = () => {
    refreshBalance();
    refreshDistributorInfo();
    setSwapAmount('');
  };

  function showTimeUntilCanUnstake(): boolean {
    if (!distributorInfo) return false;

    return !!hasLaunched && stakedAmount > 0n;
  }

  function needsApproval(): boolean {
    if (mode === 'unstake') return false;

    const txnAmount = swapAmount === '' ? 0n : parseEther(swapAmount);

    if (txnAmount === 0n) return false;

    return allowance !== undefined && allowance < txnAmount;
  }

  const displayApproval = needsApproval();

  const renderContent = (content: React.ReactNode) => {
    return isTokenBalanceLoading ? <Skeleton width="100%" /> : content;
  };

  const aprInfoBoxStyle = poolAPR() > 0 ? { border: '1px solid rgba(0, 255, 0, 0.7)', color: 'green' } : {};
  const aprText = poolAPR() > 0 ? 'green' : 'text.secondary';
  const infoBoxTypographyVariant = 'body1';
  const hasPendingRewards = pendingRewards > 0n;
  const pendingRewardsStyle = hasPendingRewards
    ? {
        border: '1px solid rgba(0, 255, 0, 0.7)',
        cursor: 'pointer',
        '&:hover': {
          border: '1px solid',
          BorderColor: secondaryColor,
          backgroundColor: 'rgba(128, 128, 128, 0.1)',
          color: secondaryColor,
        },
      }
    : {};

  const claimRewardsDisabled = !hasPendingRewards || !account.isConnected || !hasLaunched;
  const canUnstakeText = hasLaunched ? 'Stake to earn...' : 'Waiting on Burst...' + ApexBurstIcon;

  if (isTokenBalanceLoading) {
    return <BurstTokenCardSkeleton sx={{ height: '100%' }} />;
  }

  if (error) {
    return <BurstTokenCardSkeleton sx={{ height: '100%' }} />;
  }

  return (
    <Card sx={{ contentVisibility: 'auto' }}>
      <CardContent>
        <Stack spacing={1} sx={{ width: '100%' }}>
          <Stack spacing={1} direction={'column'}>
            {!hasLaunched && (
              <InfoBox sx={{ backgroundColor: secondaryColor }}>
                <Stack direction={'row'} spacing={1} alignItems={'center'}>
                  <ApexBurstIcon sx={{ color: 'white', marginRight: 1 }} />
                  <Typography variant={'body2'} color="text.primary">
                    Token has not yet burst!
                  </Typography>
                  <ApexBurstIcon sx={{ color: 'white', marginRight: 1 }} />
                </Stack>
              </InfoBox>
            )}
            <InfoBox>
              <Stack direction="row" spacing={1}>
                <Box>
                  <Typography variant={'body2'} color="text.secondary">
                    Next Epoch
                  </Typography>
                  {hasLaunched ? (
                    <Typography variant={'body1'}>{nextEpochTime}</Typography>
                  ) : (
                    <ApexBurstIcon sx={{ color: secondaryColor }} />
                  )}
                </Box>
                <Divider orientation="vertical" flexItem />
                <Box>
                  <Typography variant={'body2'} color="text.secondary">
                    Current Epoch
                  </Typography>
                  {hasLaunched ? (
                    <Typography variant={'body1'}>{Number(distributorInfo.currentEpoch ?? 0n)}</Typography>
                  ) : (
                    <ApexBurstIcon sx={{ color: secondaryColor }} />
                  )}
                </Box>
                <Divider orientation="vertical" flexItem />
                <Box>
                  <Typography variant={'body2'} color="text.secondary">
                    {tokenSymbol} Staked
                  </Typography>
                  <Typography variant={'body1'}>
                    {bigIntToShortScale(totalStaked)} / {numberToShortScale(totalSupply)}
                  </Typography>
                </Box>
              </Stack>
            </InfoBox>

            <Stack spacing={1} direction={'row'}>
              <Tooltip title={'$' + totalValueLocked().toLocaleString()}>
                <InfoBox>
                  <Typography variant={infoBoxTypographyVariant} color="text.secondary">
                    TVL
                  </Typography>
                  <Typography variant={infoBoxTypographyVariant}>
                    ${renderContent(numberToShortScale(totalValueLocked()))}
                  </Typography>
                </InfoBox>
              </Tooltip>
              <ClickAwayListener onClickAway={handleTooltipClose}>
                <Tooltip
                  title={
                    <Stack spacing={1} direction={'column'}>
                      <Stack spacing={1} direction={'row'}>
                        <Typography variant="body1" color="primary.main">
                          APR:
                        </Typography>
                        <Typography variant="body1">{poolAPR().toLocaleString() + '%'}</Typography>
                      </Stack>
                      <Typography variant="subtitle2" color={secondaryColor}>
                        This value is an estimate based on the total value locked in the pool.
                      </Typography>
                      <Typography variant="subtitle2" color={secondaryColor}>
                        If the pool has not launched yet, the TVL is estimated based on depositing 1% of the total
                        supply.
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
                        APR
                      </Typography>
                      <IconButton size="small" onClick={handleToolTip}>
                        <InfoOutlined sx={{ color: 'text.secondary', fontSize: 'small' }} />
                      </IconButton>
                    </Stack>
                    <Typography variant={infoBoxTypographyVariant} fontWeight={'bold'}>
                      {renderContent(numberToShortScale(poolAPR()))}%
                    </Typography>
                  </InfoBox>
                </Tooltip>
              </ClickAwayListener>
            </Stack>
            <Stack spacing={1} direction={'row'}>
              <Tooltip title={Number(formatEther(stakedAmount ?? 0n)).toLocaleString()}>
                <InfoBox>
                  <Typography variant={infoBoxTypographyVariant} color="text.secondary">
                    My Deposit
                  </Typography>
                  <Stack direction={'row'} spacing={0.5}>
                    <Typography variant={infoBoxTypographyVariant}>
                      {renderContent(bigIntToShortScale(stakedAmount))}
                    </Typography>
                    <Typography variant={infoBoxTypographyVariant} color="text.secondary">
                      {'('}${numberToShortScale(depositValueUSD())}
                      {')'}
                    </Typography>
                  </Stack>
                </InfoBox>
              </Tooltip>
              <Tooltip title={Number(formatEther(balance ?? 0n)).toLocaleString()}>
                <InfoBox>
                  <Typography variant={infoBoxTypographyVariant} color="text.secondary">
                    My Balance
                  </Typography>
                  <Stack direction={'row'} spacing={0.5}>
                    <Typography variant={infoBoxTypographyVariant}>
                      {renderContent(bigIntToShortScale(balance ?? 0n))}
                    </Typography>
                    <Typography variant={infoBoxTypographyVariant} color="text.secondary">
                      {'('}${numberToShortScale(walletValueUSD())}
                      {')'}
                    </Typography>
                  </Stack>
                </InfoBox>
              </Tooltip>
            </Stack>

            <Stack spacing={1} direction={'row'}>
              <Box sx={{ width: '50%' }}>
                <CustomTransactionButton
                  style={{ all: 'unset', width: '100%', cursor: claimRewardsDisabled ? 'default' : 'pointer' }}
                  client={client}
                  getTransactionData={handleClaimRewards}
                  buttonLabel=""
                  disabled={claimRewardsDisabled}
                  onTransactionConfirmed={refreshData}
                >
                  <InfoBox sx={pendingRewardsStyle}>
                    <Typography variant={infoBoxTypographyVariant} color={'text.secondary'}>
                      Pending Rewards
                    </Typography>
                    <Stack direction={isMobile ? 'column' : 'row'} spacing={isMobile ? 0.5 : 2}>
                      <Stack direction={'row'} spacing={0.5} justifyContent={'center'} flexWrap="wrap">
                        <Typography variant="body1">{renderContent(bigIntToShortScale(pendingRewards))}</Typography>
                        <Typography variant={infoBoxTypographyVariant} color="text.secondary">
                          {'('}${numberToShortScale(usdPerLP * Number(formatEther(pendingRewards)))}
                          {')'}
                        </Typography>
                        <Typography variant="body1">{`${tokenSymbol} LP`}</Typography>
                      </Stack>
                    </Stack>
                  </InfoBox>
                </CustomTransactionButton>
              </Box>
              <Box sx={{ width: '50%' }}>
                <InfoBox>
                  <Typography variant={infoBoxTypographyVariant} color="text.secondary">
                    Can Unstake In...
                  </Typography>
                  {hasLaunched ? (
                    <Typography variant={infoBoxTypographyVariant}>
                      {showTimeUntilCanUnstake() ? unstakeTime : canUnstakeText}
                    </Typography>
                  ) : (
                    <ApexBurstIcon sx={{ color: secondaryColor }} />
                  )}
                </InfoBox>
              </Box>
            </Stack>

            <InfoBox sx={{ backgroundColor: secondaryColor }}>
              <Stack direction={'row'} spacing={0.5} alignItems={'center'}>
                <WarningRounded sx={{ color: 'white', marginRight: 0 }} />
                <Typography variant={'body3'} color="text.primary">
                  Must be {Number(epochsToWithdraw)} epochs{' '}
                  {'(' + (epochDuration / 3600) * Number(epochsToWithdraw) + 'hrs)'} after your last claim to unstake.
                </Typography>
              </Stack>
            </InfoBox>
          </Stack>
          {hasLaunched && (
            <>
              {/* <CardActions disableSpacing sx={{ padding: 0, justifyContent: 'center' }}>
                <Tooltip title="Stake or Unstake">
                  <IconButton
                    onClick={handleExpandClick}
                    aria-expanded={expanded}
                    aria-label="show more"
                    sx={{
                      transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.3s ease-in-out',
                    }}
                  >
                    <ExpandMoreIcon
                      sx={{
                        color: 'primary.main',
                        '&:hover': {
                          color: secondaryColor,
                        },
                      }}
                    />
                  </IconButton>
                </Tooltip>
              </CardActions> */}
              {/* Buy/Sell Toggle */}
              {/* <Collapse in={expanded} timeout="auto" unmountOnExit> */}
              <CardContent sx={{ paddingTop: '0px !important', paddingBottom: '0px !important' }}>
                <Stack spacing={1} direction={'column'}>
                  <ToggleButtonGroup
                    color="primary"
                    value={mode}
                    exclusive
                    onChange={handleModeChange}
                    fullWidth
                    sx={{ mb: 2 }}
                  >
                    <ToggleButton value="stake">Stake</ToggleButton>
                    <ToggleButton value="unstake">Unstake</ToggleButton>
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
                          <TokenLogo tokenAddress={tokenAddress} alt="token logo" />
                          <Typography variant="body1" color={'text.primary'}>
                            {tokenSymbol}
                          </Typography>
                        </InputAdornment>
                      ),
                    }}
                    fullWidth
                    sx={{ mb: 2 }}
                  />

                  <Stack direction="column" spacing={1}>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                      {mode === 'stake' ? (
                        <AccountBalanceWalletTwoTone color="primary" sx={{ marginRight: 1 }} />
                      ) : (
                        <PoolOutlined color="primary" sx={{ marginRight: 1 }} />
                      )}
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
                          onClick={() => setSwapAmount(formatEther(mode === 'stake' ? balance : stakedAmount) ?? '')}
                        >
                          {toDisplay(mode === 'stake' ? balance : stakedAmount)}
                        </Typography>
                      )}
                    </Box>
                    {/* Default Amount Buttons */}
                    {/* <Stack
                      direction="row"
                      spacing={1}
                      sx={{ mb: 2 }}
                      justifyContent="center"
                      paddingLeft={1}
                      paddingRight={1}
                    >
                      {percentageButtons.map((percent) => (
                        <Button
                          key={percent}
                          variant="contained"
                          onClick={() => handlePercentageAmount(percent)}
                          sx={{
                            height: '24px',
                          }}
                          disabled={isTokenBalanceLoading || !account.isConnected || !hasLaunched}
                        >
                          {percent}%
                        </Button>
                      ))}
                    </Stack> */}
                    <Stack gap={1} direction={'column'} width={'100%'} paddingTop={0}>
                      {account.isConnected && displayApproval && hasLaunched && (
                        <CustomApproveButton
                          tokenAddress={tokenAddress}
                          tokenSymbol={tokenSymbol ?? ''}
                          tokenDecimals={18}
                          contractAddress={distributorAddress}
                          amount={swapAmount}
                        />
                      )}
                      {account.isConnected && !displayApproval && hasLaunched && (
                        <CustomTransactionButton
                          client={client}
                          getTransactionData={getStakeUnstakeData}
                          buttonLabel={
                            mode === 'stake' ? (currentEpoch() < 400 ? 'Stake' : 'Rewards Have Ended') : 'Unstake'
                          }
                          disabled={
                            (unstakeTime !== 'yes' && mode === 'unstake') ||
                            swapAmount === '' ||
                            swapAmount === '0' ||
                            currentEpoch() > 400 ||
                            !account.isConnected
                          }
                          onTransactionConfirmed={refreshData}
                        />
                      )}
                      {account.isConnected && hasPendingRewards && (
                        <Stack spacing={1} direction={'row'}>
                          <CustomTransactionButton
                            client={client}
                            getTransactionData={handleClaimRewards}
                            buttonLabel="Claim"
                            onTransactionConfirmed={refreshData}
                          />
                        </Stack>
                      )}
                    </Stack>
                    <Stack direction="row" justifyContent="center" alignItems={'center'} spacing={1}>
                      <Typography variant="subtitle2" color="text.primary">
                        Staking Contract Address:
                      </Typography>
                      <Tooltip title="View on Explorer" placement="top-end" disableInteractive>
                        <Typography
                          variant="subtitle2"
                          sx={{
                            color: 'text.secondary',
                            cursor: 'pointer',
                            '&:hover': { textDecoration: 'underline', color: 'primary.main' },
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            openExternalPage(distributorAddress as Address);
                          }}
                        >
                          {truncate(distributorAddress as Address, { nPrefix: isMobile ? 1 : 4, nSuffix: 4 })}
                        </Typography>
                      </Tooltip>
                      <Tooltip
                        title="Copy to Clipboard"
                        placement="top-end"
                        disableInteractive
                        onClick={(e) => {
                          e.stopPropagation();
                          copyToClipboard(distributorAddress as Address);
                        }}
                        sx={{ paddingRight: '0px !important', paddingLeft: '0px !important' }}
                      >
                        <IconButton size="small">
                          <ContentCopyOutlined fontSize="small" color="primary" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Stack>
                </Stack>
              </CardContent>
              {/* </Collapse> */}
            </>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default BurstStaking;
