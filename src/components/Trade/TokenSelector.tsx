import React, { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import {
  FormControl,
  Select,
  MenuItem,
  Typography,
  IconButton,
  Tooltip,
  Stack,
  Box,
  useTheme,
  Switch,
} from '@mui/material';
import { LinkOutlined } from '@mui/icons-material';
import { useChainId } from 'wagmi';
import useGetAllTokens from '@/hooks/Core/useGetAllTokens';
import useGetAllDeployedTokenInfo from '@/hooks/Core/useGetAllDeployedTokenInfo';
import useGetAllDeployedTokenInfoWithReserves from '@/hooks/Core/useGetAllDeployedTokenInfoWithReserves';
import useGetPriceInUSD from '@/hooks/Core/useGetPriceInUSD';
import { calculateLiquidityUSDToNumber, calculateFDVToNumber } from '@/functions/calculateTokenMetrics';
import TokenSelectorListItem from './TokenSelectorListItem';
import { useExternalNavigation } from '@/hooks/Core/useExternalNavigation';
import { ChainId } from '@/config/chains';
import { Address, zeroAddress } from 'viem';
import useGetWrapperFor314Token from '@/hooks/Core/useGetWrapperFor314Token';
import { useNavigate, useParams } from 'react-router-dom';
import { ApexItIcon } from '@/config/svgIcons';
import ADDRESSES from '@/config/constants/contracts';
import { getSelectedTokenData, setSelectedTokenData } from '@/functions/helpers';
import { CustomModal, ModalContent } from '@/config/types';
import { getAddress } from 'thirdweb';

export type TokenSelectorProps = {
  onMenuItemClick?: (tokenAddress: Address) => void;
  tokenAddress?: Address;
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const TokenSelector: React.FC<TokenSelectorProps> = ({ onMenuItemClick }) => {
  const [includeMicroCaps, setIncludeMicroCaps] = useState(false);
  const theme = useTheme();
  const secondaryColor = theme.palette.secondary.main;
  const navigate = useNavigate();
  const openExternalPage = useExternalNavigation();
  const activeChainId: ChainId = useChainId();
  let liquidityThreshold = 0;
  if (activeChainId === ChainId.BASE) {
    liquidityThreshold = 50;
  } else if (activeChainId === ChainId.AVALANCHE) {
    liquidityThreshold = 250;
  }

  const { tokenAddress } = useParams<{ tokenAddress: Address }>();
  const Wrapper = lazy(() => import('./BIFKNWrapper'));

  const [priceUSD] = useGetPriceInUSD(true);
  const initialToken = tokenAddress
    ? getAddress(tokenAddress)
    : (getSelectedTokenData(activeChainId) as Address | null);
  const [selectedToken, setSelectedToken] = useState<Address | undefined>(initialToken as Address);

  const [addresses, , getAllTokensError] = useGetAllTokens(activeChainId);
  const [allDeployedTokenInfo, , allDeployedTokenInfoError] = useGetAllDeployedTokenInfo(activeChainId, addresses);
  const [tokenInfoWithReserves, , tokenInfoWithReservesError] =
    useGetAllDeployedTokenInfoWithReserves(allDeployedTokenInfo);

  const [wrapperAddress] = useGetWrapperFor314Token(selectedToken as Address);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  const sortedTokenInfoWithReserves = useMemo(() => {
    if (!tokenInfoWithReserves || !priceUSD || priceUSD === '0') return [];

    return (
      tokenInfoWithReserves
        .filter((token) => token?.reserves && token?.totalSupply)
        // filter tokenInfoWithReserves by to exclude tokens with no reserves
        // and exclude tokens with total supply of 0
        // and exclude tokens with liquidity < liquidityThreshold
        .filter((token) => {
          if (!includeMicroCaps) {
            return (
              calculateLiquidityUSDToNumber({ reserves: token?.reserves }, priceUSD) >= liquidityThreshold &&
              token?.totalSupply !== 0n
            );
          } else {
            return true;
          }
        })
        .sort((a, b) => {
          if (!a || !b) return 0;

          const apexAddress = ADDRESSES.APEX_ADDRESS[activeChainId].toLowerCase();
          const xApexAddress = ADDRESSES.xAPEX_ADDRESS[activeChainId].toLowerCase();
          const babyApexAddress = '0x97Fb5798a26213330a51316Ad8F45525537C1BAf'.toLowerCase();

          const babyApexBurnAmount = 313999999000000000000000000n; // 313,999,999 APEX
          const burnBalanceA = a.tokenAddress?.toLowerCase() === babyApexAddress ? babyApexBurnAmount : 0n;
          const burnBalanceB = b.tokenAddress?.toLowerCase() === babyApexAddress ? babyApexBurnAmount : 0n;

          // Calculate market cap and liquidity for each token
          const aMarketCap = calculateFDVToNumber(
            { totalSupply: a.totalSupply, reserves: a.reserves },
            priceUSD,
            { value: burnBalanceA },
            { value: 0n },
          );
          const bMarketCap = calculateFDVToNumber(
            { totalSupply: b.totalSupply, reserves: b.reserves },
            priceUSD,
            { value: burnBalanceB },
            { value: 0n },
          );
          const aLiquidityUSD = calculateLiquidityUSDToNumber({ reserves: a.reserves }, priceUSD);
          const bLiquidityUSD = calculateLiquidityUSDToNumber({ reserves: b.reserves }, priceUSD);

          // Ensure APEX is always first
          if (a.tokenAddress?.toLowerCase() === apexAddress) return -1;
          if (b.tokenAddress?.toLowerCase() === apexAddress) return 1;

          // Ensure xAPEX is always second
          if (a.tokenAddress?.toLowerCase() === xApexAddress) return -1;
          if (b.tokenAddress?.toLowerCase() === xApexAddress) return 1;

          // Sorting logic
          if (aLiquidityUSD < 10 && bLiquidityUSD < 10) {
            return bLiquidityUSD - aLiquidityUSD; // Descending order for < 10 liquidity
          }
          if (aLiquidityUSD < 10) return 1; // Group < 10 liquidity at the end
          if (bLiquidityUSD < 10) return -1;

          if (aLiquidityUSD < 100 && bLiquidityUSD < 100) {
            return bLiquidityUSD - aLiquidityUSD; // Descending order for < 100 liquidity
          }
          if (aLiquidityUSD < 100) return 1; // Group < 100 liquidity above < 10 liquidity
          if (bLiquidityUSD < 100) return -1;

          // For liquidity >= 100, sort by market cap and use liquidity as a tiebreaker
          if (aMarketCap !== bMarketCap) return bMarketCap - aMarketCap;
          return bLiquidityUSD - aLiquidityUSD;
        })
    );
  }, [tokenInfoWithReserves, includeMicroCaps, priceUSD]);

  // Inject dynamic breadcrumbs
  useEffect(() => {
    if (!selectedToken) return;

    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: 'https://apexdefi.xyz/',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Trade',
          item: 'https://apexdefi.xyz/trade',
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: tokenAddress || 'Token Details',
          item: `https://apexdefi.xyz/trade/${selectedToken}`,
        },
      ],
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(breadcrumbSchema);
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, [selectedToken, tokenAddress]);

  useEffect(() => {
    if (initialToken) {
      setSelectedToken(initialToken as Address);
      onMenuItemClick?.(initialToken as Address);
    } else if (sortedTokenInfoWithReserves.length > 0) {
      setSelectedToken(sortedTokenInfoWithReserves[0]?.tokenAddress as Address);
      onMenuItemClick?.(sortedTokenInfoWithReserves[0]?.tokenAddress as Address);
    }
  }, [initialToken, sortedTokenInfoWithReserves]);

  useEffect(() => {
    if (selectedToken) {
      navigate(`/trade/${selectedToken}`);
      onMenuItemClick?.(selectedToken);
    }
  }, [selectedToken, onMenuItemClick]);

  const handleMenuItemClick = useCallback(
    (tokenAddress: Address) => {
      // set the URL to the selected token
      navigate(`/trade/${tokenAddress}`);
      setSelectedTokenData(activeChainId, tokenAddress);
      setSelectedToken(tokenAddress);
      onMenuItemClick?.(tokenAddress);
    },
    [onMenuItemClick],
  );

  const menuItems = useMemo(
    () =>
      sortedTokenInfoWithReserves.map((address) => (
        <MenuItem
          sx={{ paddingLeft: '0px', paddingRight: '5px' }}
          key={address?.tokenAddress}
          value={address?.tokenAddress}
        >
          <TokenSelectorListItem tokenAddress={address?.tokenAddress as Address} />
        </MenuItem>
      )),
    [sortedTokenInfoWithReserves],
  );

  if (getAllTokensError || allDeployedTokenInfoError || tokenInfoWithReservesError) {
    return (
      <Typography variant="body1" color="error">
        Error loading tokens: {getAllTokensError?.name}
      </Typography>
    );
  }

  return (
    <>
      <Stack direction={'column'} spacing={1}>
        <Box title="toggle" display="flex" alignItems="center" sx={{ width: '100%', marginBottom: 1 }}>
          <Switch
            checked={includeMicroCaps}
            onChange={() => setIncludeMicroCaps(!includeMicroCaps)}
            inputProps={{ 'aria-label': 'controlled' }}
          />
          <Typography
            sx={{
              cursor: 'pointer',
              '&:hover': { textDecoration: 'underline', color: 'secondary.main' },
              color: includeMicroCaps ? 'primary.main' : 'text.secondary',
            }}
            variant="body3"
            fontWeight={'bold'}
            onClick={() => setIncludeMicroCaps(true)}
          >
            Micro Caps
          </Typography>
        </Box>
        {wrapperAddress && wrapperAddress !== zeroAddress && (
          <Tooltip title={'Wrap/Unwrap'} placement="top-end" disableInteractive onClick={() => handleOpenModal()}>
            <Stack direction={'row'} justifyContent={'right'} alignItems="center">
              <Typography fontSize={'12px'} color={secondaryColor} textAlign={'right'}>
                Apex your tokens using the icon below
              </Typography>
              <Box sx={{ width: '34px' }}>
                <Typography variant="subtitle2" color={secondaryColor} textAlign={'center'}>
                  &#9660;
                </Typography>
              </Box>
            </Stack>
          </Tooltip>
        )}
        <Stack direction={'row'} alignItems="center" spacing={1}>
          <FormControl
            sx={{
              m: 1,
              width: '100%',
            }}
          >
            <Select
              aria-label="Token Selector"
              labelId="selectedToken-label"
              value={menuItems.length > 0 ? selectedToken : ''}
              label=""
              onChange={(event) => handleMenuItemClick(event.target.value as Address)}
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: '50vh',
                    scrollbarWidth: 'thin',
                    scrollbarColor: `${theme.palette.primary.main} transparent`,
                  },
                },
              }}
            >
              {menuItems}
            </Select>
          </FormControl>
          {selectedToken && (
            <Stack direction={'column'}>
              {wrapperAddress && wrapperAddress !== zeroAddress && (
                <Tooltip
                  title={'Apex your tokens'}
                  placement="top-end"
                  disableInteractive
                  onClick={() => handleOpenModal()}
                >
                  <IconButton size="small">
                    <ApexItIcon />
                  </IconButton>
                </Tooltip>
              )}
              <Tooltip
                title="View on Explorer"
                placement="top-end"
                disableInteractive
                onClick={() => openExternalPage(selectedToken)}
              >
                <IconButton size="small">
                  <LinkOutlined color="primary" />
                </IconButton>
              </Tooltip>
            </Stack>
          )}
        </Stack>
      </Stack>
      <Suspense fallback={<></>}>
        <CustomModal open={isModalOpen} onClose={handleCloseModal}>
          <ModalContent>
            <Wrapper wrappedTokenAddress={selectedToken as Address} />
          </ModalContent>
        </CustomModal>
      </Suspense>
    </>
  );
};

export default TokenSelector;
