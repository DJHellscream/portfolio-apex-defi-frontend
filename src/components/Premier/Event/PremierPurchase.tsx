import { PremierCalculatedState, PremierInfo } from '@/config/types';
import { PremierMetadata } from '@/hooks/Premier/useGetPremierMetadata';
import {
  Card,
  Typography,
  CardContent,
  Stack,
  Avatar,
  CardHeader,
  Skeleton,
  Divider,
  Box,
  IconButton,
} from '@mui/material';
import { Address, toEther } from 'thirdweb';
import useGetTokenNameSymbol from '@/hooks/Core/useGetTokenNameSymbol';
import useGetPriceInUSD from '@/hooks/Core/useGetPriceInUSD';
import { numberToDisplay } from '@/functions/toDisplayValue';
import CustomPremierProgressBar from '@/components/Custom/CustomPremierProgressBar';
import StatusBox from '../Components/StatusBox';
import { useMemo } from 'react';
import TotalRaisedAvax from '../Components/TotalRaisedAvax';
import TotalRaisedUSD from '../Components/TotalRaisedUSD';
import PremierParticipate from './PremierParticipate';
import { getCalculatedState } from '@/functions/premierHelpers';
import PremierVesting from './PremierVesting';
import useGetParticipantInfo from '@/hooks/Premier/useGetParticipantInfo';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import TokensSold from '../Components/TokensSold';
import { Refresh } from '@mui/icons-material';

interface PremierPurchaseProps {
  premierInfo: PremierInfo;
  metadata: Partial<PremierMetadata>;
  refetchPremierInfo: () => void;
}

const PremierPurchase = ({ premierInfo, metadata, refetchPremierInfo }: PremierPurchaseProps) => {
  const account = useActiveWalletContext();
  const [nativePrice, nativePriceLoading] = useGetPriceInUSD(false);
  const [tokenInfo, tokenInfoLoading, ,] = useGetTokenNameSymbol(premierInfo.premierDetails?.token);
  const [participantInfo, isLoadingParticipantInfo, errorParticipantInfo, refetchParticipantInfo] =
    useGetParticipantInfo(account.address as Address, premierInfo.premierAddress);

  const calculatedValues = useMemo(() => {
    const tokenPriceInAvax = Number(toEther(premierInfo?.premierDetails?.tokenPriceInAvax ?? 0n));

    const amountOfTokensToSell = Number(toEther(premierInfo?.premierDetails?.amountOfTokensToSell ?? 0n));

    const totalTokensSold = Number(toEther(premierInfo?.premierDetails?.totalTokenSold ?? 0n));
    const totalAvaxRaised = Number(toEther(premierInfo?.premierDetails?.totalAvaxRaised ?? 0n));
    const totalAvaxToRaise = amountOfTokensToSell * tokenPriceInAvax;
    const tokenPriceUSD = tokenPriceInAvax * Number(nativePrice);
    const totalRaisedUSD = totalTokensSold * tokenPriceInAvax * Number(nativePrice);
    const totalUSDToRaise = totalAvaxToRaise * Number(nativePrice);

    const progressPercent = totalAvaxToRaise > 0 ? (totalAvaxRaised / totalAvaxToRaise) * 100 : 0;
    const hasEnded =
      getCalculatedState(premierInfo.premierDetails, premierInfo.state) === PremierCalculatedState.Complete;

    return {
      tokenPriceInAvax,
      amountOfTokensToSell,
      totalAvaxToRaise,
      totalRaisedUSD,
      totalUSDToRaise,
      tokenPriceUSD,
      totalAvaxRaised,
      progressPercent,
      totalTokensSold,
      hasEnded,
    };
  }, [premierInfo, nativePrice]);

  const renderContent = (content: React.ReactNode) => {
    return tokenInfoLoading || nativePriceLoading ? <Skeleton width="100px" /> : content;
  };

  const refetchInfo = async () => {
    try {
      refetchPremierInfo();
      refetchParticipantInfo();
    } catch (error) {
      console.error('Transaction failed', error);
    }
  };

  return (
    <Card
      sx={{ maxWidth: '550px', width: '100%', height: '100%', boxShadow: 'none', backgroundColor: 'rgba(17, 24, 39)' }}
    >
      <CardHeader
        avatar={<Avatar sx={{ width: 64, height: 64 }} src={metadata?.logoUrl} alt="Project Logo" />}
        title={
          <Stack direction="row" alignItems="center" justifyContent="space-between" width="100%">
            <Stack direction="column" alignItems={'left'} justifyContent={'left'}>
              <Typography variant="h1">{premierInfo?.premierDetails?.name}</Typography>
              <Typography sx={{ color: 'text.secondary' }}>{tokenInfo?.symbol}</Typography>
            </Stack>
            <Stack direction="column" alignItems={'flex-end'} justifyContent={'flex-end'}>
              <Typography variant="body1" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                Price
              </Typography>
              <Typography variant="h1" color="text.primary">
                {renderContent('$ ' + numberToDisplay(calculatedValues.tokenPriceUSD))}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                {renderContent(
                  calculatedValues.tokenPriceInAvax.toLocaleString(undefined, {
                    maximumFractionDigits: 8,
                  }) + ' AVAX',
                )}
              </Typography>
            </Stack>
          </Stack>
        }
      />
      <CardContent
        sx={{
          paddingTop: '0px !important',
        }}
      >
        <Stack direction="column" spacing={1}>
          <Divider />
          <Stack direction="row" justifyContent="end" alignItems="center">
            <StatusBox premierInfo={premierInfo} onRefresh={refetchInfo} />
            {/* refresh button */}
            <IconButton onClick={refetchInfo} color="primary">
              <Refresh />
            </IconButton>
          </Stack>
          {/* Progress Bar */}
          <Box>
            <CustomPremierProgressBar
              currentNativeAmount={calculatedValues.totalAvaxRaised}
              totalNativeAmount={calculatedValues.totalAvaxToRaise}
              amount={calculatedValues.progressPercent}
              hideNativeAmount={true}
              noPadding={true}
            />

            <TokensSold
              totalTokensSold={calculatedValues.totalTokensSold}
              amountOfTokensToSell={calculatedValues.amountOfTokensToSell}
              symbol={tokenInfo?.symbol ?? ''}
            />
          </Box>

          <Divider />

          <Stack direction="row" justifyContent="space-between">
            <TotalRaisedAvax
              totalAvaxRaised={calculatedValues.totalAvaxRaised}
              totalAvaxToRaise={calculatedValues.totalAvaxToRaise}
            />

            <TotalRaisedUSD
              totalRaisedUSD={calculatedValues.totalRaisedUSD}
              totalToRaiseUSD={calculatedValues.totalUSDToRaise}
            />
          </Stack>

          <Divider />

          {participantInfo &&
            (!calculatedValues.hasEnded ? (
              <PremierParticipate
                premierInfo={premierInfo}
                participantInfo={participantInfo}
                refetchPremierInfo={refetchInfo}
              />
            ) : (
              <PremierVesting
                premierInfo={premierInfo}
                tokenInfo={tokenInfo}
                participantInfo={participantInfo}
                isParticipantInfoLoading={isLoadingParticipantInfo}
                refetchPremierInfo={refetchInfo}
              />
            ))}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default PremierPurchase;
