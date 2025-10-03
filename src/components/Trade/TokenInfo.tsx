import { bigIntToShortScale } from '@/functions/toDisplayValue';
import useGetTokenInfo from '@/hooks/Core/useGetTokenInfo';
import {
  Box,
  Button,
  ButtonProps,
  Divider,
  IconButton,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
  styled,
} from '@mui/material';
import { Address, formatEther } from 'viem';
import { truncate } from '@/features/truncateAddress';
import {
  btcBurnedSupply,
  btcTotalSupply,
  copyDirectLink,
  copyToClipboard,
  isValidDiscordURL,
  isValidTelegramURL,
  isValidTwitterURL,
  isValidURL,
  isValidXURL,
} from '@/functions/helpers';
import {
  ContentCopyOutlined,
  PoolOutlined,
  Language as GlobeIcon,
  Telegram as TelegramIcon,
} from '@mui/icons-material';
import XIcon from '@mui/icons-material/X';
import { ChainId } from '@/config/chains';
import {
  bifkn_VESTING_ADDRESS,
  BURN_ADDRESS,
  DEAD_ADDRESS,
  MyBad_VESTING_ADDRESS,
  NATIVE_TOKENS,
} from '@/config/constants/constants';
import { useBalance, useChainId } from 'wagmi';
import useGetPriceInUSD from '@/hooks/Core/useGetPriceInUSD';
import useGetLocksByToken from '@/hooks/Core/useGetLocksByToken';
import React, { useEffect, useState } from 'react';
import useGetLPTotalSupply from '@/hooks/Core/useGetLPTotalSupply';
import LockIconWithProgress from '../Custom/LockIconWithProgress';
import {
  calculatePriceUSD,
  calculatePrice,
  calculateLiquidityUSD,
  calculateMarketCapUSD,
  calculateFDV,
} from '@/functions/calculateTokenMetrics';
import { fetchIPFSJson } from '@/functions/ipfs';
import DOMPurify from 'dompurify';
import { InfoBox } from '@/config/types';
import PriceChanges from './PriceChanges';
import SubscriptNumber from '../Custom/SubscriptNumber';
import useGetStakingPoolInfoByToken from '@/hooks/Core/useGetStakingPoolInfoByToken';
import ADDRESSES from '@/config/constants/contracts';
import { DiscordIcon } from '@/config/svgIcons';
import { useTokenList } from '@/providers/hooks/useTokenList';
import useGetTokenSupply from '@/hooks/Core/useGetTokenSupply';
import { ApexWrappedToken } from '../TradeV2/types';

interface CustomButtonProps extends ButtonProps {
  href?: string;
  target?: string;
  rel?: string;
}

interface TokenInfoProps {
  tokenAddress?: Address;
}

const CenteredTypographyWithIcon = ({ text }: { text: string }) => (
  <Box display="flex" alignItems="center">
    <Typography variant="body3" color="text.secondary">
      {text}
    </Typography>
    <PoolOutlined sx={{ color: 'text.secondary', height: '15px', width: '15px', marginLeft: '4px' }} />
  </Box>
);

const SocialButton = styled((props: CustomButtonProps) => <Button {...props} />)(({ theme }) => ({
  height: '27px',
  padding: '0 4px',
  fontSize: '12px',
  minWidth: 'auto',
  borderRadius: '4px',
  '& .MuiButton-startIcon': {
    margin: 0,
    marginRight: '0px',
  },
  backgroundColor: theme.palette.background.paper,
}));

