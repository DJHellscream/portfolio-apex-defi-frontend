import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import {
  Card,
  CardContent,
  FormControlLabel,
  Checkbox,
  LinearProgress,
  Stack,
  TextField,
  Typography,
  useTheme,
  Divider,
  Collapse,
  InputAdornment,
  Box,
} from '@mui/material';
import CustomTransactionButton from '../../Custom/CustomTransactionButton';
import { client } from '@/client';
import { PREMIER_ABI } from '@/config/abi';
import {
  PremierParameters,
  VestingParameters,
  PremierState,
  ThirdwebTransactionData,
  PremierInfo,
  PhaseParameters,
  PremierCalculatedState,
} from '@/config/types';
import { Address, isAddress, toEther, toWei } from 'thirdweb';
import { useEffect, useMemo, useState } from 'react';
import { zeroAddress } from 'viem';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs from 'dayjs';
import useGetLaunchFee from '@/hooks/Premier/useGetLaunchFee';
import { CheckCircle } from '@mui/icons-material';
import { useWalletBalance } from 'thirdweb/react';
import TokenLogo from '../../Custom/TokenLogo';
import ADDRESSES from '@/config/constants/contracts';
import { ChainId } from '@/config/chains';
import useGetAllowance from '@/hooks/Core/useGetAllowance';
import CustomApproveButton from '../../Custom/CustomApproveButton';
import CustomDateTimePicker from '@/components/Custom/CustomDateTimePicker';

interface PremierManageSettingsProps {
  premierInfo: PremierInfo;
  refetchPremierInfo: () => void;
}

