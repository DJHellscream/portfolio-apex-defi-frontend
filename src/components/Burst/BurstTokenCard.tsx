import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Avatar,
  CardMedia,
  CardHeader,
  IconButton,
  useMediaQuery,
  useTheme,
  Box,
  Tooltip,
  Divider,
  Grid,
} from '@mui/material';
import { BurstTokenInfo, InfoBox, InfoBoxNoBorder } from '@/config/types';
import useGetTokenInfo from '@/hooks/Core/useGetTokenInfo';
import useGetTokenLogoUrl from '@/hooks/Core/useGetTokenLogoUrl';
import useGetTokenBannerUrl from '@/hooks/Core/useGetTokenBannerUrl';
import { ContentCopyOutlined, Language as GlobeIcon, Telegram as TelegramIcon } from '@mui/icons-material';
import XIcon from '@mui/icons-material/X';
import { fetchIPFSJson } from '@/functions/ipfs';
import {
  isValidURL,
  isValidTwitterURL,
  isValidXURL,
  isValidTelegramURL,
  isValidDiscordURL,
  distributionForChart,
  copyToClipboard,
  getTimeSinceTransactionNoSubTimeframe,
} from '@/functions/helpers';
import DOMPurify from 'dompurify';
import { DiscordIcon } from '@/config/svgIcons';
import useGetBinDetails from '@/hooks/Burst/useGetBinDetails';
import { Address, formatEther, parseEther } from 'viem';
import useGetCurveDetails from '@/hooks/Burst/useGetCurveDetails';
import CurveChart from '../Custom/CurveChart';
import { useHandleNavigation } from '@/hooks/Core/useHandleNavigation';
import BurstTokenCardSkeleton from '../Skeletons/BurstTokenCardSkeleton';
import { green } from '@mui/material/colors';
import CustomBurstProgressBar from '../Custom/CustomBurstProgressBar';
import { calculateMarketCapUSD } from '@/functions/calculateTokenMetrics';
import { DEAD_ADDRESS, BURN_ADDRESS } from '@/config/constants/constants';
import { useBalance, useChainId } from 'wagmi';
import { ChainId } from '@/config/chains';
import TokenLogo from '../Custom/TokenLogo';
import { truncate } from '@/features/truncateAddress';
import { useExternalNavigation } from '@/hooks/Core/useExternalNavigation';
import useGetBurstCommentsByToken from '@/hooks/Burst/useGetBurstCommentsByToken';
import useGetBurstSwapsByToken from '@/hooks/Burst/useGetBurstSwapsByToken';
import { fillPercentage, getAvaxFilled } from '@/functions/burstHelpers';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import useGetDistributorAddress from '@/hooks/Burst/useGetDistributorAddress';
import useGetDistributorInfo from '@/hooks/Burst/useGetDistributorInfo';

interface BurstTokenCardProps {
  burstFactoryAddress: Address;
  token: BurstTokenInfo;
  nativePriceUSD?: string;
  isCompactView: boolean;
  filter?: string;
  userHasBalance?: boolean;
}

