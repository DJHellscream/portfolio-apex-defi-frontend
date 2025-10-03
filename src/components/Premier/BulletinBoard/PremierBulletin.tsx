import { Avatar, CardHeader, CardMedia, Grid, LinearProgress, Stack } from '@mui/material';
import { Button, Card, CardContent, Typography, Box } from '@mui/material';
import useGetPremierMetadata from '@/hooks/Premier/useGetPremierMetadata';
import { Group, AttachMoney, CalendarToday, ArrowForward, OpenInNew } from '@mui/icons-material';
import { toEther } from 'thirdweb';
import useGetPriceInUSD from '@/hooks/Core/useGetPriceInUSD';
import { numberToDisplay } from '@/functions/toDisplayValue';
import CustomPremierProgressBar from '../../Custom/CustomPremierProgressBar';
import { PremierInfo, PremierState } from '@/config/types';
import { useNavigate } from 'react-router-dom';
import { useMemo } from 'react';
import dayjs from 'dayjs';
import useGetTokenNameSymbol from '@/hooks/Core/useGetTokenNameSymbol';
import PremierSocialIcons from '../PremierSocialIcons';
import TotalRaisedAvax from '../Components/TotalRaisedAvax';
import TotalRaisedUSD from '../Components/TotalRaisedUSD';
import StatusBox from '../Components/StatusBox';
import TokensSold from '../Components/TokensSold';
import { secondaryColor } from '@/themes/AppThemeProvider';
import { ChainId } from '@/config/chains';
import { useChainId } from 'wagmi';

interface PremierBulletinProps {
  premierInfo: PremierInfo;
}

