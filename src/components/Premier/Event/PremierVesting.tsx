import CustomTransactionButton from '@/components/Custom/CustomTransactionButton';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { client } from '@/client';
import { InfoBox, PremierInfo, PremierParticipant, ThirdwebTransactionData, TokenInfo } from '@/config/types';
import { PREMIER_ABI } from '@/config/abi';
import { Address, toEther } from 'thirdweb';
import useGetReleasableAmount from '@/hooks/Premier/useGetReleasableAmount';
import { ChainId } from '@/config/chains';
import { Skeleton, Stack, Typography } from '@mui/material';
import dayjs from 'dayjs';
import useGetVestingSchedule from '@/hooks/Premier/useGetVestingSchedule';
import { red } from '@mui/material/colors';

interface PremierVestingProps {
  premierInfo: PremierInfo;
  tokenInfo: TokenInfo;
  participantInfo: PremierParticipant;
  isParticipantInfoLoading: boolean;
  refetchPremierInfo: () => void;
}

const PremierVesting = ({
  premierInfo,
  tokenInfo,
  participantInfo,
  isParticipantInfoLoading,
  refetchPremierInfo,
}: PremierVestingProps) => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account?.chainId;

  const { releasableAmount, isLoading, error, refetch } = useGetReleasableAmount(
    account?.address as Address,
    premierInfo.premierAddress as Address,
    activeChainId,
  );

  const { vestingSchedule, isLoading: isVestingScheduleLoading } = useGetVestingSchedule(
    premierInfo.premierAddress as Address,
  );

  const getClaimVestedData = async (): Promise<ThirdwebTransactionData> => {
    const method = 'releaseVestedTokens';

    const preparingMessage = 'Preparing Premier Vesting transaction...';
    const pendingMessage = 'Submitting transaction...';
    const successMessage = 'Premier Vesting submitted successfully!';

    return {
      address: premierInfo?.premierAddress as Address,
      abi: PREMIER_ABI,
      chain: account.chain,
      method,
      params: [account?.address as Address],
      preparingMessage: preparingMessage,
      pendingMessage: pendingMessage,
      successMessage: successMessage,
    };
  };

  const refetchInfo = async () => {
    try {
      refetch();
      refetchPremierInfo();
    } catch (error) {
      console.error('Transaction failed', error);
    }
  };

  const loading = isLoading || isParticipantInfoLoading || isVestingScheduleLoading;

  const renderContent = (content: React.ReactNode) => {
    return loading ? <Skeleton width="100px" /> : content;
  };

  const vestingStart = dayjs(Number(vestingSchedule?.start) * 1000).format('MM/DD/YYYY hh:mm a');
  const vestingEnd = dayjs(Number(vestingSchedule?.end) * 1000).format('MM/DD/YYYY hh:mm a');
  const cliffEnd = dayjs(Number(vestingSchedule?.cliffEnd) * 1000).format('MM/DD/YYYY hh:mm a');
  const hasVestingStarted = Number(vestingSchedule?.start) > 0;
  const hasVesting = Boolean(premierInfo.vestingDetails?.hasVesting);

  return (
    <Stack direction="column" justifyContent="center" gap={1}>
      <Typography variant="h1" color="text.primary" textAlign={'center'}>
        Claim {hasVesting ? 'Vested' : ''} {tokenInfo?.symbol}
      </Typography>

      {hasVesting ? (
        hasVestingStarted ? (
          <Stack direction="row" spacing={1}>
            <InfoBox>
              <Typography variant="body2" color="text.secondary">
                Vesting Started
              </Typography>
              <Typography variant="body2">{renderContent(vestingStart)}</Typography>
            </InfoBox>
            <InfoBox>
              <Typography variant="body2" color="text.secondary">
                Cliff Ends
              </Typography>
              <Typography variant="body2">{renderContent(cliffEnd)}</Typography>
            </InfoBox>
            <InfoBox>
              <Typography variant="body2" color="text.secondary">
                Vesting Ends
              </Typography>
              <Typography variant="body2">{renderContent(vestingEnd)}</Typography>
            </InfoBox>
          </Stack>
        ) : (
          <Typography variant="h3" color={red[400]} textAlign={'center'}>
            **Vesting has not started yet**
          </Typography>
        )
      ) : null}

      <Stack direction="row" spacing={1}>
        <InfoBox>
          <Typography variant="body2" color="text.secondary">
            Total Purchased
          </Typography>
          <Typography variant="body2">
            {renderContent(
              Number(toEther(participantInfo.amountTokenBought ?? 0n)).toLocaleString(undefined, {
                maximumFractionDigits: 4,
              }),
            )}
          </Typography>
        </InfoBox>
        <InfoBox>
          <Typography variant="body2" color="text.secondary">
            Claimable Amount
          </Typography>
          <Typography variant="body2">
            {renderContent(
              Number(toEther(releasableAmount ?? 0n)).toLocaleString(undefined, {
                maximumFractionDigits: 4,
              }),
            )}
          </Typography>
        </InfoBox>
        <InfoBox>
          <Typography variant="body2" color="text.secondary">
            Total Claimed
          </Typography>
          <Typography variant="body2">
            {renderContent(
              Number(toEther(participantInfo.tokensReleased ?? 0n)).toLocaleString(undefined, {
                maximumFractionDigits: 4,
              }),
            )}
          </Typography>
        </InfoBox>
      </Stack>

      <CustomTransactionButton
        client={client}
        getTransactionData={getClaimVestedData}
        buttonLabel={`Claim`}
        disabled={!account.isConnected || !!error || loading || !releasableAmount}
        onTransactionConfirmed={refetchInfo}
        className="custom-transaction-button-premier"
      />
    </Stack>
  );
};

export default PremierVesting;