const PremierManageSettings = ({ premierInfo, refetchPremierInfo }: PremierManageSettingsProps) => {
  const theme = useTheme();
  const account = useActiveWalletContext();
  const walletAddress = account?.address as Address;
  const activeChainId: ChainId = account?.chainId;
  const [premierParameters, setPremierParameters] = useState<PremierParameters>({
    token: zeroAddress,
    name: '',
    teamWallet: zeroAddress,
    startTime: '',
    duration: '',
    tokenPriceInAvax: '',
    amountOfTokensToSell: '',
  });
  const [vestingParameters, setVestingParameters] = useState<VestingParameters>({
    totalDuration: '',
    cliffDuration: '',
    tgePercentage: '',
    hasVesting: false,
    cliffAccumulates: false,
  });
  const [whitelistPhaseParameters, setWhitelistPhaseParameters] = useState<PhaseParameters>({
    minAvax: '',
    maxAvax: '',
  });
  const [stakingPhaseParameters, setStakingPhaseParameters] = useState<PhaseParameters>({
    minAvax: '',
    maxAvax: '',
  });
  const [publicPhaseParameters, setPublicPhaseParameters] = useState<PhaseParameters>({
    minAvax: '',
    maxAvax: '',
  });
  const [readyForReview, setReadyForReview] = useState<boolean>(false);
  const [isApproved, setIsApproved] = useState<boolean>(false);
  const [canDepositTokens, setCanDepositTokens] = useState<boolean>(false);
  const [canWithdrawFunds, setCanWithdrawFunds] = useState<boolean>(false);
  const [canClaimUnsoldTokens, setCanClaimUnsoldTokens] = useState<boolean>(false);
  const [unsoldTokens, setUnsoldTokens] = useState<number>(0);
  const [showLoading, setShowLoading] = useState(true);
  const [enableEdit, setEnableEdit] = useState(false);

  const [launchFee] = useGetLaunchFee(premierInfo?.premierAddress);

  const { data: tokenBalance, isLoading: isLoadingBalance } = useWalletBalance({
    chain: account.chain,
    address: account.address,
    client,
    tokenAddress: premierInfo?.premierDetails?.token,
  });

  const { data: contractTokenBalance } = useWalletBalance({
    chain: account.chain,
    address: premierInfo.premierAddress,
    client,
    tokenAddress: premierInfo?.premierDetails?.token,
  });

  const { data: nativeBalance, isLoading: isLoadingNativeBalance } = useWalletBalance({
    chain: account.chain,
    address: account.address,
    client,
  });

  const [allowance, isLoadingAllowance, , refetchAllowance] = useGetAllowance(
    premierInfo?.premierDetails?.token,
    premierInfo?.premierAddress,
  );

  const [isVestingOpen, setIsVestingOpen] = useState(premierInfo?.vestingDetails?.hasVesting);

  const getUpdateSettingsData = async (): Promise<ThirdwebTransactionData> => {
    const method = 'setPremierParameters';

    if (!isFormValid()) {
      throw new Error('Ensure all settings are correct before submitting.');
    }

    const startTime = Number(premierParameters.startTime);
    const endTime = Number(premierParameters.duration);

    const duration = endTime - startTime;

    const premierParams = [
      premierParameters.token,
      premierParameters.name,
      premierParameters.teamWallet,
      startTime,
      duration,
      toWei(premierParameters.tokenPriceInAvax),
      toWei(premierParameters.amountOfTokensToSell),
    ];

    const vestingParams = vestingParameters.hasVesting
      ? [
          Math.floor(Number(vestingParameters.totalDuration) * 86400), // convert duration from days to seconds, round down
          Math.floor(Number(vestingParameters.cliffDuration) * 86400), // convert cliff duration from days to seconds, round down
          Math.floor(Number(vestingParameters.tgePercentage) * 100), // convert percentage to basis points, round down
          vestingParameters.hasVesting,
          vestingParameters.cliffAccumulates,
        ]
      : [0, 0, 0, false, false];

    const whitelistPhaseParams = [toWei(whitelistPhaseParameters.minAvax), toWei(whitelistPhaseParameters.maxAvax)];
    const publicPhaseParams = [toWei(publicPhaseParameters.minAvax), toWei(publicPhaseParameters.maxAvax)];

    const params = [premierParams, vestingParams, whitelistPhaseParams, publicPhaseParams];

    const preparingMessage = 'Preparing Premier update transaction...';
    const pendingMessage = 'Submitting transaction...';
    const successMessage = 'Premier updated successfully!';

    return {
      address: premierInfo?.premierAddress as Address,
      abi: PREMIER_ABI,
      chain: account.chain,
      method,
      params,
      value: BigInt(0),
      preparingMessage: preparingMessage,
      pendingMessage: pendingMessage,
      successMessage: successMessage,
    };
  };

  const getReadyForReviewData = async (): Promise<ThirdwebTransactionData> => {
    const method = 'setReadyForReview';

    const preparingMessage = 'Preparing ready for review transaction...';
    const pendingMessage = 'Submitting transaction...';
    const successMessage = 'Premier set for review successfully!';

    return {
      address: premierInfo?.premierAddress as Address,
      abi: PREMIER_ABI,
      chain: account.chain,
      method,
      params: [],
      value: launchFee,
      preparingMessage: preparingMessage,
      pendingMessage: pendingMessage,
      successMessage: successMessage,
    };
  };

  const getDepositTokensData = async (): Promise<ThirdwebTransactionData> => {
    const method = 'depositTokens';
    const preparingMessage = 'Preparing token deposit transaction...';
    const pendingMessage = 'Submitting transaction...';
    const successMessage = 'Tokens deposited successfully!';

    return {
      address: premierInfo?.premierAddress as Address,
      abi: PREMIER_ABI,
      chain: account.chain,
      method,
      params: [],
      preparingMessage: preparingMessage,
      pendingMessage: pendingMessage,
      successMessage: successMessage,
    };
  };

  const getWithdrawRaisedAvaxData = async (): Promise<ThirdwebTransactionData> => {
    const method = 'withdrawRaisedFunds';
    const preparingMessage = 'Preparing raised avax withdrawal transaction...';
    const pendingMessage = 'Submitting transaction...';
    const successMessage = 'Raised avax withdrawn successfully!';

    return {
      address: premierInfo?.premierAddress as Address,
      abi: PREMIER_ABI,
      chain: account.chain,
      method,
      params: [],
      preparingMessage: preparingMessage,
      pendingMessage: pendingMessage,
      successMessage: successMessage,
    };
  };

  const getWithdrawUnsoldTokensData = async (): Promise<ThirdwebTransactionData> => {
    const method = 'reclaimUnsoldTokens';
    const preparingMessage = 'Preparing unsold tokens withdrawal transaction...';
    const pendingMessage = 'Submitting transaction...';
    const successMessage = 'Unsold tokens withdrawn successfully!';

    return {
      address: premierInfo?.premierAddress as Address,
      abi: PREMIER_ABI,
      chain: account.chain,
      method,
      params: [premierInfo?.moderator as Address],
      preparingMessage: preparingMessage,
      pendingMessage: pendingMessage,
      successMessage: successMessage,
    };
  };

  const refetchInfo = async () => {
    try {
      setEnableEdit(false);
      refetchAllowance();
      refetchPremierInfo();
    } catch (error) {
      console.error('Transaction failed', error);
    }
  };

  const {
    updatedPremierParameters,
    updatedVestingParameters,
    updatedWhitelistPhaseParameters,
    updatedStakingPhaseParameters,
    updatedPublicPhaseParameters,
    updatedUnsoldTokens,
    updatedCanClaimUnsoldTokens,
    updatedIsVestingOpen,
    updatedReadyForReview,
    updatedIsApproved,
    updatedCanDepositTokens,
    updatedCanWithdrawFunds,
  } = useMemo(() => {
    const defaultParameters = {
      updatedPremierParameters: {
        token: zeroAddress,
        name: '',
        teamWallet: zeroAddress,
        startTime: '',
        duration: '',
        tokenPriceInAvax: '',
        amountOfTokensToSell: '',
        maxAvaxPerParticipant: '',
      },
      updatedVestingParameters: {
        totalDuration: '',
        cliffDuration: '',
        tgePercentage: '',
        hasVesting: false,
        cliffAccumulates: false,
      },
      updatedWhitelistPhaseParameters: {
        minAvax: '0.01',
        maxAvax: '',
      },
      updatedStakingPhaseParameters: {
        minAvax: '',
        maxAvax: '',
      },
      updatedPublicPhaseParameters: {
        minAvax: '0.01',
        maxAvax: '',
      },
      updatedUnsoldTokens: 0,
      updatedCanClaimUnsoldTokens: false,
      updatedIsVestingOpen: false,
      updatedReadyForReview: false,
      updatedIsApproved: false,
      updatedCanDepositTokens: false,
      updatedCanWithdrawFunds: false,
    };

    try {
      if (!premierInfo) {
        return defaultParameters;
      }

      if (premierInfo) {
        setEnableEdit(false);
      }

      const premierParams: PremierParameters = {
        token: premierInfo.premierDetails?.token || zeroAddress,

        name: premierInfo.premierDetails?.name || '',
        teamWallet: premierInfo.premierDetails?.teamWallet || zeroAddress,
        startTime: premierInfo.premierDetails?.startTime?.toString() || '0',
        duration: premierInfo.premierDetails?.duration
          ? (Number(premierInfo.premierDetails.startTime) + Number(premierInfo.premierDetails.duration)).toString()
          : '0',
        tokenPriceInAvax:
          premierInfo.premierDetails?.tokenPriceInAvax === 0n
            ? ''
            : toEther(premierInfo.premierDetails?.tokenPriceInAvax || 0n),
        amountOfTokensToSell:
          premierInfo.premierDetails?.amountOfTokensToSell === 0n
            ? ''
            : toEther(premierInfo.premierDetails?.amountOfTokensToSell || 0n),
      };

      const vestingParams: VestingParameters = {
        totalDuration: premierInfo.vestingDetails?.totalDuration
          ? (Number(premierInfo.vestingDetails.totalDuration) / 86400).toString()
          : '',
        cliffDuration: premierInfo.vestingDetails?.cliffDuration
          ? (Number(premierInfo.vestingDetails.cliffDuration) / 86400).toString()
          : '',
        tgePercentage:
          premierInfo.vestingDetails?.tgePercentage === 0n
            ? '0'
            : ((Number(premierInfo.vestingDetails?.tgePercentage) / 10000) * 100).toString(),
        hasVesting: premierInfo.vestingDetails?.hasVesting || false,
        cliffAccumulates: premierInfo.vestingDetails?.cliffAccumulates || false,
      };

      const whitelistPhaseParameters: PhaseParameters = {
        minAvax:
          premierInfo.whitelistPhaseDetails?.minAvax === 0n
            ? '0.01'
            : toEther(premierInfo.whitelistPhaseDetails?.minAvax || 0n),
        maxAvax:
          premierInfo.whitelistPhaseDetails?.maxAvax === 0n
            ? '0'
            : toEther(premierInfo.whitelistPhaseDetails?.maxAvax || 0n),
      };

      const stakingPhaseParameters: PhaseParameters = {
        minAvax:
          premierInfo.stakingPhaseDetails?.minAvax === 0n
            ? '0'
            : toEther(premierInfo.stakingPhaseDetails?.minAvax || 0n),
        maxAvax:
          premierInfo.stakingPhaseDetails?.maxAvax === 0n
            ? '0'
            : toEther(premierInfo.stakingPhaseDetails?.maxAvax || 0n),
      };

      const publicPhaseParameters: PhaseParameters = {
        minAvax:
          premierInfo.publicPhaseDetails?.minAvax === 0n
            ? '0.01'
            : toEther(premierInfo.publicPhaseDetails?.minAvax || 0n),
        maxAvax:
          premierInfo.publicPhaseDetails?.maxAvax === 0n ? '0' : toEther(premierInfo.publicPhaseDetails?.maxAvax || 0n),
      };

      const canDepositTokens = tokenBalance
        ? premierInfo.state === PremierState.Approved && premierInfo.calculatedState !== PremierCalculatedState.Complete
        : false;

      const endTime = Number(premierInfo.premierDetails?.startTime) + Number(premierInfo.premierDetails?.duration);

      const unsoldTokens =
        Number(toEther(premierInfo.premierDetails?.amountOfTokensToSell ?? 0n)) -
        Number(toEther(premierInfo.premierDetails?.totalTokenSold ?? 0n));

      const canClaimUnsoldTokens = Boolean(
        premierInfo.calculatedState === PremierCalculatedState.Complete &&
          contractTokenBalance &&
          Number(toEther(contractTokenBalance.value ?? 0n)) > 0 &&
          unsoldTokens > 0,
      );

      const canWithdrawFunds = Boolean(
        premierInfo.state &&
          premierInfo.state > PremierState.Initialized &&
          premierInfo.state < PremierState.FundsWithdrawn &&
          (premierInfo.state === PremierState.Ended || dayjs().isAfter(dayjs(endTime * 1000))) &&
          (premierInfo.premierDetails?.totalAvaxRaised ?? 0n) > 0n,
      );

      return {
        updatedPremierParameters: premierParams,
        updatedVestingParameters: vestingParams,
        updatedWhitelistPhaseParameters: whitelistPhaseParameters,
        updatedStakingPhaseParameters: stakingPhaseParameters,
        updatedPublicPhaseParameters: publicPhaseParameters,
        updatedUnsoldTokens: unsoldTokens,
        updatedCanClaimUnsoldTokens: canClaimUnsoldTokens,
        updatedIsVestingOpen: vestingParams.hasVesting || false,
        updatedReadyForReview: premierInfo.state === PremierState.ParametersSet,
        updatedIsApproved: premierInfo.state === PremierState.Approved,
        updatedCanDepositTokens: canDepositTokens,
        updatedCanWithdrawFunds: canWithdrawFunds,
      };
    } catch (error) {
      console.error('Error in parameter calculations:', error);
      return defaultParameters;
    }
  }, [premierInfo, tokenBalance, allowance, walletAddress]);

  useEffect(() => {
    try {
      setPremierParameters(updatedPremierParameters);
      setVestingParameters(updatedVestingParameters);
      setWhitelistPhaseParameters(updatedWhitelistPhaseParameters);
      setStakingPhaseParameters(updatedStakingPhaseParameters);
      setPublicPhaseParameters(updatedPublicPhaseParameters);
      setUnsoldTokens(updatedUnsoldTokens);
      setCanClaimUnsoldTokens(updatedCanClaimUnsoldTokens);
      setIsVestingOpen(updatedIsVestingOpen);
      setReadyForReview(updatedReadyForReview);
      setIsApproved(updatedIsApproved);
      setCanDepositTokens(updatedCanDepositTokens);
      setCanWithdrawFunds(updatedCanWithdrawFunds);
    } catch (error) {
      console.error('Error updating state:', error);
    }
  }, [
    updatedPremierParameters,
    updatedVestingParameters,
    updatedWhitelistPhaseParameters,
    updatedStakingPhaseParameters,
    updatedPublicPhaseParameters,
    updatedIsVestingOpen,
    updatedReadyForReview,
    updatedIsApproved,
    updatedCanDepositTokens,
    updatedCanWithdrawFunds,
    updatedUnsoldTokens,
    updatedCanClaimUnsoldTokens,
  ]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isLoadingBalance || isLoadingNativeBalance || isLoadingAllowance || !premierInfo) {
      timer = setTimeout(() => setShowLoading(true), 300);
    } else {
      setShowLoading(false);
    }
    return () => clearTimeout(timer);
  }, [isLoadingBalance, isLoadingNativeBalance, isLoadingAllowance, premierInfo]);

  if (showLoading) {
    return (
      <Card sx={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, '&:hover': { boxShadow: 'none' } }}>
        <CardContent>
          <LinearProgress />
        </CardContent>
      </Card>
    );
  }

  const currentState: PremierState = premierInfo?.state as PremierState;
  const canEdit = currentState === PremierState.Initialized || currentState === PremierState.ParametersSet;
  const canSetParameters =
    currentState === PremierState.Initialized || (currentState === PremierState.ParametersSet && enableEdit);
  const saleStateString = premierInfo?.state !== undefined ? PremierState[premierInfo.state] : 'TBA';
  const saleStateColor =
    premierInfo?.state !== undefined && premierInfo.state === PremierState.InReview
      ? 'warning.dark'
      : theme.palette.grey[300];
  const tokenBalanceValue = Number(toEther(tokenBalance?.value ?? 0n));
  const amountOfTokensToSell = Number(toEther(premierInfo?.premierDetails?.amountOfTokensToSell ?? 0n));
  const tokenAllowance = Number(toEther(allowance ?? 0n));
  const nativeBalanceValue = Number(toEther(nativeBalance?.value ?? 0n));
  const needsApproval = tokenAllowance < amountOfTokensToSell;

  const isFormValid = (): boolean => {
    // Validate Premier Parameters
    if (!premierParameters.token || !isAddress(premierParameters.token)) return false;
    if (!premierParameters.name || premierParameters.name.trim() === '') return false;
    if (!premierParameters.teamWallet || !isAddress(premierParameters.teamWallet)) return false;
    if (!premierParameters.startTime || Number(premierParameters.startTime) <= 0) return false;
    if (!premierParameters.duration || Number(premierParameters.duration) <= 0) return false;
    if (Number(premierParameters.duration) <= Number(premierParameters.startTime)) return false;
    if (!premierParameters.tokenPriceInAvax || Number(premierParameters.tokenPriceInAvax) <= 0) return false;
    if (!premierParameters.amountOfTokensToSell || Number(premierParameters.amountOfTokensToSell) <= 0) return false;

    // Validate Vesting Parameters only if vesting is enabled
    if (vestingParameters.hasVesting) {
      if (!vestingParameters.totalDuration || Number(vestingParameters.totalDuration) <= 0) return false;
      if (!vestingParameters.cliffDuration || Number(vestingParameters.cliffDuration) <= 0) return false;
      if (
        vestingParameters.tgePercentage === '' ||
        Number(vestingParameters.tgePercentage) < 0 ||
        Number(vestingParameters.tgePercentage) > 100
      )
        return false;
    }

    // Validate Whitelist Phase Parameters
    if (whitelistPhaseParameters.minAvax === '' || Number(whitelistPhaseParameters.minAvax) < 0) return false;
    if (whitelistPhaseParameters.maxAvax === '' || Number(whitelistPhaseParameters.maxAvax) < 0) return false;

    // Validate Public Phase Parameters
    if (publicPhaseParameters.minAvax === '' || Number(publicPhaseParameters.minAvax) < 0) return false;
    if (publicPhaseParameters.maxAvax === '' || Number(publicPhaseParameters.maxAvax) < 0) return false;

    return true;
  };

  const dateError = (): boolean => {
    return (
      premierParameters.duration !== '0' &&
      dayjs(Number(premierParameters.duration) * 1000) <= dayjs(Number(premierParameters.startTime) * 1000)
    );
  };

  return (
    <Card sx={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, '&:hover': { boxShadow: 'none' } }}>
      <CardContent>
        <Stack direction="column" spacing={1}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ flexWrap: 'wrap', columnGap: 2, rowGap: 2 }}
          >
            {isApproved && (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: '#d4f5d4',
                  border: '1px solid #a3d4a3',
                  borderRadius: '8px',
                  p: 1,
                }}
              >
                <CheckCircle fontSize="large" color="success" />
                <Typography variant="h4" sx={{ color: '#2e7d32', ml: 1 }}>
                  Your Premier has been Approved!
                </Typography>
              </Box>
            )}

            <Box
              sx={{
                backgroundColor: saleStateColor,
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                p: 1,
                border: '1px solid',
                borderColor: 'silver',
              }}
            >
              <Typography variant="body1" sx={{ color: theme.palette.grey[800] }}>
                Current Status: {saleStateString}
              </Typography>
            </Box>
          </Stack>

          <Divider />

          {/** Can set ready for review */}
          {readyForReview && (
            <>
              <Stack direction="column" spacing={2}>
                <Box sx={{ width: 'fit-content' }}>
                  <CustomTransactionButton
                    client={client}
                    getTransactionData={getReadyForReviewData}
                    buttonLabel="Set Ready for Review"
                    disabled={!account.isConnected || !readyForReview}
                    onTransactionConfirmed={refetchInfo}
                    className="custom-transaction-button-premier"
                  />
                </Box>

                <Box sx={{ display: 'flex', columnGap: 1 }}>
                  <Typography variant="body1">
                    {nativeBalanceValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </Typography>
                  <TokenLogo
                    style={{ height: '24px' }}
                    tokenAddress={ADDRESSES.WNATIVE_ADDRESS[activeChainId]}
                    alt="token logo"
                  />
                  <Typography variant="subtitle2" color="text.secondary">
                    {`Launch Fee of ${toEther(launchFee || 0n)} ${nativeBalance?.symbol} will be deposited. These funds will be returned if the Premier is not approved.`}
                  </Typography>
                </Box>
              </Stack>

              <Divider />
            </>
          )}

          {/** Can deposit tokens */}
          {isApproved && canDepositTokens && (
            <Stack direction="column" spacing={2}>
              <Box sx={{ width: '200px' }}>
                {needsApproval ? (
                  <CustomApproveButton
                    tokenAddress={premierInfo?.premierDetails?.token as Address}
                    tokenSymbol={`${amountOfTokensToSell.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
                    tokenDecimals={tokenBalance?.decimals ?? 18}
                    contractAddress={premierInfo?.premierAddress as Address}
                    amount={amountOfTokensToSell.toString()}
                    onTransactionConfirmed={refetchInfo}
                    className="custom-transaction-button-premier"
                  />
                ) : (
                  <CustomTransactionButton
                    client={client}
                    getTransactionData={getDepositTokensData}
                    buttonLabel={`Deposit ${amountOfTokensToSell.toLocaleString(undefined, { maximumFractionDigits: 2 })} Tokens`}
                    disabled={!account.isConnected || !canDepositTokens || tokenBalanceValue < amountOfTokensToSell}
                    onTransactionConfirmed={refetchInfo}
                    className="custom-transaction-button-premier"
                  />
                )}
              </Box>

              {tokenBalanceValue < amountOfTokensToSell && (
                <Typography variant="subtitle1" color="error">
                  **Not enough tokens for deposit**
                </Typography>
              )}

              <Divider />
            </Stack>
          )}

          {/** Can withdraw funds */}
          {(canWithdrawFunds || canClaimUnsoldTokens) && (
            <>
              <Stack direction="row" spacing={1}>
                {canWithdrawFunds && (
                  <Box sx={{ width: 'fit-content' }}>
                    <CustomTransactionButton
                      client={client}
                      getTransactionData={getWithdrawRaisedAvaxData}
                      buttonLabel={`Withdraw ${toEther(premierInfo?.premierDetails?.totalAvaxRaised ?? 0n)} Raised Avax`}
                      disabled={!account.isConnected || !canWithdrawFunds}
                      onTransactionConfirmed={refetchInfo}
                      className="custom-transaction-button-premier"
                    />
                  </Box>
                )}

                {canClaimUnsoldTokens && unsoldTokens > 0 && (
                  <Box sx={{ width: 'fit-content' }}>
                    <CustomTransactionButton
                      client={client}
                      getTransactionData={getWithdrawUnsoldTokensData}
                      buttonLabel={`Withdraw ${unsoldTokens} Unsold ${tokenBalance?.symbol}`}
                      disabled={!account.isConnected || !canClaimUnsoldTokens}
                      onTransactionConfirmed={refetchInfo}
                      className="custom-transaction-button-premier"
                    />
                  </Box>
                )}
              </Stack>

              <Divider />
            </>
          )}

          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            {`Premier Parameters ${tokenBalance ? 'for ' + premierParameters.name : ''}`}
          </Typography>

          {/** add checkbox for setEnableEdit */}
          <FormControlLabel
            control={<Checkbox checked={enableEdit} onChange={(e) => setEnableEdit(e.target.checked)} />}
            label="Enable Edit"
            disabled={!canEdit}
          />

          <TextField
            type="text"
            variant="filled"
            label="Token Address"
            fullWidth
            value={premierParameters.token === zeroAddress ? '' : premierParameters.token}
            onChange={(e) => setPremierParameters({ ...premierParameters, token: e.target.value as Address })}
            error={
              !isAddress(premierParameters.token) &&
              premierParameters.token !== zeroAddress &&
              premierParameters.token !== ''
            }
            helperText={'Must be in the format of 0x123...456'}
            disabled={!canSetParameters}
          />

          <TextField
            type="text"
            variant="filled"
            label="Project Name"
            fullWidth
            value={premierParameters.name}
            onChange={(e) => setPremierParameters({ ...premierParameters, name: e.target.value })}
            helperText={'The name of the project you want displayed on the bulletin'}
            disabled={!canSetParameters}
          />

          <TextField
            type="text"
            variant="filled"
            label="Team Wallet"
            fullWidth
            value={premierParameters.teamWallet === zeroAddress ? '' : premierParameters.teamWallet}
            onChange={(e) => setPremierParameters({ ...premierParameters, teamWallet: e.target.value as Address })}
            error={
              !isAddress(premierParameters.teamWallet) &&
              premierParameters.teamWallet !== zeroAddress &&
              premierParameters.teamWallet !== ''
            }
            helperText={'Must be in the format of 0x123...456'}
            disabled={!canSetParameters}
          />

          <Typography variant="body1">Choose the start and end date:</Typography>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Stack direction="row" spacing={2}>
              <CustomDateTimePicker
                label="Start Date"
                value={premierParameters.startTime === '0' ? null : dayjs(Number(premierParameters.startTime) * 1000)}
                onChange={(value) => {
                  if (value) {
                    const timeWithZeroSeconds = value.second(0);
                    setPremierParameters({ ...premierParameters, startTime: timeWithZeroSeconds.unix().toString() });
                  } else {
                    setPremierParameters({ ...premierParameters, startTime: '0' });
                  }
                }}
                disabled={!canSetParameters}
              />
              <CustomDateTimePicker
                label="End Date"
                value={premierParameters.duration === '0' ? null : dayjs(Number(premierParameters.duration) * 1000)}
                onChange={(value) => {
                  if (value) {
                    const timeWithZeroSeconds = value.second(0);
                    setPremierParameters({ ...premierParameters, duration: timeWithZeroSeconds.unix().toString() });
                  } else {
                    setPremierParameters({ ...premierParameters, duration: '0' });
                  }
                }}
                disabled={!canSetParameters}
                error={dateError()}
                helperText={'End date must be after start date'}
              />
            </Stack>
          </LocalizationProvider>

          <TextField
            type="text"
            variant="filled"
            label="Price Per Token in AVAX"
            fullWidth
            value={premierParameters.tokenPriceInAvax}
            onChange={(e) => setPremierParameters({ ...premierParameters, tokenPriceInAvax: e.target.value })}
            helperText="Enter the price per token in AVAX"
            error={premierParameters.tokenPriceInAvax.length > 0 && Number(premierParameters.tokenPriceInAvax) <= 0}
            disabled={!canSetParameters}
          />

          <TextField
            type="text"
            variant="filled"
            label="Amount of Tokens to Sell"
            fullWidth
            value={premierParameters.amountOfTokensToSell === '0' ? '' : premierParameters.amountOfTokensToSell}
            onChange={(e) => setPremierParameters({ ...premierParameters, amountOfTokensToSell: e.target.value })}
            helperText="Enter the amount of tokens to sell"
            error={
              premierParameters.amountOfTokensToSell.length > 0 && Number(premierParameters.amountOfTokensToSell) <= 0
            }
            disabled={!canSetParameters}
          />

          <Box sx={{ mb: 2, display: 'flex', flexDirection: 'column', gap: 0 }}>
            <Typography variant="h6">Whitelist Phase Parameters</Typography>
            <Typography variant="subtitle1" fontSize={'12px'} color="text.secondary">
              Value of 0 indicates no limit.
            </Typography>
          </Box>

          <Stack direction="row" spacing={2}>
            <TextField
              type="text"
              variant="filled"
              label="Min AVAX per Participant"
              fullWidth
              value={whitelistPhaseParameters.minAvax}
              onChange={(e) => setWhitelistPhaseParameters({ ...whitelistPhaseParameters, minAvax: e.target.value })}
              helperText="Enter the minimum AVAX per participant"
              error={whitelistPhaseParameters.minAvax.length > 0 && Number(whitelistPhaseParameters.minAvax) < 0}
              disabled={!canSetParameters}
            />

            <TextField
              type="text"
              variant="filled"
              label="Max AVAX per Participant"
              fullWidth
              value={whitelistPhaseParameters.maxAvax}
              onChange={(e) => setWhitelistPhaseParameters({ ...whitelistPhaseParameters, maxAvax: e.target.value })}
              helperText="Enter the maximum AVAX per participant"
              error={whitelistPhaseParameters.maxAvax.length > 0 && Number(whitelistPhaseParameters.maxAvax) < 0}
              disabled={!canSetParameters}
            />
          </Stack>

          <Box
            sx={{
              backgroundColor: (theme) => theme.palette.action.disabledBackground,
              padding: 2,
              borderRadius: '12px',
              opacity: 0.8,
            }}
          >
            <Stack direction="column" spacing={0} sx={{ mb: 2 }}>
              <Typography variant="h6" sx={{ color: (theme) => theme.palette.text.disabled }}>
                xAPEX Phase
              </Typography>
              <Typography
                variant="subtitle1"
                fontSize="12px"
                sx={{
                  color: (theme) => theme.palette.text.disabled,
                  fontStyle: 'italic',
                }}
              >
                These parameters are set by the Apex team and cannot be modified.
              </Typography>
              <Typography
                variant="subtitle1"
                fontSize="12px"
                sx={{
                  color: (theme) => theme.palette.text.disabled,
                  fontStyle: 'italic',
                }}
              >
                Please let us know if you would like these parameters changed.
              </Typography>
            </Stack>

            <Stack direction="row" spacing={2}>
              <TextField
                type="text"
                variant="filled"
                label="Min AVAX per Participant"
                fullWidth
                value={stakingPhaseParameters.minAvax}
                disabled={true}
                sx={{
                  '& .MuiInputBase-root': {
                    backgroundColor: (theme) => theme.palette.background.paper,
                  },
                }}
              />

              <TextField
                type="text"
                variant="filled"
                label="Max AVAX per Participant"
                fullWidth
                value={stakingPhaseParameters.maxAvax}
                disabled={true}
                sx={{
                  '& .MuiInputBase-root': {
                    backgroundColor: (theme) => theme.palette.background.paper,
                  },
                }}
              />
            </Stack>
          </Box>

          <Typography variant="h6">Public Phase Parameters</Typography>

          <Stack direction="row" spacing={2}>
            <TextField
              type="text"
              variant="filled"
              label="Min AVAX per Participant"
              fullWidth
              value={publicPhaseParameters.minAvax}
              onChange={(e) => setPublicPhaseParameters({ ...publicPhaseParameters, minAvax: e.target.value })}
              helperText="Enter the minimum AVAX per participant"
              error={publicPhaseParameters.minAvax.length > 0 && Number(publicPhaseParameters.minAvax) < 0}
              disabled={!canSetParameters}
            />

            <TextField
              type="text"
              variant="filled"
              label="Max AVAX per Participant"
              fullWidth
              value={publicPhaseParameters.maxAvax}
              onChange={(e) => setPublicPhaseParameters({ ...publicPhaseParameters, maxAvax: e.target.value })}
              helperText="Enter the maximum AVAX per participant"
              error={publicPhaseParameters.maxAvax.length > 0 && Number(publicPhaseParameters.maxAvax) < 0}
              disabled={!canSetParameters}
            />
          </Stack>

          <Typography variant="h6">Vesting Parameters</Typography>
          <FormControlLabel
            control={
              <Checkbox
                checked={vestingParameters.hasVesting || false}
                onChange={(e) => {
                  setIsVestingOpen(e.target.checked);
                  setVestingParameters({ ...vestingParameters, hasVesting: e.target.checked });
                }}
                disabled={!canSetParameters}
              />
            }
            label="Has Vesting"
          />

          <Collapse in={isVestingOpen}>
            <Stack direction="column" spacing={1}>
              <TextField
                type="text"
                variant="filled"
                label="Vesting Duration in Days"
                fullWidth
                value={vestingParameters.totalDuration}
                onChange={(e) => setVestingParameters({ ...vestingParameters, totalDuration: e.target.value })}
                helperText="Enter the total duration in days"
                error={
                  vestingParameters.totalDuration.length > 0 &&
                  vestingParameters.totalDuration !== '0' &&
                  Number(vestingParameters.totalDuration) <= 0
                }
                disabled={!canSetParameters}
              />

              <TextField
                type="text"
                variant="filled"
                label="Cliff Duration in Days"
                fullWidth
                value={vestingParameters.cliffDuration}
                onChange={(e) => setVestingParameters({ ...vestingParameters, cliffDuration: e.target.value })}
                helperText="Enter the cliff duration in days. Can't be greater than the total duration"
                error={
                  vestingParameters.cliffDuration.length > 0 &&
                  vestingParameters.cliffDuration !== '0' &&
                  (Number(vestingParameters.cliffDuration) <= 0 ||
                    Number(vestingParameters.cliffDuration) > Number(vestingParameters.totalDuration))
                }
                disabled={!canSetParameters}
              />

              <TextField
                type="text"
                variant="filled"
                label="Immediately Vested Percentage"
                fullWidth
                value={vestingParameters.tgePercentage}
                onChange={(e) => setVestingParameters({ ...vestingParameters, tgePercentage: e.target.value })}
                error={
                  vestingParameters.tgePercentage.length > 0 &&
                  (Number(vestingParameters.tgePercentage) < 0 || Number(vestingParameters.tgePercentage) > 100)
                }
                helperText="Enter the percent of tokens you want vested at TGE"
                InputProps={{
                  endAdornment: <InputAdornment position="end">%</InputAdornment>,
                }}
                disabled={!canSetParameters}
              />

              <FormControlLabel
                control={
                  <Checkbox
                    checked={vestingParameters.cliffAccumulates || false}
                    onChange={(e) => setVestingParameters({ ...vestingParameters, cliffAccumulates: e.target.checked })}
                    disabled={!canSetParameters}
                  />
                }
                label="Cliff Accumulates"
              />
            </Stack>
          </Collapse>

          {canSetParameters && (
            <CustomTransactionButton
              client={client}
              getTransactionData={getUpdateSettingsData}
              buttonLabel="Submit"
              disabled={!account.isConnected || !isFormValid()}
              onTransactionConfirmed={refetchInfo}
              className="custom-transaction-button-premier"
            />
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default PremierManageSettings;
