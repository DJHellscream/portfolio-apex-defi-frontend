import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Grid,
  InputAdornment,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { Address, formatEther } from 'viem';
import useBurstFactoryTokens from '@/providers/hooks/useBurstFactoryTokens';
import { ViewModule, ViewList, SearchOutlined } from '@mui/icons-material';
import BurstTokenCard from './BurstTokenCard';
import BurstTokenMarquee from './BurstTokenMarquee';
import { ApexBurstIcon } from '@/config/svgIcons';
import { useNavigate } from 'react-router-dom';
import BurstTokenCardSkeleton from '../Skeletons/BurstTokenCardSkeleton';
import useGetBurstSwapsTrending from '@/hooks/Burst/useGetBurstSwapsTrending';

type Filters = 'trending' | 'new' | 'staking';

const BurstMain = ({ burstFactoryAddress }: { burstFactoryAddress: Address }) => {
  const [isCompactView, setIsCompactView] = useState(false);
  const [tokenSet, setTokenSet] = useState<Filters>('trending');
  const [myTokens, setMyTokens] = useState(false);
  const [searchText, setSearchText] = useState('');
  const navigateToBurstFactory = useNavigate();
  const { burstTokenInfo, nativePriceUSD, isLoading, error } = useBurstFactoryTokens();
  const [burstTrendingDetails, , , fetchTrending] = useGetBurstSwapsTrending(24, 60000);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down(768));

  // Create a map for burstTrendingDetails for fast lookup
  const trendingDetailsMap = new Map(burstTrendingDetails?.map((detail) => [detail.tokenAddress, detail]));

  // Filter tokens based on the selected token set (Trending, New, Burst)
  const filteredTokens = burstTokenInfo.filter((token) => {
    if (tokenSet === 'trending') return !token?.hasLaunched;
    if (tokenSet === 'new') return !token?.hasLaunched && token?.launchTimestamp;
    if (tokenSet === 'staking') return token?.hasLaunched;
    return true;
  });

  // Sort tokens based on the selected token set
  const sortedTokens = [...filteredTokens].sort((a, b) => {
    if (tokenSet === 'trending') {
      const detailsA = a?.burstTokenAddress ? trendingDetailsMap.get(a.burstTokenAddress) : null;
      const detailsB = b?.burstTokenAddress ? trendingDetailsMap.get(b.burstTokenAddress) : null;

      const volumeA = detailsA?.totalVolume || BigInt(0);
      const volumeB = detailsB?.totalVolume || BigInt(0);

      // Primary sorting by totalVolume (descending)
      if (volumeA !== volumeB) {
        return volumeB > volumeA ? 1 : -1;
      }

      // Secondary sorting by swapCount (descending) if totalVolume is the same
      const swapCountA = detailsA?.swapCount || 0;
      const swapCountB = detailsB?.swapCount || 0;
      if (swapCountA !== swapCountB) {
        return swapCountB - swapCountA;
      }

      // Tertiary sorting by currentIndex (descending) if both totalVolume and swapCount are zero
      const bIndex = parseFloat(formatEther(b?.currentIndex ?? 0n));
      const aIndex = parseFloat(formatEther(a?.currentIndex ?? 0n));
      return bIndex - aIndex;
    }

    if (tokenSet === 'new') {
      const bTimestamp = b?.launchTimestamp ?? 0;
      const aTimestamp = a?.launchTimestamp ?? 0;
      return bTimestamp - aTimestamp; // Sort by launchTimestamp for new
    }

    // Sort by MKT Cap for staking (This would be ideal but not implemented yet)
    if (tokenSet === 'staking') {
      const bTimestamp = b?.launchTimestamp ?? 0;
      const aTimestamp = a?.launchTimestamp ?? 0;
      return bTimestamp - aTimestamp; // Sort by launchTimestamp for new
    }

    return 0; // No sorting needed for Burst
  });

  const handleViewChange = (event: any, newAction: React.SetStateAction<boolean>) => {
    if (newAction !== null) setIsCompactView(newAction);
  };

  const handleTokenSetChange = (event: React.MouseEvent<HTMLElement>, newAction: Filters) => {
    if (newAction !== null) setTokenSet(newAction);
  };

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%' }} justifyContent="center">
      <Grid container spacing={1} justifyContent="center" marginBottom={4}>
        <Grid item xs={12} marginBottom={2} height={'126px'}>
          <BurstTokenMarquee maxVisible={5} />
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Stack direction={isMobile ? 'column' : 'row'} spacing={2} alignItems="center" justifyContent="left">
                <ApexBurstIcon sx={{ color: theme.palette.secondary.main, height: '42px', width: '42px' }} />
                <ToggleButtonGroup color="primary" value={tokenSet} exclusive onChange={handleTokenSetChange}>
                  <ToggleButton value="trending">
                    <Typography variant="h4" textTransform="none">
                      Trending
                    </Typography>
                  </ToggleButton>
                  <ToggleButton value="new">
                    <Typography variant="h4" textTransform="none">
                      New
                    </Typography>
                  </ToggleButton>
                  <ToggleButton value="staking">
                    <Typography variant="h4" textTransform="none">
                      Staking
                    </Typography>
                  </ToggleButton>
                </ToggleButtonGroup>
                <ToggleButtonGroup color="primary" value={isCompactView} exclusive onChange={handleViewChange}>
                  <Tooltip title="Full View">
                    <ToggleButton value={false}>
                      <ViewModule fontSize="medium" />
                    </ToggleButton>
                  </Tooltip>
                  <Tooltip title="List View">
                    <ToggleButton value={true}>
                      <ViewList fontSize="medium" />
                    </ToggleButton>
                  </Tooltip>
                </ToggleButtonGroup>
                <Button variant="contained" onClick={() => navigateToBurstFactory('/burstFactory')}>
                  Create
                </Button>
                <TextField
                  label=""
                  placeholder="Search tokens..."
                  variant="outlined"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  sx={{
                    width: '100%',
                    maxWidth: '175px',
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <SearchOutlined />
                      </InputAdornment>
                    ),
                  }}
                />
                <Stack direction={'row'} alignItems={'center'}>
                  <Checkbox
                    checked={myTokens}
                    onChange={(event) => setMyTokens(event.target.checked)}
                    color="primary"
                    inputProps={{ 'aria-label': 'secondary checkbox' }}
                  />
                  <Typography variant="body2">My Tokens</Typography>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {!error ? (
        <Grid container spacing={1}>
          {sortedTokens.map((token) => (
            <BurstTokenCard
              burstFactoryAddress={burstFactoryAddress}
              token={token}
              nativePriceUSD={nativePriceUSD}
              isCompactView={isCompactView}
              filter={searchText}
              userHasBalance={myTokens}
              key={token?.burstTokenAddress}
            />
          ))}
        </Grid>
      ) : (
        <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%' }}>
          <Grid container spacing={1}>
            {[...Array(3)].map((_, index) => (
              <Grid
                item
                xs={12}
                sm={isCompactView ? 12 : 6}
                md={isCompactView ? 12 : 6}
                lg={isCompactView ? 12 : 4}
                key={index}
              >
                <BurstTokenCardSkeleton isCompactView={isCompactView} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Box>
  );
};

export default BurstMain;