const BurstTokenCard: React.FC<BurstTokenCardProps> = ({
  burstFactoryAddress,
  token,
  nativePriceUSD,
  isCompactView,
  filter,
  userHasBalance,
}) => {
  if (!token) {
    return null;
  }
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = useChainId();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down(768));
  const isSmall = useMediaQuery(theme.breakpoints.down(600));
  const navigate = useHandleNavigation();
  const openExternalPage = useExternalNavigation();
  const [jsonMetadata, setJsonMetadata] = useState<any>({}); // eslint-disable-line @typescript-eslint/no-explicit-any

  const tokenAddress: Address = token.burstTokenAddress as Address;
  const [tokenInfo, tokenInfoLoading, tokenInfoError] = useGetTokenInfo(tokenAddress);
  const [binDetails, binDetailsLoading, binDetailsError] = useGetBinDetails(burstFactoryAddress, tokenAddress);
  const [curveDetails, curveDetailsLoading, curveDetailsError] = useGetCurveDetails(
    burstFactoryAddress,
    token.curveIndex ?? 1,
  );
  const [distributorAddress] = useGetDistributorAddress(burstFactoryAddress, tokenAddress);
  const [distributorInfo, isDistributorInfoLoading, distributorError, refreshDistributorInfo] =
    useGetDistributorInfo(distributorAddress);
  const tokenLogoUrl = useGetTokenLogoUrl(tokenAddress);
  const bannerLogoUrl = useGetTokenBannerUrl(tokenAddress);
  const [commentDetails] = useGetBurstCommentsByToken(tokenAddress as Address);
  const [swaps] = useGetBurstSwapsByToken(tokenAddress as Address);

  const { data: userBalance, isLoading: userBalanceLoading } = useBalance({
    address: accountAddress,
    chainId: activeChainId,
    token: tokenAddress,
    query: { enabled: userHasBalance },
  });

  const { data: deadBalance } = useBalance({
    address: DEAD_ADDRESS,
    chainId: activeChainId,
    token: tokenAddress,
  });

  const { data: burnBalance } = useBalance({
    address: BURN_ADDRESS,
    chainId: activeChainId,
    token: tokenAddress,
  });

  useEffect(() => {
    if (tokenInfo && tokenInfo?.metadataURI) {
      fetchIPFSJson(tokenInfo.metadataURI)
        .then((data) => {
          setJsonMetadata(data);
        })
        .catch((error) => console.error('[TokenInfo] Error fetching metadata:', tokenAddress, tokenInfo, error));
    }
  }, [tokenInfo?.metadataURI]);

  const validateWebsite = () => {
    if (jsonMetadata && jsonMetadata.website && jsonMetadata.website !== '') {
      return isValidURL(jsonMetadata.website);
    }
    return false;
  };

  const validateX = () => {
    if (jsonMetadata && jsonMetadata.x && jsonMetadata.x !== '') {
      return isValidTwitterURL(jsonMetadata.x) || isValidXURL(jsonMetadata.x);
    }
    return false;
  };

  const validateTelegram = () => {
    if (jsonMetadata && jsonMetadata.telegram && jsonMetadata.telegram !== '') {
      return isValidTelegramURL(jsonMetadata.telegram);
    }
    return false;
  };

  const validateDiscord = () => {
    if (jsonMetadata && jsonMetadata.discord && jsonMetadata.discord !== '') {
      return isValidDiscordURL(jsonMetadata.discord);
    }
    return false;
  };

  const validateDescription = (): string | null => {
    if (jsonMetadata && jsonMetadata.description && jsonMetadata.description !== '') {
      const cleanDescription = DOMPurify.sanitize(jsonMetadata.description);
      return cleanDescription;
    }
    return null;
  };

  const sanitizedDescription = validateDescription();

  const currentMarketCap = (): string => {
    if (!token || !curveDetails || !binDetails) return '0';

    if (token.hasLaunched) return calculateMarketCapUSD(tokenInfo, nativePriceUSD ?? '0', burnBalance, deadBalance);

    if (token.currentIndex === undefined || token.initialSupply === undefined || tokenInfo?.totalSupply === undefined) {
      return '0';
    }

    if (!curveDetails.basePrice || !curveDetails.binStepScaleFactor) return '0';

    // Ensure the index and other values are converted to BigInt where necessary
    const currentIndex = BigInt(token.currentIndex);
    const distribution = BigInt(curveDetails.distribution[Number(currentIndex)]);

    const scaledBasePrice =
      (curveDetails.basePrice * curveDetails.binStepScaleFactor[Number(currentIndex)]) / BigInt(100);
    const fullBinTokens = (distribution * token.initialSupply) / BigInt(10000);
    const fullBinAvax = (distribution * scaledBasePrice) / BigInt(100);

    // Perform BigInt operations and convert to number when needed
    const pricePerToken = (fullBinAvax * parseEther('1')) / fullBinTokens;
    const totalAvaxValue = (pricePerToken * BigInt(tokenInfo.totalSupply)) / parseEther('1');

    // Convert BigInt to a float for USD calculations
    const totalAvaxValueNumber = parseFloat(formatEther(totalAvaxValue));
    const nativePriceUSDNumber = parseFloat(nativePriceUSD ?? '0');
    const marketCap = totalAvaxValueNumber * nativePriceUSDNumber;

    return marketCap.toLocaleString(undefined, { maximumFractionDigits: 2 });
  };

  if (
    tokenInfoLoading ||
    tokenInfoError ||
    binDetailsLoading ||
    binDetailsError ||
    curveDetailsLoading ||
    curveDetailsError ||
    userBalanceLoading ||
    isDistributorInfoLoading ||
    distributorError
  ) {
    return (
      <Grid item xs={12} sm={isCompactView ? 12 : 6} md={isCompactView ? 12 : 6} lg={isCompactView ? 12 : 4}>
        <BurstTokenCardSkeleton isCompactView={isCompactView} />
      </Grid>
    );
  }

  // show card if userHasBalance is true and the user has a balance or user has tokens staked
  if (userHasBalance) {
    const isWalletBalanceZero = userBalance === undefined || userBalance?.value === 0n;
    const isStakedBalanceZero =
      !token.hasLaunched || distributorInfo === undefined || distributorInfo?.shares?.amount === 0n;

    if (isWalletBalanceZero && isStakedBalanceZero) {
      return null;
    }
  }

  const textToSearch =
    `${tokenInfo?.name ?? ''} ${tokenInfo?.symbol ?? ''} ${token.burstTokenAddress ?? ''} ${token.creator ?? ''}`.toLowerCase();

  const filtered = filter?.toLowerCase() ?? '';
  if (filtered.length && tokenInfo && !textToSearch.includes(filtered)) {
    return null;
  }

  return (
    <Grid item xs={12} sm={isCompactView ? 12 : 6} md={isCompactView ? 12 : 6} lg={isCompactView ? 12 : 4}>
      <Card
        sx={{
          contentVisibility: 'auto',
          display: 'flex',
          flexDirection: isCompactView ? 'row' : 'column',
          cursor: 'pointer',
        }}
        onClick={() => navigate('burst', tokenAddress)}
      >
        <CardHeader
          title={
            <Stack spacing={1} direction="row" justifyContent={'space-between'}>
              <Stack
                spacing={1}
                direction="row"
                justifyContent={'space-between'}
                alignItems={isMobile ? 'center' : 'start'}
              >
                <Stack direction="column" justifyContent="center" spacing={0}>
                  <Stack direction={'row'} spacing={1} alignItems={'center'}>
                    <Typography variant="h2" fontWeight="600">
                      {tokenInfo?.symbol ?? 'Burst'}
                    </Typography>
                    <Stack direction={'row'} gap={1} display={'flex'} flexWrap={'wrap'}>
                      {validateWebsite() && (
                        <IconButton
                          component="a"
                          href={jsonMetadata.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ padding: 0 }}
                          onClick={(e) => e.stopPropagation()} // Prevent navigation
                        >
                          <GlobeIcon sx={{ '&:hover': { color: 'secondary.main' }, color: 'text.secondary' }} />
                        </IconButton>
                      )}
                      {validateX() && (
                        <IconButton
                          component="a"
                          href={jsonMetadata.x}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ padding: 0 }}
                          onClick={(e) => e.stopPropagation()} // Prevent navigation
                        >
                          <XIcon sx={{ '&:hover': { color: 'secondary.main' }, color: 'text.secondary' }} />
                        </IconButton>
                      )}
                      {validateTelegram() && (
                        <IconButton
                          component="a"
                          href={jsonMetadata.telegram}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ padding: 0 }}
                          onClick={(e) => e.stopPropagation()} // Prevent navigation
                        >
                          <TelegramIcon sx={{ '&:hover': { color: 'secondary.main' }, color: 'text.secondary' }} />
                        </IconButton>
                      )}
                      {validateDiscord() && (
                        <IconButton
                          component="a"
                          href={jsonMetadata.discord}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ padding: 0 }}
                          onClick={(e) => e.stopPropagation()} // Prevent navigation
                        >
                          <DiscordIcon sx={{ '&:hover': { color: 'secondary.main' }, color: 'text.secondary' }} />
                        </IconButton>
                      )}
                    </Stack>
                  </Stack>
                  <Stack direction="row" justifyContent={'left'} spacing={1}>
                    <Typography variant="subtitle2" color="text.secondary">
                      {tokenInfo?.name ?? 'Burst'}
                    </Typography>
                  </Stack>
                </Stack>
              </Stack>
              {!isCompactView && (
                <CurveChart distribution={distributionForChart(token.curveIndex)} height={40} width={40} />
              )}
            </Stack>
          }
          avatar={<Avatar sx={{ width: 56, height: 56, marginRight: 0 }} src={tokenLogoUrl} />}
        />
        {bannerLogoUrl && !isCompactView && (
          <CardMedia
            component="img"
            sx={{
              height: 130,
              width: '100%',
              borderRadius: 1,
              objectFit: 'fit',
            }}
            src={bannerLogoUrl}
            alt="Token Banner"
          />
        )}
        <CardContent sx={{ flex: 1 }}>
          <Stack direction="column" justifyContent="center" textAlign={'center'} spacing={1}>
            {!bannerLogoUrl && !isCompactView && (
              <Box justifyContent={'center'} display={'flex'}>
                <TokenLogo tokenAddress={tokenAddress} alt="Token Banner" style={{ height: '130px', width: '130px' }} />
              </Box>
            )}

            {/* <Typography variant="subtitle2" color="text.primary">
            Burst at: {formatEther(curveDetails?.avaxAtLaunch ?? 0n)} {NATIVE_TOKENS.SYMBOL[activeChainId]}
          </Typography> */}
            <Stack direction="row" justifyContent="center" alignItems={'center'} spacing={1}>
              <Typography variant="subtitle2" color="text.primary">
                Creator:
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
                    openExternalPage(token.creator as Address);
                  }}
                >
                  {truncate(token.creator as Address, { nPrefix: isMobile ? 1 : 4, nSuffix: 4 })}
                </Typography>
              </Tooltip>
              <Typography variant="subtitle2" color="text.primary">
                Address:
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
                    openExternalPage(token.burstTokenAddress as Address);
                  }}
                >
                  {truncate(token.burstTokenAddress as Address, { nPrefix: isMobile ? 1 : 4, nSuffix: 4 })}
                </Typography>
              </Tooltip>
              <Tooltip
                title="Copy to Clipboard"
                placement="top-end"
                disableInteractive
                onClick={(e) => {
                  e.stopPropagation();
                  copyToClipboard(tokenAddress as Address);
                }}
                sx={{ paddingRight: '0px !important', paddingLeft: '0px !important' }}
              >
                <IconButton size="small">
                  <ContentCopyOutlined fontSize="small" color="primary" />
                </IconButton>
              </Tooltip>
            </Stack>
            {!isSmall && (
              <Stack direction="row" justifyContent="center" spacing={1} marginTop={2}>
                <InfoBox>
                  <Typography variant="body3" color="text.secondary">
                    Description
                  </Typography>
                  <Typography variant="body2" dangerouslySetInnerHTML={{ __html: sanitizedDescription ?? '_' }} />
                </InfoBox>
              </Stack>
            )}

            <Stack direction={isSmall ? 'column' : 'row'} justifyContent="space-evenly" spacing={1}>
              <InfoBox>
                <Stack direction="row" spacing={1}>
                  <InfoBoxNoBorder>
                    <Typography variant="body3" color="text.secondary">
                      MKT CAP
                    </Typography>
                    <Typography variant="body2" color={green[400]} fontWeight={'bold'}>
                      ${currentMarketCap()}
                    </Typography>
                  </InfoBoxNoBorder>
                  {isCompactView && (
                    <>
                      <Divider orientation="vertical" flexItem />
                      <InfoBox sx={{ border: 'none' }}>
                        <Typography variant="body3" color="text.secondary">
                          CURVE
                        </Typography>
                        <CurveChart distribution={distributionForChart(token.curveIndex)} height={24} width={24} />
                      </InfoBox>
                    </>
                  )}
                  <Divider orientation="vertical" flexItem />
                  <InfoBoxNoBorder>
                    <Typography variant="body3" color="text.secondary">
                      TXNS
                    </Typography>
                    <Typography variant="body2" color="text.primary" fontWeight={'bold'}>
                      {swaps?.length ?? 0}
                    </Typography>
                  </InfoBoxNoBorder>
                  <Divider orientation="vertical" flexItem />
                  <InfoBoxNoBorder>
                    <Typography variant="body3" color="text.secondary">
                      REPLIES
                    </Typography>
                    <Typography variant="body2" color="text.primary" fontWeight={'bold'}>
                      {commentDetails?.length ?? 0}
                    </Typography>
                  </InfoBoxNoBorder>
                  <Divider orientation="vertical" flexItem />
                  <InfoBoxNoBorder>
                    <Typography variant="body3" color="text.secondary">
                      AGE
                    </Typography>
                    <Typography variant="body2" color="text.primary" fontWeight={'bold'}>
                      {getTimeSinceTransactionNoSubTimeframe(token?.launchTimestamp ?? 0)}
                    </Typography>
                  </InfoBoxNoBorder>
                </Stack>
              </InfoBox>
              {isCompactView && (
                <CustomBurstProgressBar
                  currentNativeAmount={getAvaxFilled(binDetails)}
                  totalNativeAmount={Number(formatEther(curveDetails?.avaxAtLaunch ?? 0n))}
                  amount={fillPercentage(token, binDetails)}
                />
              )}
            </Stack>
            {!isCompactView && (
              <CustomBurstProgressBar
                currentNativeAmount={getAvaxFilled(binDetails)}
                totalNativeAmount={Number(formatEther(curveDetails?.avaxAtLaunch ?? 0n))}
                amount={fillPercentage(token, binDetails)}
              />
            )}
          </Stack>
        </CardContent>
      </Card>
    </Grid>
  );
};

export default BurstTokenCard;
