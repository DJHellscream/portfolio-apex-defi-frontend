import { Box, Typography } from '@mui/material';
import InputAmount from '@/components/Custom/InputAmount';
import CustomTransactionButton from '@/components/Custom/CustomTransactionButton';
import { Address, toEther, toWei } from 'thirdweb';
import { PremierInfo, PremierParticipant, PremierPhase, PremierState, ThirdwebTransactionData } from '@/config/types';
import { useWalletBalance } from 'thirdweb/react';
import ADDRESSES from '@/config/constants/contracts';
import { ChainId } from '@/config/chains';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { useEffect, useMemo, useState } from 'react';
import { client } from '@/client';
import { PREMIER_ABI } from '@/config/abi';
import { red } from '@mui/material/colors';
import dayjs from 'dayjs';
import useGetIsInStakingPhase from '@/hooks/Premier/useGetIsInStakingPhase';
import useGetIsWhitelisted from '@/hooks/Premier/useGetIsWhitelisted';
import { secondaryColor } from '@/themes/AppThemeProvider';

interface PremierParticipationProps {
  premierInfo: PremierInfo;
  participantInfo: PremierParticipant;
  refetchPremierInfo: () => void;
}

const PremierParticipate = ({ premierInfo, participantInfo, refetchPremierInfo }: PremierParticipationProps) => {
  const account = useActiveWalletContext();
  const walletAddress = account?.address as Address;
  const activeChainId: ChainId = account.chainId;
  const nativeAddress = ADDRESSES.WNATIVE_ADDRESS[activeChainId];
  const [participateAmount, setParticipateAmount] = useState('');
  const [receiveAmount, setReceiveAmount] = useState('');

  const {
    data: nativeBalance,
    isLoading: isLoadingNativeBalance,
    isError: isErrorNativeBalance,
  } = useWalletBalance({
    chain: account.chain,
    address: account.address,
    client,
  });

  const [isInStakingPhase, isGetIsInStakingPhaseLoading, ,] = useGetIsInStakingPhase(
    walletAddress,
    premierInfo?.premierAddress as Address,
  );
  const [isWhitelisted, isGetIsWhitelistedLoading, ,] = useGetIsWhitelisted(
    walletAddress,
    premierInfo?.premierAddress as Address,
  );

  const calculatedValues = useMemo(() => {
    const startTimestamp = Number(premierInfo?.premierDetails?.startTime) * 1000;
    const amountAvaxContributedRaw = participantInfo?.amountAvaxContributed ?? 0n;
    const amountAvaxContributed = Number(toEther(amountAvaxContributedRaw));

    const currentPhase = premierInfo?.phase;
    const currentPhaseText =
      currentPhase === PremierPhase.Whitelist
        ? 'Whitelist'
        : currentPhase === PremierPhase.Staking
          ? 'Staking'
          : 'Public';
    const isInCurrentPhase =
      (currentPhase === PremierPhase.Whitelist && isWhitelisted) ||
      (currentPhase === PremierPhase.Staking && isInStakingPhase) ||
      currentPhase === PremierPhase.Public;

    // Raw Wei values for min/max per phase
    const minAvaxWLRaw = premierInfo?.whitelistPhaseDetails?.minAvax ?? 0n;
    const maxAvaxWLRaw = premierInfo?.whitelistPhaseDetails?.maxAvax ?? 0n;

    const minAvaxStakingRaw = premierInfo?.stakingPhaseDetails?.minAvax ?? 0n;
    const maxAvaxStakingRaw = premierInfo?.stakingPhaseDetails?.maxAvax ?? 0n;

    const minAvaxPublicRaw = premierInfo?.publicPhaseDetails?.minAvax ?? 0n;
    const maxAvaxPublicRaw = premierInfo?.publicPhaseDetails?.maxAvax ?? 0n;

    // Get the raw min/max for current phase
    const minAvaxPerParticipantRaw =
      currentPhase === PremierPhase.Whitelist
        ? minAvaxWLRaw
        : currentPhase === PremierPhase.Staking
          ? minAvaxStakingRaw
          : minAvaxPublicRaw;

    const maxAvaxPerParticipantRaw =
      currentPhase === PremierPhase.Whitelist
        ? maxAvaxWLRaw
        : currentPhase === PremierPhase.Staking
          ? maxAvaxStakingRaw
          : maxAvaxPublicRaw;

    // Calculate remaining contribution in Wei
    const remainingWei = maxAvaxPerParticipantRaw > 0n ? maxAvaxPerParticipantRaw - amountAvaxContributedRaw : 0n;

    // Convert to AVAX numbers only for display/comparison
    const minAvaxPerParticipant = Number(toEther(minAvaxPerParticipantRaw)) || 0.01; // Fallback to MIN_BUY_IN
    const maxAvaxPerParticipant = Number(toEther(maxAvaxPerParticipantRaw)) || Infinity;
    const currentMaxParticipationPossible = Number(toEther(remainingWei)) || Infinity;

    const hasFullyParticipated = amountAvaxContributed >= maxAvaxPerParticipant;
    const contributionColor = hasFullyParticipated ? red[400] : 'text.primary';
    const canPurchase =
      premierInfo &&
      premierInfo.state &&
      premierInfo.state >= PremierState.TokensDeposited &&
      premierInfo.state < PremierState.Ended &&
      dayjs().isAfter(dayjs(startTimestamp)) &&
      !hasFullyParticipated &&
      isInCurrentPhase;

    return {
      startTimestamp,
      amountAvaxContributed,
      minAvaxPerParticipant,
      maxAvaxPerParticipant,
      currentMaxParticipationPossible,
      hasFullyParticipated,
      contributionColor,
      canPurchase,
      currentPhaseText,
      isInCurrentPhase,
    };
  }, [premierInfo, participantInfo, isInStakingPhase, isWhitelisted, walletAddress]);

  useEffect(() => {
    if (participateAmount) {
      const value = Number(participateAmount);
      const receiveAmount = value / Number(toEther(premierInfo?.premierDetails?.tokenPriceInAvax ?? 0n));
      setReceiveAmount(receiveAmount.toLocaleString(undefined));
    } else {
      setReceiveAmount('');
    }
  }, [participateAmount]);

  const getParticipateData = async (): Promise<ThirdwebTransactionData> => {
    const method = 'participate';

    const value = toWei(participateAmount);

    if (value <= 0) {
      throw new Error('Amount must be greater than 0');
    }

    const preparingMessage = 'Preparing Premier Participation transaction...';
    const pendingMessage = 'Submitting transaction...';
    const successMessage = 'Premier Participation submitted successfully!';

    return {
      address: premierInfo?.premierAddress as Address,
      abi: PREMIER_ABI,
      chain: account.chain,
      method,
      params: [],
      value,
      preparingMessage: preparingMessage,
      pendingMessage: pendingMessage,
      successMessage: successMessage,
    };
  };

  const isLoading = isLoadingNativeBalance || isGetIsInStakingPhaseLoading || isGetIsWhitelistedLoading;

  return (
    <>
      <InputAmount
        color={
          calculatedValues.hasFullyParticipated
            ? secondaryColor
            : calculatedValues.isInCurrentPhase
              ? 'text.primary'
              : red[400]
        }
        value={
          calculatedValues.hasFullyParticipated
            ? 'Already Fully Participated'
            : calculatedValues.isInCurrentPhase
              ? participateAmount
              : 'Not eligible for current phase'
        }
        onChange={(value) => {
          const numValue = Number(value);
          if (
            calculatedValues.maxAvaxPerParticipant > 0 &&
            numValue > calculatedValues.currentMaxParticipationPossible
          ) {
            setParticipateAmount(calculatedValues.currentMaxParticipationPossible.toString());
          } else {
            setParticipateAmount(value);
          }
        }}
        tokenAddress={nativeAddress}
        tokenSymbol={nativeBalance?.symbol}
        balance={nativeBalance?.value}
        isLoadingBalance={isLoading}
        readOnly={calculatedValues.hasFullyParticipated || !calculatedValues.isInCurrentPhase}
        helperText={
          calculatedValues.maxAvaxPerParticipant > 0
            ? `Min Avax: ${calculatedValues.minAvaxPerParticipant?.toLocaleString(undefined, {
                maximumFractionDigits: 4,
              })} / Max Avax: ${calculatedValues.currentMaxParticipationPossible.toLocaleString(undefined, {
                maximumFractionDigits: 4,
              })}`
            : 'No Min/Max Avax Per Participant'
        }
        error={
          (calculatedValues.maxAvaxPerParticipant > 0 &&
            Number(participateAmount) > calculatedValues.maxAvaxPerParticipant) ||
          (calculatedValues.minAvaxPerParticipant > 0 &&
            Number(participateAmount) < calculatedValues.minAvaxPerParticipant)
        }
      />

      <Box display={'flex'} alignItems={'center'} justifyContent={'space-between'} width={'100%'}>
        <Typography variant="body1" color="text.primary">
          {calculatedValues.currentPhaseText + ' Phase'}
        </Typography>

        {participantInfo && (
          <Box display={'flex'} alignItems={'center'} gap={1}>
            <Typography variant="body1" color="text.secondary">
              Your contribution:
            </Typography>
            <Typography variant="body1" color={calculatedValues.contributionColor} fontWeight={600}>
              {calculatedValues.amountAvaxContributed.toLocaleString(undefined, {
                maximumFractionDigits: 4,
              })}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              /
            </Typography>
            <Typography variant="body1" color={calculatedValues.contributionColor} fontWeight={600}>
              {calculatedValues.maxAvaxPerParticipant.toLocaleString(undefined, {
                maximumFractionDigits: 4,
              })}{' '}
              AVAX
            </Typography>
          </Box>
        )}
      </Box>

      <CustomTransactionButton
        client={client}
        getTransactionData={getParticipateData}
        buttonLabel={receiveAmount && receiveAmount.length > 0 ? `Purchase ${receiveAmount} tokens` : 'Participate'}
        disabled={
          !calculatedValues.canPurchase ||
          !account.isConnected ||
          calculatedValues.hasFullyParticipated ||
          !participateAmount ||
          Number(participateAmount) < calculatedValues.minAvaxPerParticipant ||
          Number(participateAmount) > calculatedValues.maxAvaxPerParticipant
        }
        onTransactionConfirmed={refetchPremierInfo}
        className="custom-transaction-button-premier"
      />
    </>
  );
};

export default PremierParticipate;