const TokenInfo: React.FC<TokenInfoProps> = ({ tokenAddress }) => {
  const activeChainId = useChainId() as ChainId;
  const nativeSymbol = NATIVE_TOKENS.SYMBOL[activeChainId];
  const [percentSupplyLocked, setPercentSupplyLocked] = useState<number>(0);
  const [percentSupplyStaked, setPercentSupplyStaked] = useState<number>(0);
  const [jsonMetadata, setJsonMetadata] = useState<any>({}); // eslint-disable-line @typescript-eslint/no-explicit-any

  const { filteredTokens } = useTokenList();

  const [priceUSD] = useGetPriceInUSD(false);
  const [tokenInfo, tokenInfoLoading] = useGetTokenInfo(tokenAddress);
  const [locksByToken] = useGetLocksByToken(tokenInfo?.liquidityToken);
  const [lpTotalSupply] = useGetLPTotalSupply(tokenInfo?.liquidityToken);
  const [poolInfo] = useGetStakingPoolInfoByToken(
    ADDRESSES.BIFKNCHEFV2_ADDRESS[activeChainId],
    tokenInfo?.liquidityToken,
  );

  const isWrapped = filteredTokens.find((token) => token.address === tokenAddress)?.type === 'wrapped';
  const tokenInfoWrapped = filteredTokens.find((token) => token.address === tokenAddress) as ApexWrappedToken;
  const addressToUse =
    isWrapped && tokenInfoWrapped?.underlyingToken?.address ? tokenInfoWrapped.underlyingToken.address : undefined;
  const [tokenSupply, , ,] = useGetTokenSupply(addressToUse as Address);

  useEffect(() => {
    if (tokenSupply !== undefined && tokenInfo) {
      tokenInfo.totalSupply = tokenSupply;
    }
  }, [tokenSupply, tokenInfo]);

  const { data: stakingBalance } = useBalance({
    address: ADDRESSES.BIFKNCHEFV2_ADDRESS[activeChainId],
    chainId: activeChainId,
    token: ADDRESSES.APEX_ADDRESS[activeChainId],
  });

  const { data: bifknVestingBalance } = useBalance({
    address: bifkn_VESTING_ADDRESS,
    chainId: activeChainId,
    token: ADDRESSES.APEX_ADDRESS[activeChainId],
  });

  const { data: mybadVestingBalance } = useBalance({
    address: MyBad_VESTING_ADDRESS,
    chainId: activeChainId,
    token: ADDRESSES.APEX_ADDRESS[activeChainId],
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

  const isApex = tokenAddress?.toLowerCase() === ADDRESSES.APEX_ADDRESS[activeChainId].toLowerCase();

  useEffect(() => {
    const percentStaked =
      (parseFloat(formatEther(poolInfo?.totalStaked ?? 0n)) / parseFloat(formatEther(lpTotalSupply))) * 100;
    if (locksByToken.length > 0) {
      const totalLockedSupply = locksByToken
        .filter((lock) => lock.unlockTime > Date.now() / 1000)
        .reduce((acc, lock) => acc + lock.amount, 0n);
      const percentLocked = (parseFloat(formatEther(totalLockedSupply)) / parseFloat(formatEther(lpTotalSupply))) * 100;
      setPercentSupplyLocked(percentLocked);
    } else {
      setPercentSupplyLocked(0);
    }
    setPercentSupplyStaked(percentStaked);
  }, [locksByToken, poolInfo]);

  useEffect(() => {
    if (tokenInfo && tokenInfo?.metadataURI) {
      fetchIPFSJson(tokenInfo.metadataURI)
        .then((data) => {
          setJsonMetadata(data);
        })
        .catch((error) => console.error('[TokenInfo] Error fetching metadata:', tokenAddress, tokenInfo, error));
    }
  }, [tokenInfo?.metadataURI]);

  const checkForMetadata = () => {
    if (jsonMetadata) {
      if (jsonMetadata.website && jsonMetadata.website !== '') return true;
      if (jsonMetadata.x && jsonMetadata.x !== '') return true;
      if (jsonMetadata.telegram && jsonMetadata.telegram !== '') return true;
      if (jsonMetadata.discord && jsonMetadata.discord !== '') return true;
      if (jsonMetadata.description && jsonMetadata.description !== '') return true;

      return false;
    }
    return false;
  };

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

  useEffect(() => {
    if (!tokenAddress) {
      setJsonMetadata({});
      setPercentSupplyLocked(0);
      setPercentSupplyStaked(0);
    }
  }, [tokenAddress]);

  const sanitizedDescription = validateDescription();

  const renderContent = (content: React.ReactNode) => {
    return tokenInfoLoading ? <Skeleton width="100%" /> : content;
  };

  let marketCapContent;

  if (isApex) {
    marketCapContent = renderContent(
      calculateMarketCapUSD(
        tokenInfo,
        priceUSD,
        { value: (burnBalance?.value ?? 0n) + (bifknVestingBalance?.value ?? 0n) + (mybadVestingBalance?.value ?? 0n) },
        deadBalance,
      ),
    );
  } else {
    const tokenInfoBurned = tokenInfo?.symbol === 'aBTC.b' ? { ...tokenInfo, totalSupply: btcTotalSupply } : tokenInfo;
    const burnAmount = tokenInfo?.symbol === 'aBTC.b' ? { value: btcBurnedSupply } : burnBalance;

    marketCapContent = renderContent(calculateMarketCapUSD(tokenInfoBurned, priceUSD, burnAmount, deadBalance));
  }

  const fdvContent = renderContent(
    calculateFDV(
      tokenInfo?.symbol === 'aBTC.b' ? { ...tokenInfo, totalSupply: btcTotalSupply } : tokenInfo,
      priceUSD,
      burnBalance,
      deadBalance,
    ),
  );

  return (
    <Box>
      <Typography variant="h6">Details</Typography>
      <Stack spacing={1} sx={{ width: '100%' }}>
        <Stack direction="row" justifyContent="space-around" spacing={1}>
          <InfoBox>
            <Stack direction={'column'} spacing={-0.5}>
              <Typography variant="body3" color="text.secondary">
                ADDRESS
              </Typography>
              <Stack direction="row" spacing={1} alignItems={'center'}>
                <Typography variant="body2">
                  {renderContent(truncate(tokenAddress ?? '', { nPrefix: 9, nSuffix: 9 }))}
                </Typography>
                <Tooltip
                  title="Copy to Clipboard"
                  placement="top-end"
                  disableInteractive
                  onClick={() => copyToClipboard(tokenAddress ?? '')}
                  sx={{ paddingRight: '0px !important', paddingLeft: '0px !important' }}
                >
                  <IconButton size="small">
                    <ContentCopyOutlined fontSize="small" color="primary" />
                  </IconButton>
                </Tooltip>
                <Tooltip
                  title="Copy direct link to trade page"
                  placement="top-end"
                  disableInteractive
                  onClick={() => copyDirectLink(tokenAddress ?? '')}
                  sx={{ paddingRight: '0px !important', paddingLeft: '0px !important' }}
                >
                  <IconButton size="small">
                    <GlobeIcon fontSize="small" color="primary" />
                  </IconButton>
                </Tooltip>
              </Stack>
              <Typography variant="body3" color="text.secondary">
                LP ADDRESS
              </Typography>
              <Stack direction="row" spacing={1} alignItems={'center'}>
                <Typography variant="body2">
                  {renderContent(truncate(tokenInfo?.liquidityToken ?? '', { nPrefix: 10, nSuffix: 10 }))}
                </Typography>
                <Tooltip
                  title="Copy to Clipboard"
                  placement="top-end"
                  disableInteractive
                  onClick={() => copyToClipboard(tokenInfo?.liquidityToken ?? '')}
                  sx={{ paddingRight: '0px !important', paddingLeft: '0px !important' }}
                >
                  <IconButton size="small">
                    <ContentCopyOutlined fontSize="small" color="primary" />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Stack>
          </InfoBox>
        </Stack>
        <Stack direction="row" justifyContent="space-around" spacing={1}>
          <InfoBox>
            <Typography variant="body3" color="text.secondary">
              NAME
            </Typography>
            <Typography variant="body2">{renderContent(tokenInfo?.name)}</Typography>
          </InfoBox>
          <InfoBox>
            <Typography variant="body3" color="text.secondary">
              SYMBOL
            </Typography>
            <Typography variant="body2">{renderContent(tokenInfo?.symbol)}</Typography>
          </InfoBox>
        </Stack>
        <Stack direction="row" justifyContent="space-around" spacing={1}>
          <InfoBox>
            <Typography variant="body3" color="text.secondary">
              PRICE USD
            </Typography>
            <Typography variant="body2">
              $
              {renderContent(
                <SubscriptNumber value={Number(calculatePriceUSD(tokenInfo, priceUSD))} precision={6} fixed={6} />,
              )}
            </Typography>
          </InfoBox>
          <InfoBox>
            <Typography variant="body3" color="text.secondary">
              PRICE {nativeSymbol ?? 'NATIVE'}
            </Typography>
            <Typography variant="body2">
              {renderContent(<SubscriptNumber value={Number(calculatePrice(tokenInfo))} />)}
            </Typography>
          </InfoBox>
        </Stack>

        {/* ✅ Price Changes - loads its own data */}
        <PriceChanges tokenAddress={tokenAddress} />

        <Divider />

        <Stack direction="row" justifyContent="space-around" spacing={1}>
          <InfoBox>
            <Typography variant="body3" color="text.secondary">
              LIQUIDITY
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="body2">${renderContent(calculateLiquidityUSD(tokenInfo, priceUSD))}</Typography>
              {percentSupplyLocked > 0 || percentSupplyStaked > 0 ? (
                <LockIconWithProgress
                  totalLPSupply={lpTotalSupply ?? 0n}
                  percentLocked={percentSupplyLocked}
                  percentStaked={percentSupplyStaked}
                  size={30}
                  locksByToken={locksByToken}
                />
              ) : null}
            </Stack>
          </InfoBox>
          <Tooltip
            title={
              <Stack direction={'column'} spacing={0}>
                <Typography variant="body2">Fully Diluted Valuation</Typography>
                <Typography variant="body3" color="text.secondary">
                  (total supply - burned supply) * price
                </Typography>
              </Stack>
            }
            placement="top"
          >
            <InfoBox>
              <Typography variant="body3" color="text.secondary">
                FDV
              </Typography>
              <Typography variant="body2">${fdvContent}</Typography>
            </InfoBox>
          </Tooltip>
          <Tooltip
            title={
              <Stack direction={'column'} spacing={0}>
                <Typography variant="body2">Market cap</Typography>
                <Typography variant="body3" color="text.secondary">
                  (total supply - burned supply - locked supply) * price
                </Typography>
              </Stack>
            }
            placement="top"
          >
            <InfoBox>
              <Typography variant="body3" color="text.secondary">
                MKT CAP
              </Typography>
              <Typography variant="body2">${marketCapContent}</Typography>
            </InfoBox>
          </Tooltip>
        </Stack>
        <Stack direction="row" justifyContent="space-around" spacing={1}>
          <InfoBox>
            <Typography variant="body3" color="text.secondary">
              SUPPLY
            </Typography>
            <Typography variant="body2">
              {renderContent(bigIntToShortScale(tokenSupply ?? tokenInfo?.totalSupply ?? 0n))}
            </Typography>
          </InfoBox>
          <InfoBox>
            <CenteredTypographyWithIcon text={nativeSymbol ?? 'NATIVE'} />
            <Typography variant="body2">
              {renderContent(bigIntToShortScale(tokenInfo?.reserves?.nativeReserve ?? 0n))}
            </Typography>
          </InfoBox>
          <InfoBox>
            <CenteredTypographyWithIcon text={tokenInfo?.symbol ?? 'TOKEN'} />
            <Typography variant="body2">
              {renderContent(bigIntToShortScale(tokenInfo?.reserves?.tokenReserve ?? 0n))}
            </Typography>
          </InfoBox>
        </Stack>
        <Stack direction="row" justifyContent="space-around" spacing={1}>
          <InfoBox>
            <Typography variant="body3" color="text.secondary">
              TRADING FEE
            </Typography>
            <Typography variant="body2">
              {renderContent(((tokenInfo?.tradingFee ?? 0n) / 100n).toString() + '%')}
            </Typography>
          </InfoBox>
          <InfoBox>
            <Typography variant="body3" color="text.secondary">
              MAX WALLET
            </Typography>
            <Stack direction={'row'} spacing={0.5}>
              <Typography variant="body2">
                {tokenInfo?.maxWalletEnabled &&
                (tokenInfo?.maxWalletPercent ?? 0n) > 0n &&
                (tokenInfo?.maxWalletPercent ?? 0n) < 10000n
                  ? `${(tokenInfo.maxWalletPercent ?? 0n) / 100n}%`
                  : 'no limit'}
              </Typography>
            </Stack>
          </InfoBox>
        </Stack>
        {/* Metadata section */}
        {checkForMetadata() ? (
          <>
            <Stack direction="row" display={'flex'} flexWrap={'wrap'} justifyContent="space-evenly">
              {validateWebsite() && (
                <SocialButton
                  aria-label="Go to token website"
                  variant="outlined"
                  startIcon={<GlobeIcon />}
                  href={jsonMetadata.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ marginBottom: '4px' }}
                />
              )}
              {validateX() && (
                <SocialButton
                  aria-label="Go to token X page"
                  variant="outlined"
                  startIcon={<XIcon />}
                  href={jsonMetadata.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ marginBottom: '4px' }}
                />
              )}
              {validateTelegram() && (
                <SocialButton
                  aria-label="Go to token telegram"
                  variant="outlined"
                  startIcon={<TelegramIcon />}
                  href={jsonMetadata.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              )}
              {validateDiscord() && (
                <SocialButton
                  aria-label="Go to token discord"
                  variant="outlined"
                  startIcon={<DiscordIcon />}
                  href={jsonMetadata.discord}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              )}
            </Stack>
            {sanitizedDescription && (
              <Stack direction="row" justifyContent="center" spacing={1} marginTop={2}>
                <InfoBox>
                  <Typography variant="body3" color="text.secondary">
                    Description
                  </Typography>
                  <Typography variant="body2" dangerouslySetInnerHTML={{ __html: sanitizedDescription }} />
                </InfoBox>
              </Stack>
            )}
          </>
        ) : null}
      </Stack>
    </Box>
  );
};

export default TokenInfo;
