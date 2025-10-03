import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  IconButton,
  Collapse,
  TextField,
  Button,
  ToggleButtonGroup,
  ToggleButton,
  Stack,
  Skeleton,
  Box,
  Tooltip,
  CardHeader,
  Grid,
  ClickAwayListener,
  useTheme,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { CustomModal, InfoBox, ModalContent, PoolInfo, ThirdwebTransactionData } from '@/config/types';
import useGetWalletBalance from '@/hooks/Core/useGetWalletBalance';
import useGetAllowance from '@/hooks/Core/useGetAllowance';
import ADDRESSES from '@/config/constants/contracts';
import { ChainId } from '@/config/chains';
import TokenLogo from '../Custom/TokenLogo';
import { Address, formatEther, formatUnits, parseEther, zeroAddress } from 'viem';
import useGetStakingPoolUserInfo from '@/hooks/Core/useGetStakingPoolUserInfo';
import useGetStakingPoolPendingRewards from '@/hooks/Core/useGetStakingPoolPendingRewards';
import { bigIntToShortScale, numberToShortScale, toDisplay } from '@/functions/toDisplayValue';
import { AccountBalanceWalletTwoTone, InfoOutlined, PoolOutlined, RefreshOutlined } from '@mui/icons-material';
import { bifknchefv2Abi } from '@/config/abi';
import useGetTokenAddressByLPAddress from '@/hooks/Core/useGetTokenAddressByLPAddress';
import useGetTokenNameSymbol from '@/hooks/Core/useGetTokenNameSymbol';
import { useHandleNavigation } from '@/hooks/Core/useHandleNavigation';
import useGetReserves from '@/hooks/Core/useGetReserves';
import { calculateLiquidityUSDToNumber, calculatePriceUSDToNumber } from '@/functions/calculateTokenMetrics';
import useGetAmountsForLP from '@/hooks/Core/useGetAmountsForLP';
import { useStakingPoolInfo } from '@/providers/StakingPoolInfoProvider';
import useGetStakingPoolPendingBonusRewardsPerSecond from '@/hooks/Core/useGetStakingPoolPendingBonusRewardsPerSecond';
import { allowedWallets } from '@/config/constants/constants';
import useGetStakingPoolPendingBonusRewardsBalance from '@/hooks/Core/useGetStakingPoolPendingBonusRewardsBalance';
import BIFKNWrapper from '../Trade/BIFKNWrapper';
import useGetWrapperFor314Token from '@/hooks/Core/useGetWrapperFor314Token';
import useGetDeployedTokenInfo from '@/hooks/Core/useGetDeployedTokenInfo';
import useGetTokenPriceInUSD from '@/hooks/Core/useGetTokenPriceInUSD';
import SubscriptNumber from '../Custom/SubscriptNumber';
import CustomApproveButton from '../Custom/CustomApproveButton';
import { ApexItIcon } from '@/config/svgIcons';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';
import { toWei } from 'thirdweb';

