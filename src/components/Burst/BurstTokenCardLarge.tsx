import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Avatar,
  IconButton,
  Box,
  Divider,
  useMediaQuery,
  useTheme,
  Tooltip,
} from '@mui/material';
import {
  BinDetails,
  BurstTokenInfo,
  CurveDetails,
  Dex,
  ImageBox,
  InfoBox,
  InfoBoxNoBorder,
  TokenInfo,
} from '@/config/types';
import useGetTokenLogoUrl from '@/hooks/Core/useGetTokenLogoUrl';
import { ContentCopyOutlined, Language as GlobeIcon, Telegram as TelegramIcon } from '@mui/icons-material';
import XIcon from '@mui/icons-material/X';
import { fetchIPFSJson } from '@/functions/ipfs';
import {
  isValidURL,
  isValidTwitterURL,
  isValidXURL,
  isValidTelegramURL,
  isValidDiscordURL,
  copyToClipboard,
  getTimeSinceTransactionNoSubTimeframe,
} from '@/functions/helpers';
import DOMPurify from 'dompurify';
import { DiscordIcon, PharaohIcon } from '@/config/svgIcons';
import { Address, formatEther, parseEther } from 'viem';
import { green } from '@mui/material/colors';
import CurveChartResponsive from '../Custom/CurveChartResponsive';
import { truncate } from '@/features/truncateAddress';
import { useExternalNavigation } from '@/hooks/Core/useExternalNavigation';
import CustomBurstProgressBar from '../Custom/CustomBurstProgressBar';
import { calculateMarketCapUSD } from '@/functions/calculateTokenMetrics';
import { useBalance, useChainId } from 'wagmi';

import {
  BURN_ADDRESS,
  DEAD_ADDRESS,
  defaultDexAllocations,
  defaultDexAllocationsBase,
  dexSelectableChainList,
} from '@/config/constants/constants';
import { ChainId } from '@/config/chains';
import useGetTokenBannerUrl from '@/hooks/Core/useGetTokenBannerUrl';
import { fillPercentage, getAvaxFilled, tokensPerAvax } from '@/functions/burstHelpers';

interface BurstTokenCardProps {
  token: BurstTokenInfo;
  tokenInfo: TokenInfo | null;
  curveDetails: CurveDetails | null;
  binDetails: BinDetails | null;
  nativePriceUSD?: string;
}