const PremierBulletin = ({ premierInfo }: PremierBulletinProps) => {
  const navigate = useNavigate();
  const activeChainId: ChainId = useChainId();

  const {
    metadata,
    isLoading: metadataLoading,
    error: metadataError,
  } = useGetPremierMetadata({
    allowPartial: false,
    premierAddress: premierInfo.premierAddress,
    chainId: activeChainId,
  });

  const [tokenInfo, tokenInfoLoading, ,] = useGetTokenNameSymbol(premierInfo.premierDetails?.token);

  const [nativePrice, nativePriceLoading] = useGetPriceInUSD(true);

  const calculatedValues = useMemo(() => {
    try {
      const totalAvaxRaised = Number(toEther(premierInfo?.premierDetails?.totalAvaxRaised ?? 0n));
      const amountOfTokensToSell = Number(toEther(premierInfo?.premierDetails?.amountOfTokensToSell ?? 0n));
      const tokenPriceInAvax = Number(toEther(premierInfo?.premierDetails?.tokenPriceInAvax ?? 0n));
      const totalTokensSold = Number(toEther(premierInfo?.premierDetails?.totalTokenSold ?? 0n));
      const totalAvaxToRaise = amountOfTokensToSell * tokenPriceInAvax;
      const totalRaisedUSD = totalAvaxRaised * Number(nativePrice);

      const totalToRaiseUSD = totalAvaxToRaise * Number(nativePrice);
      const progressPercent = totalAvaxToRaise > 0 ? (totalAvaxRaised / totalAvaxToRaise) * 100 : 0;
      const tokenPriceUSD = tokenPriceInAvax * Number(nativePrice);
      const numParticipants = premierInfo?.participants?.length || 0;
      const startTimestamp = Number(premierInfo?.premierDetails?.startTime) * 1000;
      const startDate = startTimestamp ? dayjs(startTimestamp).format('MM.DD.YYYY') : 'TBA';
      const showStatus =
        premierInfo &&
        premierInfo.state &&
        premierInfo.state >= PremierState.Approved &&
        premierInfo.state <= PremierState.Ended;
      const isSaleActive =
        premierInfo &&
        premierInfo.state &&
        premierInfo.state >= PremierState.TokensDeposited &&
        premierInfo.state < PremierState.Ended &&
        dayjs().isAfter(dayjs(startTimestamp));
      const saleActiveText =
        isSaleActive && premierInfo.state && premierInfo.state >= PremierState.TokensDeposited ? 'Active' : 'Ended';
      const statusColor =
        premierInfo?.state === PremierState.Ended ? 'error.light' : isSaleActive ? 'success.light' : secondaryColor;

      return {
        totalAvaxRaised,
        amountOfTokensToSell,
        tokenPriceInAvax,
        totalAvaxToRaise,
        totalRaisedUSD,
        totalToRaiseUSD,
        progressPercent,
        tokenPriceUSD,
        numParticipants,
        startTimestamp,
        startDate,
        statusColor,
        showStatus,
        isSaleActive,
        saleActiveText,
        totalTokensSold,
      };
    } catch (error) {
      console.error('Error in calculatedValues', error);

      return {
        totalAvaxRaised: 0,
        amountOfTokensToSell: 0,
        tokenPriceInAvax: 0,
        totalAvaxToRaise: 0,
        totalRaisedUSD: 0,
        totalToRaiseUSD: 0,
        progressPercent: 0,
        tokenPriceUSD: 0,
        numParticipants: 0,
        startTimestamp: 0,
        startDate: 'TBA',
        statusColor: 'warning.light',
        showStatus: false,
        isSaleActive: false,
        saleActiveText: '',
        totalTokensSold: 0,
      };
    }
  }, [premierInfo, nativePrice]);

  // Instead of multiple return null statements, combine them:
  const shouldHideComponent = metadataError;
  const isLoading = metadataLoading || nativePriceLoading || tokenInfoLoading || !tokenInfo || !premierInfo;

  if (shouldHideComponent) {
    return null;
  }

  return (
    <Grid item xs={12} sm={6} md={4} lg={4}>
      <Card sx={{ contentVisibility: 'auto' }}>
        {/* Add StatusBox here with absolute positioning */}
        {isLoading ? (
          <LinearProgress />
        ) : (
          <>
            <Box
              sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                zIndex: 2,
                borderRadius: 2,
                padding: '4px 8px',
              }}
            >
              <StatusBox premierInfo={premierInfo} />
            </Box>
            <CardMedia
              component="img"
              sx={{
                height: 128,
                width: '100%',
                borderRadius: 1,
                objectFit: 'cover',
              }}
              src={metadata?.bannerUrl}
              alt="Token Banner"
            />
            <CardHeader
              sx={{
                boxShadow: '0 2px 8px black',
                borderRadius: '33px',
                border: 'none',
                transform: 'translateY(-33px)',
                backgroundColor: 'rgb(31, 41, 55)',
                padding: 1,
              }}
              avatar={<Avatar sx={{ width: 56, height: 56 }} src={metadata?.logoUrl} alt="Project Logo" />}
              title={
                <Stack direction="row" alignItems="center" justifyContent="space-between" width="100%">
                  <Typography variant="h3">{premierInfo?.premierDetails?.name}</Typography>
                  <PremierSocialIcons metadata={metadata} sx={{ paddingRight: 1 }} />
                </Stack>
              }
              subheader={
                <Typography sx={{ color: 'text.secondary' }}>
                  {`1 ${tokenInfo?.symbol} = ${toEther(premierInfo?.premierDetails?.tokenPriceInAvax ?? 0n)} AVAX`}
                </Typography>
              }
            />

            <CardContent
              sx={{
                mt: '-33px', // negative margin to pull content upward (adjust this value as needed)
                pt: '33px', // padding at the top to offset the content that is now overlapping
              }}
            >
              {/** Status */}
              {/* <StatusBox premierInfo={premierInfo} /> */}

              {/** Total Raised */}
              <Stack direction="row" justifyContent="space-between" spacing={1} marginTop={1}>
                <TotalRaisedAvax
                  totalAvaxRaised={calculatedValues.totalAvaxRaised}
                  totalAvaxToRaise={calculatedValues.totalAvaxToRaise}
                />

                <TotalRaisedUSD
                  totalRaisedUSD={calculatedValues.totalRaisedUSD}
                  totalToRaiseUSD={calculatedValues.totalToRaiseUSD}
                />
              </Stack>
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

              {/* Info Box with Participants, Token Price, and Start Date */}
              <Stack sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2, mt: 2 }} spacing={1}>
                <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ width: '100%' }}>
                  <Group fontSize="small" />
                  <Typography variant="body1" lineHeight={1}>
                    Participants
                  </Typography>
                  <Box sx={{ flexGrow: 1, borderBottom: '1px solid', borderColor: 'divider', mx: 1 }} />
                  <Typography variant="body1" lineHeight={1}>
                    {calculatedValues.numParticipants}
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ width: '100%' }}>
                  <AttachMoney fontSize="small" />
                  <Typography variant="body1" lineHeight={1}>
                    Token Price
                  </Typography>
                  <Box sx={{ flexGrow: 1, borderBottom: '1px solid', borderColor: 'divider', mx: 1 }} />
                  <Typography variant="body1" lineHeight={1}>
                    {'$' + numberToDisplay(calculatedValues.tokenPriceUSD)}
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ width: '100%' }}>
                  <CalendarToday fontSize="small" />
                  <Typography variant="body1" lineHeight={1}>
                    Start Date
                  </Typography>
                  <Box sx={{ flexGrow: 1, borderBottom: '1px solid', borderColor: 'divider', mx: 1 }} />
                  <Typography variant="body1" lineHeight={1}>
                    {calculatedValues.startDate}
                  </Typography>
                </Stack>
              </Stack>

              <Button
                onClick={() => navigate('/premier/' + premierInfo?.premierAddress)}
                variant="premier"
                sx={{ mt: 1 }}
                fullWidth
                endIcon={<ArrowForward fontSize="small" />}
              >
                View Project
              </Button>
              <Box
                component="a"
                href={`https://snowtrace.io/address/${premierInfo?.premierAddress}`}
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1,
                  color: 'text.secondary',
                  textDecoration: 'none',
                  mt: 1,
                  '&:hover': {
                    color: 'text.primary',
                  },
                }}
              >
                <Typography>View Contract</Typography>
                <OpenInNew fontSize="small" />
              </Box>
            </CardContent>
          </>
        )}
      </Card>
    </Grid>
  );
};

export default PremierBulletin;