const StakingCard = ({
  chefAddress,
  poolInfo,
  staked,
  filterText,
}: {
  chefAddress: Address;
  poolInfo: PoolInfo;
  staked: boolean;
  filterText: string;
}) => {
  const stakeText = 'Stake';
  const unstakeText = 'Unstake';
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const [expanded, setExpanded] = useState(false);
  const [selectedAction, setSelectedAction] = useState('deposit');
  const [amount, setAmount] = useState('');
  const navigateToToken = useHandleNavigation();
  const nativeAddress = ADDRESSES.WNATIVE_ADDRESS[activeChainId];
  const { apexPriceUSD, nativePriceUSD } = useStakingPoolInfo();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const theme = useTheme();
  const secondaryColor = theme.palette.secondary.main;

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

  const [balance, symbol, decimals, balanceLoading, , refreshBalance] = useGetWalletBalance(poolInfo?.stakeToken);
  const [allowance] = useGetAllowance(poolInfo?.stakeToken, ADDRESSES.BIFKNCHEFV2_ADDRESS[activeChainId]);
  const [stakedAmount, stakedAmountLoading, , refreshStakedAmount] = useGetStakingPoolUserInfo(
    chefAddress,
    poolInfo?.poolId,
  );
  const [pendingRewards, , , refreshPending] = useGetStakingPoolPendingRewards(chefAddress, poolInfo?.poolId);

  const [bonusRewardTokenPerSecond] = useGetStakingPoolPendingBonusRewardsPerSecond(poolInfo?.rewarder as Address);
  const [bonusRewardBalance] = useGetStakingPoolPendingBonusRewardsBalance(poolInfo?.rewarder as Address);
  const [tokenAddress, ,] = useGetTokenAddressByLPAddress(poolInfo?.stakeToken);
  const [tokenBasicInfo, ,] = useGetTokenNameSymbol(tokenAddress ?? poolInfo?.stakeToken);
  // If tokenAddress is undefined then it's a single-sided pool, use the poolInfo.stakeToken (single-sided) to get the reserves
  const [wrapperAddress] = useGetWrapperFor314Token(tokenAddress ?? poolInfo?.stakeToken);
  const [reserves, ,] = useGetReserves(tokenAddress ?? poolInfo?.stakeToken);
  const [bonusTokenInfo, ,] = useGetDeployedTokenInfo(pendingRewards?.bonusTokenAddress);
  const [bonusReserves, ,] = useGetReserves(bonusTokenInfo?.tokenAddress ?? zeroAddress);

  const [, , bonusDecimals, , ,] = useGetWalletBalance(pendingRewards?.bonusTokenAddress ?? zeroAddress);

  const [amountsOut, ,] = useGetAmountsForLP(tokenAddress ?? poolInfo?.stakeToken, poolInfo?.totalStaked ?? 0n);
  const [amountPerLP, ,] = useGetAmountsForLP(tokenAddress ?? poolInfo?.stakeToken, toWei('1'));
  const [totalDepositedByUser, ,] = useGetAmountsForLP(tokenAddress ?? poolInfo?.stakeToken, stakedAmount ?? 0n);

  const isBonusA314Token = !bonusTokenInfo || bonusTokenInfo?.tokenAddress !== zeroAddress;

  const [bonusTokenPrice] = useGetTokenPriceInUSD(
    isBonusA314Token ? null : (pendingRewards?.bonusTokenAddress as Address),
    true,
  );

  const usdPerLP = calculateLiquidityUSDToNumber(
    { reserves: { nativeReserve: amountPerLP?.nativeAmount } },
    nativePriceUSD,
  );

  const usdPerToken = calculatePriceUSDToNumber(reserves ? { reserves: reserves } : null, nativePriceUSD);

  const usdPerBonusToken = calculatePriceUSDToNumber(
    bonusReserves ? { reserves: bonusReserves } : null,
    nativePriceUSD,
  );

  const isSingleSided = tokenAddress === undefined;

  const anchorId = 'tooltip-anchor' + poolInfo?.poolId?.toString();
  const depositedTokenBreakdown = isSingleSided ? (
    <Stack direction={'row'} spacing={0.5}>
      <Typography variant="body1" color="primary.main">
        {tokenBasicInfo?.symbol}:
      </Typography>
      <Typography>{Number(formatEther(stakedAmount ?? 0n)).toLocaleString()}</Typography>
    </Stack>
  ) : (
    <Stack spacing={1} direction={'column'}>
      <Stack spacing={1} direction={'row'}>
        <Typography variant="body1" color="error.main">
          AVAX:
        </Typography>
        <Typography variant="body1">{`${Number(formatEther(totalDepositedByUser?.nativeAmount ?? 0n)).toLocaleString()}`}</Typography>
      </Stack>
      <Stack spacing={1} direction={'row'}>
        <Typography variant="body1" color="primary.main">
          {tokenBasicInfo?.symbol}:
        </Typography>
        <Typography variant="body1">{`${Number(formatUnits(totalDepositedByUser?.tokenAmount ?? 0n, tokenBasicInfo?.decimals ?? 18)).toLocaleString()}`}</Typography>
      </Stack>
    </Stack>
  );

  const totalAnchorId = 'total-tooltip-anchor' + poolInfo?.poolId?.toString();
  const totalDepositedTokenBreakdown = isSingleSided ? (
    <Stack direction={'row'} spacing={0.5}>
      <Typography variant="body1" color="primary.main">
        {tokenBasicInfo?.symbol}:
      </Typography>
      <Typography>{Number(formatEther(poolInfo?.totalStaked ?? 0n)).toLocaleString()}</Typography>
    </Stack>
  ) : (
    <Stack spacing={1} direction={'column'}>
      <Stack spacing={1} direction={'row'}>
        <Typography variant="body1" color="error.main">
          AVAX:
        </Typography>
        <Typography variant="body1">{`${Number(formatEther(amountsOut?.nativeAmount ?? 0n)).toLocaleString()}`}</Typography>
      </Stack>
      <Stack spacing={1} direction={'row'}>
        <Typography variant="body1" color="primary.main">
          {tokenBasicInfo?.symbol}:
        </Typography>
        <Typography variant="body1">{`${Number(formatUnits(amountsOut?.tokenAmount ?? 0n, tokenBasicInfo?.decimals ?? 18)).toLocaleString()}`}</Typography>
      </Stack>
    </Stack>
  );

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  const handleDeposit = (): ThirdwebTransactionData => {
    const value = parseEther(amount);
    if (poolInfo?.poolId === undefined) throw new Error('Pool ID is undefined');

    return {
      address: chefAddress,
      abi: bifknchefv2Abi,
      chain: account.chain,
      method: 'stake',
      params: [poolInfo?.poolId, value],
      preparingMessage: 'Preparing deposit transaction...',
      pendingMessage: 'Depositing...',
      successMessage: 'Deposited tokens successfully!',
    };
  };

  const handleWithdraw = (): ThirdwebTransactionData => {
    const value = parseEther(amount);
    if (poolInfo?.poolId === undefined) throw new Error('Pool ID is undefined');

    return {
      address: chefAddress,
      abi: bifknchefv2Abi,
      chain: account.chain,
      method: 'unstake',
      params: [poolInfo?.poolId, value],
      preparingMessage: 'Preparing withdraw transaction...',
      pendingMessage: 'Withdrawing...',
      successMessage: 'Withdrew successfully!',
    };
  };

  const handleClaimRewards = (): ThirdwebTransactionData => {
    if (poolInfo?.poolId === undefined) throw new Error('Pool ID is undefined');

    return {
      address: chefAddress,
      abi: bifknchefv2Abi,
      chain: account.chain,
      method: 'claimRewards',
      params: [poolInfo?.poolId],
      preparingMessage: 'Preparing claim rewards transaction...',
      pendingMessage: 'Claiming rewards...',
      successMessage: 'Rewards claimed successfully!',
    };
  };

  const handleAutoCompound = (): ThirdwebTransactionData => {
    return {
      address: chefAddress,
      abi: bifknchefv2Abi,
      chain: account.chain,
      method: 'autoCompound',
      params: [],
      preparingMessage: 'Preparing compound transaction...',
      pendingMessage: 'Compounding...',
      successMessage: 'Compounded successfully!',
    };
  };

  const handleAutoStake = (): ThirdwebTransactionData => {
    if (poolInfo?.poolId === undefined) throw new Error('Pool ID is undefined');

    return {
      address: chefAddress,
      abi: bifknchefv2Abi,
      chain: account.chain,
      method: 'autoStake',
      params: [poolInfo?.poolId],
      preparingMessage: 'Preparing auto stake transaction...',
      pendingMessage: 'Auto depositing...',
      successMessage: 'Auto deposited successfully!',
    };
  };

  const totalValueLocked = () => {
    return isSingleSided
      ? usdPerToken * Number(formatEther(poolInfo?.totalStaked ?? 0n))
      : calculateLiquidityUSDToNumber(
          amountsOut ? { reserves: { nativeReserve: amountsOut?.nativeAmount } } : null,
          nativePriceUSD,
        );
  };

  const depositValueUSD = () => {
    return (isSingleSided ? usdPerToken : usdPerLP) * Number(formatEther(stakedAmount));
  };

  const walletValueUSD = () => {
    return (isSingleSided ? usdPerToken : usdPerLP) * Number(formatEther(balance ?? 0n));
  };

  const poolAPR = () => {
    const rewardsPerSecond = parseFloat(formatEther(poolInfo?.apexPerSecond ?? 0n));
    const rewardTokenPriceUSD = parseFloat(apexPriceUSD);
    const secondsInYear = 60 * 60 * 24 * 365;

    const totalValueStakedUSD = totalValueLocked();
    // calculate APY
    const rewardsPerYear = rewardsPerSecond * secondsInYear;
    const totalRewardsValuePerYearUSD = rewardsPerYear * rewardTokenPriceUSD;
    const apr = (totalRewardsValuePerYearUSD / totalValueStakedUSD) * 100;

    return apr;
  };

  const poolBonusAPR = () => {
    const rewardsPerSecond = parseFloat(formatEther(bonusRewardTokenPerSecond ?? 0n));
    const rewardTokenPriceUSD = isBonusA314Token ? usdPerBonusToken : Number(bonusTokenPrice);
    const availableBonusRewards = parseFloat(formatEther(bonusRewardBalance ?? 0n));
    const bonusDurationDays = availableBonusRewards / rewardsPerSecond / 60 / 60 / 24;
    const secondsInBonusPeriod = 60 * 60 * 24 * bonusDurationDays;

    const totalValueStakedUSD = totalValueLocked();

    // Calculate the total rewards for the bonus period
    const rewardsPerBonusPeriod = rewardsPerSecond * secondsInBonusPeriod;
    const totalRewardsValuePerBonusPeriodUSD = rewardsPerBonusPeriod * rewardTokenPriceUSD;

    // Annualized bonus rewards
    const annualizedRewardsValueUSD = (totalRewardsValuePerBonusPeriodUSD / bonusDurationDays) * 365;

    // Calculate APR
    const apr = (annualizedRewardsValueUSD / totalValueStakedUSD) * 100;

    return apr;
  };

  function needsApproval(): boolean {
    const txnAmount = amount === '' ? 0n : parseEther(amount);

    if (txnAmount === 0n) return false;

    return allowance !== undefined && allowance < txnAmount;
  }

  const displayApproval = needsApproval();

  const handleExpandClick = () => {
    setExpanded(!expanded);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleActionChange = (event: any, newAction: React.SetStateAction<string>) => {
    if (newAction === null) return;
    setSelectedAction(newAction);
  };

  const refreshData = () => {
    refreshBalance();
    refreshStakedAmount();
    refreshPending();
    setAmount('');
  };

  const renderContent = (content: React.ReactNode) => {
    return balanceLoading ? <Skeleton width="100%" /> : content;
  };

  const hasPendingRewards = (pendingRewards?.pendingApex ?? 0n) > 0n || (pendingRewards?.pendingBonus ?? 0n) > 0n;
  const hasBonusToken = poolInfo?.rewarder !== zeroAddress && poolInfo?.rewarder !== undefined;
  const cardTitle = tokenAddress !== undefined ? tokenBasicInfo?.symbol + ' LP' : symbol ?? '';
  const approveTokenText = (isSingleSided ? symbol : tokenBasicInfo?.symbol + ' LP') ?? '';
  const aprInfoBoxStyle = poolAPR() > 0 ? { border: '1px solid rgba(0, 255, 0, 0.7)', color: 'green' } : {};
  const aprText = poolAPR() > 0 ? 'green' : 'text.secondary';
  const pendingRewardsStyle = hasPendingRewards
    ? {
        border: '1px solid rgba(0, 255, 0, 0.7)',
      }
    : {};

  // This is to prevent the card from rendering if the user has no balance and is not staked
  // Use for the 'My Farms' filter
  if (staked && (stakedAmount ?? 0n) === 0n) return null;

  const textToSearch =
    cardTitle +
    (poolInfo?.stakeToken ?? '') +
    tokenAddress +
    (tokenBasicInfo?.symbol ?? '') +
    (tokenBasicInfo?.name ?? '') +
    (hasBonusToken ? pendingRewards?.bonusTokenSymbol : '') +
    (hasBonusToken ? pendingRewards?.bonusTokenAddress : '');

  const search = filterText.toLowerCase();
  if (search.length > 0 && poolInfo !== undefined) {
    if (!textToSearch.toLowerCase().includes(search)) {
      return null;
    }
  }

  const borderColor = () => {
    if (poolInfo?.poolId === 0n) return secondaryColor;
    // use default border color
    return '';
  };

  const infoBoxTypographyVariant = 'body1';
  const canViewPoolDetails = allowedWallets.includes(account.address ?? '');
  const hasBonusRewardsLeft = hasBonusToken && (bonusRewardBalance ?? 0n) > 0n;

  return (
    <Grid item xs={12} sm={6} md={4} lg={4}>
      <Card sx={{ contentVisibility: 'auto', borderColor: borderColor }}>
        <CardHeader
          title={
            <Stack spacing={1} direction={'column'} justifyContent={'space-between'}>
              {canViewPoolDetails && (
                <Stack spacing={1} direction={'column'}>
                  <Stack spacing={1} direction={'row'}>
                    <Typography variant="h5" color="yellow">
                      id: {Number(poolInfo?.poolId)}
                    </Typography>
                    <Typography variant="h5" color="yellow">
                      alloc: {Number(poolInfo?.allocationPoints)}
                    </Typography>
                    <Typography variant="h5" color="yellow">
                      multi: {Number(poolInfo?.bonusMultiplier)}
                    </Typography>
                    <Typography variant="h5" color="yellow">
                      apexPerSecond: {Number(formatEther(poolInfo?.apexPerSecond ?? 0n)).toFixed(4)}
                    </Typography>
                  </Stack>
                  <Stack spacing={1} direction={'row'}>
                    <Typography variant="h5" color="yellow">
                      bonusPerSecond: {Number(formatEther(bonusRewardTokenPerSecond ?? 0n)).toFixed(6)}
                    </Typography>
                    <Typography variant="h5" color="yellow">
                      bonusBalance: {bigIntToShortScale(bonusRewardBalance ?? 0n)}
                    </Typography>
                  </Stack>
                  <Stack spacing={1} direction={'row'}>
                    <Typography variant="h5" color="yellow">
                      totalStaked: {Number(formatEther(poolInfo?.totalStaked ?? 0n)).toFixed(4)}
                    </Typography>
                  </Stack>
                </Stack>
              )}
              <Stack spacing={1} direction={'row'} justifyContent={'space-between'}>
                <Stack spacing={1} direction={'row'} alignItems={'end'}>
                  <TokenLogo
                    style={{ height: '40px', width: '40px', zIndex: 9999 }}
                    tokenAddress={tokenAddress ?? poolInfo?.stakeToken}
                    alt={`${symbol} logo`}
                  />
                  {tokenAddress !== undefined ? (
                    <TokenLogo
                      style={{ height: '40px', width: '40px', marginLeft: '-13px' }}
                      tokenAddress={nativeAddress}
                      alt={'avax logo'}
                    />
                  ) : null}
                  <Typography variant="h5">{cardTitle}</Typography>
                  {isSingleSided && wrapperAddress && wrapperAddress !== zeroAddress && (
                    <Tooltip
                      title={'Apex your tokens'}
                      placement="top-end"
                      disableInteractive
                      onClick={() => handleOpenModal()}
                    >
                      <IconButton size="small" sx={{ marginLeft: '0px !important' }}>
                        <ApexItIcon />
                      </IconButton>
                    </Tooltip>
                  )}
                </Stack>
                <Stack spacing={0} direction={'row'} alignItems={'center'}>
                  <Box
                    sx={{
                      backgroundColor: 'transparent',
                      border: '1px solid',
                      borderColor: secondaryColor,
                      color: secondaryColor,
                      borderRadius: '20px',
                      padding: '5px 8px',
                      fontSize: '16px',
                      display: hasBonusRewardsLeft ? 'block' : 'none',
                    }}
                  >
                    BONUS
                  </Box>
                  {poolInfo?.poolId === 0n && (
                    <Tooltip title="Refresh">
                      <IconButton onClick={() => refreshData()}>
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
                  )}
                </Stack>
              </Stack>
            </Stack>
          }
          subheader={
            <Stack spacing={1} direction={'row'} justifyContent={'space-between'}>
              <Typography variant="body2">
                {'Rewards: APEX ' +
                  (hasBonusRewardsLeft && pendingRewards ? '+ ' + pendingRewards?.bonusTokenSymbol : '')}
              </Typography>
            </Stack>
          }
          subheaderTypographyProps={{ variant: 'body2' }}
          sx={{ paddingBottom: '0px !important' }}
        />
        <CardContent sx={{ paddingBottom: '0px !important', paddingTop: '5px !important' }}>
          <Stack spacing={1} sx={{ width: '100%' }}>
            <Stack spacing={1} direction={'column'}>
              <Stack spacing={1} direction={'row'}>
                <Tooltip
                  title={totalDepositedTokenBreakdown}
                  PopperProps={{
                    anchorEl: document.getElementById(totalAnchorId),
                    modifiers: [
                      {
                        name: 'offset',
                        options: {
                          offset: [30, -10],
                        },
                      },
                    ],
                  }}
                >
                  <InfoBox id={totalAnchorId}>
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
                            APEX:
                          </Typography>
                          <Typography variant="body1">{poolAPR().toLocaleString() + '%'}</Typography>
                        </Stack>
                        {hasBonusRewardsLeft && poolBonusAPR() > 0 && (
                          <Stack spacing={1} direction={'row'}>
                            <Typography variant="body1" color="primary.main">
                              {pendingRewards?.bonusTokenSymbol}:{' '}
                            </Typography>
                            <Typography variant="body1">{poolBonusAPR().toLocaleString() + '%'}</Typography>
                          </Stack>
                        )}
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
                        {renderContent(numberToShortScale(poolAPR() + (hasBonusRewardsLeft ? poolBonusAPR() : 0)))}%
                      </Typography>
                    </InfoBox>
                  </Tooltip>
                </ClickAwayListener>
              </Stack>
              <Stack spacing={1} direction={'row'}>
                <Tooltip
                  title={depositedTokenBreakdown}
                  PopperProps={{
                    anchorEl: document.getElementById(anchorId),
                    modifiers: [
                      {
                        name: 'offset',
                        options: {
                          offset: [30, -10],
                        },
                      },
                    ],
                  }}
                >
                  <InfoBox id={anchorId}>
                    <Typography variant={infoBoxTypographyVariant} color="text.secondary">
                      My Deposit
                    </Typography>
                    <Stack direction={'row'} spacing={0.5}>
                      <Typography variant={infoBoxTypographyVariant}>
                        {renderContent(bigIntToShortScale(stakedAmount)) + (isSingleSided ? '' : ' LP')}
                      </Typography>
                      <Typography variant={infoBoxTypographyVariant} color="text.secondary">
                        {'('}${numberToShortScale(depositValueUSD())}
                        {')'}
                      </Typography>
                    </Stack>
                  </InfoBox>
                </Tooltip>
                <Tooltip title={Number(formatEther(balance ?? 0n)).toLocaleString()}>
                  <InfoBox sx={{ overflow: 'auto' }}>
                    <Typography variant={infoBoxTypographyVariant} color="text.secondary">
                      My Balance
                    </Typography>
                    <Stack direction={'row'} spacing={0.5}>
                      <Typography variant={infoBoxTypographyVariant}>
                        {renderContent(bigIntToShortScale(balance ?? 0n)) + (isSingleSided ? '' : ' LP')}
                      </Typography>
                      <Typography variant={infoBoxTypographyVariant} color="text.secondary">
                        {'('}${numberToShortScale(walletValueUSD())}
                        {')'}
                      </Typography>
                    </Stack>
                  </InfoBox>
                </Tooltip>
              </Stack>

              <InfoBox sx={pendingRewardsStyle}>
                <Typography variant={infoBoxTypographyVariant} color={'text.secondary'}>
                  Pending Rewards
                </Typography>
                <Stack direction={'column'} spacing={0.5}>
                  <Stack direction={'row'} spacing={1} justifyContent={'center'}>
                    <Typography variant="body1">
                      {renderContent(bigIntToShortScale(pendingRewards?.pendingApex ?? 0n))}
                    </Typography>
                    <Typography variant={infoBoxTypographyVariant} color="text.secondary">
                      {'('}$
                      {numberToShortScale(
                        Number(apexPriceUSD) * Number(formatEther(pendingRewards?.pendingApex ?? 0n)),
                      )}
                      {')'}
                    </Typography>
                    <Typography variant="body1">{renderContent('APEX')}</Typography>
                  </Stack>
                  {poolInfo?.rewarder !== zeroAddress && hasBonusRewardsLeft && (
                    <Stack direction={'row'} spacing={1} alignItems={'center'} justifyContent={'center'}>
                      <Typography variant="body1">
                        {renderContent(
                          <SubscriptNumber
                            value={Number(formatUnits(pendingRewards?.pendingBonus ?? 0n, bonusDecimals ?? 18))}
                            precision={2}
                          />,
                        )}
                      </Typography>
                      <Typography variant={'body1'} color="text.secondary">
                        {'('}$
                        {numberToShortScale(
                          Number(isBonusA314Token ? usdPerBonusToken : Number(bonusTokenPrice)) *
                            Number(formatEther(pendingRewards?.pendingBonus ?? 0n)),
                        )}
                        {')'}
                      </Typography>
                      <Typography variant="body1">{renderContent(pendingRewards?.bonusTokenSymbol)}</Typography>
                    </Stack>
                  )}
                </Stack>
              </InfoBox>
              {hasPendingRewards && (
                <Stack spacing={1} direction={'row'}>
                  <CustomTransactionButton
                    client={client}
                    getTransactionData={handleClaimRewards}
                    buttonLabel="Claim"
                    onTransactionConfirmed={refreshData}
                  />
                  {poolInfo?.poolId !== undefined && poolInfo?.poolId === 0n && (
                    <CustomTransactionButton
                      style={{
                        whiteSpace: 'nowrap', // Prevent text from wrapping
                        overflow: 'hidden', // Hide overflow text
                        textOverflow: 'ellipsis', // Add ellipsis if text overflows
                      }}
                      client={client}
                      getTransactionData={handleAutoCompound}
                      buttonLabel="MAX APEX"
                      onTransactionConfirmed={refreshData}
                    >
                      <Tooltip title="Compounds the APEX rewards directly into the single-sided APEX staking pool and claims any bonus rewards for you">
                        <InfoOutlined sx={{ color: 'text.primary', fontSize: 'small' }} />
                      </Tooltip>
                    </CustomTransactionButton>
                  )}
                  {poolInfo?.poolId !== undefined && poolInfo?.poolId > 0n && (
                    <CustomTransactionButton
                      style={{
                        whiteSpace: 'nowrap', // Prevent text from wrapping
                        overflow: 'hidden', // Hide overflow text
                        textOverflow: 'ellipsis', // Add ellipsis if text overflows
                      }}
                      client={client}
                      getTransactionData={handleAutoStake}
                      buttonLabel="MAX APEX"
                      onTransactionConfirmed={refreshData}
                    >
                      <Tooltip title="Compounds the APEX rewards directly into the single-sided APEX staking pool and claims any bonus rewards for you">
                        <InfoOutlined sx={{ color: 'text.primary', fontSize: 'small' }} />
                      </Tooltip>
                    </CustomTransactionButton>
                  )}
                </Stack>
              )}
            </Stack>
          </Stack>
        </CardContent>
        <CardActions disableSpacing sx={{ padding: 0, justifyContent: 'center' }}>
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
        </CardActions>
        <Collapse in={expanded} timeout="auto" unmountOnExit>
          <CardContent sx={{ paddingTop: '0px !important' }}>
            <Stack gap={1} direction={'column'}>
              <ToggleButtonGroup
                color="primary"
                exclusive
                value={selectedAction}
                onChange={handleActionChange}
                fullWidth
              >
                <ToggleButton value="deposit">{stakeText}</ToggleButton>
                <ToggleButton value="withdraw">{unstakeText}</ToggleButton>
              </ToggleButtonGroup>
              <TextField
                label=""
                placeholder="Amount"
                variant="outlined"
                type="number"
                onScroll={(e) => e.preventDefault()}
                value={amount}
                onChange={(event) => {
                  // Use a regex to check if the input value is numeric or contains only a single decimal point
                  const value = event.target.value;
                  if (value === '' || value === '0' || /^\d*\.?\d*$/.test(value)) {
                    setAmount(value);
                  }
                }}
                error={amount.length > 0 && Number(amount) <= 0}
                helperText={amount.length > 0 && Number(amount) <= 0 ? 'Amount must be greater than 0' : ''}
              />
              {selectedAction === 'deposit' && (
                <>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                    <AccountBalanceWalletTwoTone color="primary" sx={{ marginRight: 1 }} />
                    {balanceLoading ? (
                      <Skeleton width={'50px'} />
                    ) : (
                      <Typography
                        sx={{
                          cursor: 'pointer',
                          '&:hover': { textDecoration: 'underline', color: 'primary.main' },
                          color: 'text.primary',
                        }}
                        variant="body2"
                        onClick={() => setAmount(formatEther(balance ?? 0n) ?? '')}
                      >
                        {toDisplay(balance ?? 0n)}
                      </Typography>
                    )}
                  </Box>
                  {displayApproval && (
                    <CustomApproveButton
                      tokenAddress={poolInfo?.stakeToken as Address}
                      tokenSymbol={approveTokenText}
                      tokenDecimals={decimals ?? 18}
                      contractAddress={chefAddress}
                      amount={amount}
                    />
                  )}
                  {!displayApproval && amount !== '' && amount !== '0' && (
                    <CustomTransactionButton
                      client={client}
                      getTransactionData={handleDeposit}
                      buttonLabel={stakeText}
                      onTransactionConfirmed={refreshData}
                    />
                  )}
                  {(balance ?? 0n) === 0n && poolInfo?.poolId !== 0n && (
                    <Button
                      variant="contained"
                      sx={{ textTransform: 'none' }}
                      onClick={() => navigateToToken('trade', tokenAddress)}
                    >
                      {!isSingleSided ? 'ADD LIQUIDITY' : 'BUY ' + symbol}
                    </Button>
                  )}
                  {poolInfo?.poolId == 0n && (
                    <Button
                      variant="contained"
                      onClick={() => navigateToToken('trade', poolInfo?.stakeToken as Address)}
                    >
                      BUY APEX
                    </Button>
                  )}
                </>
              )}
              {selectedAction === 'withdraw' && (
                <>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                    <PoolOutlined color="primary" sx={{ marginRight: 1 }} />
                    {stakedAmountLoading ? (
                      <Skeleton width={'50px'} />
                    ) : (
                      <Typography
                        sx={{
                          cursor: 'pointer',
                          '&:hover': { textDecoration: 'underline', color: 'primary.main' },
                          color: 'text.primary',
                        }}
                        variant="body2"
                        onClick={() => setAmount(formatEther(stakedAmount ?? 0n) ?? '')}
                      >
                        {toDisplay(stakedAmount ?? 0n)}
                      </Typography>
                    )}
                  </Box>
                  {stakedAmount !== undefined && stakedAmount > 0n && amount !== '' && amount !== '0' && (
                    <CustomTransactionButton
                      client={client}
                      getTransactionData={handleWithdraw}
                      buttonLabel={unstakeText}
                      onTransactionConfirmed={refreshData}
                    />
                  )}
                </>
              )}
            </Stack>
          </CardContent>
        </Collapse>
      </Card>
      <CustomModal open={isModalOpen} onClose={handleCloseModal}>
        <ModalContent>
          <BIFKNWrapper wrappedTokenAddress={poolInfo?.stakeToken as Address} />
        </ModalContent>
      </CustomModal>
    </Grid>
  );
};

export default StakingCard;
