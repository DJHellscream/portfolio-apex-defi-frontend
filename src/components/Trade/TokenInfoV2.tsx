import { bigIntToShortScale } from '@/functions/toDisplayValue';
import useGetTokenInfo from '@/hooks/Core/useGetTokenInfo';
import {
  Box,
  Button,
  ButtonProps,
  Card,
  CardContent,
  IconButton,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
  styled,
} from '@mui/material';
import { Address, formatEther } from 'viem';
import {
  btcBurnedSupply,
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
  LinkOutlined,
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
import SubscriptNumber from '../Custom/SubscriptNumber';
import useGetStakingPoolInfoByToken from '@/hooks/Core/useGetStakingPoolInfoByToken';
import ADDRESSES from '@/config/constants/contracts';
import { DiscordIcon } from '@/config/svgIcons';
import { useTokenList } from '@/providers/hooks/useTokenList';
import useGetTokenSupply from '@/hooks/Core/useGetTokenSupply';
import { ApexWrappedToken } from '../TradeV2/types';
import TokenLogo from '../Custom/TokenLogo';
import { shortenAddress } from 'thirdweb/utils';

interface CustomButtonProps extends ButtonProps {
  href?: string;
  target?: string;
  rel?: string;
}

interface TokenInfoV2Props {
  tokenAddress?: Address;
  chainId?: number;
}

const CenteredTypographyWithIcon = ({ text }: { text: string }) => (
  <Box display="flex" alignItems="center">
    <Typography variant="body3" color="text.secondary">
      {text}
    </Typography>
    <PoolOutlined sx={{ color: 'text.secondary', height: '15px', width: '15px', marginLeft: '4px' }} />
  </Box>
);

// eslint-disable-next-line @typescript-eslint/no-unused-vars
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

const TokenInfoV2: React.FC<TokenInfoV2Props> = ({ tokenAddress, chainId }) => {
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

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
    marketCapContent = renderContent(
      calculateMarketCapUSD(
        tokenInfo,
        priceUSD,
        tokenInfo?.symbol === 'aBTC.b' ? { value: btcBurnedSupply } : burnBalance,
        deadBalance,
      ),
    );
  }

  return (
    <Card sx={{ width: '100%', mb: 1, minHeight: 80, maxHeight: 150, overflow: 'hidden' }}>
      <CardContent sx={{ p: 2, py: 1.5 }}>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ width: '100%', height: '100%' }}>
          {/* Left: Logo, Symbol, Name, Socials, Description */}
          <Stack direction="row" alignItems="center" spacing={1} sx={{ flex: 1 }}>
            <TokenLogo tokenAddress={tokenAddress} alt="Token Logo" style={{ width: 44, height: 44, marginRight: 1 }} />
            <Stack>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="body2" fontWeight={700} sx={{ lineHeight: 1 }}>
                  {renderContent(tokenInfo?.symbol)}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 400, lineHeight: 1 }}>
                  {renderContent(tokenInfo?.name)}
                </Typography>
              </Stack>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="subtitle2" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                  {renderContent(shortenAddress(tokenAddress ?? '', 4)) || ''}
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
                    <LinkOutlined fontSize="small" color="primary" />
                  </IconButton>
                </Tooltip>
                {checkForMetadata() && (
                  <Stack direction="row" spacing={0.5} alignItems="center">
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
                )}
              </Stack>
            </Stack>
          </Stack>

          {/* Middle/Right: Key Stats */}
          <Stack direction="row" alignItems="center" spacing={2} sx={{ flex: 2 }}>
            {/* Price */}
            <Stack alignItems="flex-start">
              <Typography variant="body2" color="text.secondary">
                Price USD
              </Typography>
              <Typography variant="body2">
                ${renderContent(<SubscriptNumber value={Number(calculatePriceUSD(tokenInfo, priceUSD))} />)}
              </Typography>
            </Stack>
            {/* Price AVAX */}
            <Stack alignItems="flex-start">
              <Typography variant="body2" color="text.secondary">
                Price {nativeSymbol ?? 'NATIVE'}
              </Typography>
              <Typography variant="body2">
                {renderContent(<SubscriptNumber value={Number(calculatePrice(tokenInfo))} />)}
              </Typography>
            </Stack>
            {/* Liquidity */}
            <Stack alignItems="flex-start">
              <Typography variant="body2" color="text.secondary">
                Liquidity
              </Typography>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="body2">${renderContent(calculateLiquidityUSD(tokenInfo, priceUSD))}</Typography>
                {percentSupplyLocked > 0 || percentSupplyStaked > 0 ? (
                  <LockIconWithProgress
                    totalLPSupply={lpTotalSupply ?? 0n}
                    percentLocked={percentSupplyLocked}
                    percentStaked={percentSupplyStaked}
                    size={25}
                    locksByToken={locksByToken}
                  />
                ) : null}
              </Stack>
            </Stack>
            {/* FDV */}
            <Stack alignItems="flex-start">
              <Typography variant="body2" color="text.secondary">
                FDV
              </Typography>
              <Typography variant="body2">
                ${' '}
                {renderContent(
                  calculateFDV(
                    tokenInfo,
                    priceUSD,
                    tokenInfo?.symbol === 'aBTC.b' ? { value: btcBurnedSupply } : burnBalance,
                    deadBalance,
                  ),
                )}
              </Typography>
            </Stack>
            {/* Market Cap */}
            <Stack alignItems="flex-start">
              <Typography variant="body2" color="text.secondary">
                Mkt Cap
              </Typography>
              <Typography variant="body2">${marketCapContent}</Typography>
            </Stack>
            {/* Supply */}
            <Stack alignItems="flex-start">
              <Typography variant="body2" color="text.secondary">
                Supply
              </Typography>
              <Typography variant="body2">
                {renderContent(bigIntToShortScale(tokenSupply ?? tokenInfo?.totalSupply ?? 0n))}
              </Typography>
            </Stack>
            {/* Fee */}
            <Stack alignItems="flex-start">
              <Typography variant="body2" color="text.secondary">
                Fee
              </Typography>
              <Typography variant="body2">
                {renderContent(((tokenInfo?.tradingFee ?? 0n) / 100n).toString() + '%')}
              </Typography>
            </Stack>
            {/* Max Wallet */}
            <Stack alignItems="flex-start">
              <Typography variant="body2" color="text.secondary">
                Max Wallet
              </Typography>
              <Typography variant="body2">
                {tokenInfo?.maxWalletEnabled &&
                (tokenInfo?.maxWalletPercent ?? 0n) > 0n &&
                (tokenInfo?.maxWalletPercent ?? 0n) < 10000n
                  ? `${(tokenInfo.maxWalletPercent ?? 0n) / 100n}%`
                  : 'no limit'}
              </Typography>
            </Stack>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};
export default TokenInfoV2;