const BurstTokenCardLarge: React.FC<BurstTokenCardProps> = ({
  token,
  tokenInfo,
  curveDetails,
  binDetails,
  nativePriceUSD,
}) => {
  if (!token) {
    return null;
  }
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down(768));
  const isSuperSmall = useMediaQuery(theme.breakpoints.down(400));
  const activeChainId: ChainId = useChainId();
  const isBase = activeChainId === ChainId.BASE;
  const openExternalPage = useExternalNavigation();
  const [jsonMetadata, setJsonMetadata] = useState<any>({}); // eslint-disable-line @typescript-eslint/no-explicit-any

  const tokenAddress: Address = token.burstTokenAddress as Address;
  const tokenLogoUrl = useGetTokenLogoUrl(tokenAddress);
  const bannerLogoUrl = useGetTokenBannerUrl(tokenAddress, undefined, true);
  const imageDimensions = isMobile ? 75 : 175;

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

  const totalSupply = tokenInfo?.totalSupply
    ? Number(formatEther(tokenInfo.totalSupply)).toLocaleString(undefined, {
        maximumFractionDigits: 2,
      })
    : '0';

  const maxWalletPercent =
    tokenInfo?.maxWalletEnabled &&
    (tokenInfo?.maxWalletPercent ?? 0n) > 0n &&
    (tokenInfo?.maxWalletPercent ?? 0n) < 10000n
      ? `${(Number(tokenInfo?.maxWalletPercent) / 100).toLocaleString(undefined, { maximumFractionDigits: 2 })}%`
      : 'no limit';

  return (
    <Card sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <CardContent sx={{ flex: 1, height: '100%' }}>
        <Stack direction="column" spacing={1} height={'100%'} justifyContent={'space-evenly'} textAlign={'center'}>
          <Stack direction="row" justifyContent="center" spacing={1}>
            <Stack spacing={1} direction="row" justifyContent={'space-between'} alignItems={'center'}>
              <Avatar sx={{ width: imageDimensions, height: imageDimensions, marginRight: 0 }} src={tokenLogoUrl} />
              <Stack direction="column" spacing={1}>
                <Typography fontSize="24px" fontWeight="600">
                  {tokenInfo?.symbol ?? 'Burst'}
                </Typography>
                <Typography fontSize="16px" color="text.secondary" sx={{ marginTop: '0px !important' }}>
                  {tokenInfo?.name ?? 'Burst'}
                </Typography>
              </Stack>
              <Stack direction={'column'} gap={1} display={'flex'} flexWrap={'wrap'} width={'auto'}>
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
            <CurveChartResponsive
              tokenSymbol={tokenInfo?.symbol ?? 'Burst'}
              tokens={binDetails?.binTokens ?? []}
              avax={binDetails?.binAvax ?? []}
              tokensPerAvax={tokensPerAvax(token, curveDetails, binDetails)}
              height={imageDimensions}
              width={'100%'}
            />
          </Stack>
          <Stack direction="row" justifyContent="center" alignItems={'center'} spacing={5}>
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
            </Stack>
            <Stack direction="row" justifyContent="center" alignItems={'center'} spacing={1}>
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
          </Stack>
          <Stack direction="row" justifyContent="center" spacing={1} marginTop={2}>
            <InfoBox>
              <Typography variant="body3" color="text.secondary">
                Description
              </Typography>
              <Typography variant="body2" dangerouslySetInnerHTML={{ __html: sanitizedDescription ?? '_' }} />
            </InfoBox>
          </Stack>
          <Stack direction={isMobile ? 'column' : 'row'} justifyContent="space-evenly" spacing={1}>
            <InfoBox>
              <Stack direction="row" spacing={2}>
                <InfoBoxNoBorder>
                  <Typography variant="body3" color="text.secondary">
                    MKT CAP
                  </Typography>
                  <Typography variant="body2" color={green[400]} fontWeight={'bold'}>
                    ${currentMarketCap()}
                  </Typography>
                </InfoBoxNoBorder>
                <Divider orientation="vertical" flexItem />
                <InfoBoxNoBorder>
                  <Typography variant="body3" color="text.secondary">
                    SUPPLY
                  </Typography>
                  <Typography variant="body2">{totalSupply}</Typography>
                </InfoBoxNoBorder>
                <Divider orientation="vertical" flexItem />
                <InfoBoxNoBorder>
                  <Typography variant="body3" color="text.secondary">
                    MAX
                  </Typography>
                  <Typography variant="body2">{maxWalletPercent}</Typography>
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

            {/* Only if custom dex allocations are allowed */}
            {dexSelectableChainList.includes(activeChainId) ? (
              <ImageBox>
                <Stack display={'flex'} direction="row" spacing={1} width={'100%'} justifyContent={'space-evenly'}>
                  {token.dexAllocations?.map(
                    (dexAllocation) =>
                      Number(dexAllocation?.allocation ?? 0) > 0 && (
                        <Box key={dexAllocation?.dex} sx={{ alignItems: 'center', display: 'flex' }}>
                          {!isBase && Number(dexAllocation?.dex ?? 0) === Dex.PHARAOH ? (
                            <PharaohIcon sx={{ height: isSuperSmall ? '38px' : '52px', width: 'auto' }} />
                          ) : (
                            <img
                              src={
                                isBase
                                  ? defaultDexAllocationsBase[Number(dexAllocation?.dex ?? 0)].img
                                  : defaultDexAllocations[Number(dexAllocation?.dex ?? 0)].img
                              }
                              alt={`${Number(dexAllocation?.dex ?? 0)} logo`}
                              height={isSuperSmall ? '38px' : '52px'}
                            />
                          )}
                        </Box>
                      ),
                  )}
                </Stack>
              </ImageBox>
            ) : (
              <CustomBurstProgressBar
                sx={{ paddingY: 1, marginY: 0 }}
                currentNativeAmount={getAvaxFilled(binDetails)}
                totalNativeAmount={Number(formatEther(curveDetails?.avaxAtLaunch ?? 0n))}
                amount={fillPercentage(token, binDetails)}
              />
            )}
          </Stack>
          {/* Fill percentage thermometer - Only if dex logos are shown */}
          {dexSelectableChainList.includes(activeChainId) && (
            <CustomBurstProgressBar
              sx={{ paddingY: 1, marginY: 0 }}
              currentNativeAmount={getAvaxFilled(binDetails)}
              totalNativeAmount={Number(formatEther(curveDetails?.avaxAtLaunch ?? 0n))}
              amount={fillPercentage(token, binDetails)}
            />
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default BurstTokenCardLarge;
