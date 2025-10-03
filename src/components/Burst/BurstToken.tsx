import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Grid, Box, Tabs, Tab, Card, CardContent, Stack, Button, useTheme, useMediaQuery } from '@mui/material';
import { useParams } from 'react-router-dom';
import useBurstFactoryTokens from '@/providers/hooks/useBurstFactoryTokens';
import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';
import { useChainId } from 'wagmi';
import { Address } from 'viem';
import BurstSwap from './BurstSwap';
import { TokenBalanceProvider } from '@/providers/TokenBalanceProvider';
import CardSkeleton from '../Skeletons/CardSkeleton';
import BurstSwapsTable from './BurstSwapsTable';
import BurstTokenCardLarge from './BurstTokenCardLarge';
import BurstStaking from './BurstStaking';
import useGetTokenInfo from '@/hooks/Core/useGetTokenInfo';
import BurstTokenCardSkeleton from '../Skeletons/BurstTokenCardSkeleton';
import BurstCommentTable from './BurstCommentTable';
import useGetBinDetails from '@/hooks/Burst/useGetBinDetails';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import TableSkeleton from '../Skeletons/TableSkeleton';
import Swap from '../Trade/Swap';
import BurstHoldersList from './BurstHoldersList';
import MaxWalletPercent from '../DashboardItems/MaxWalletPercent';

const BurstToken: React.FC = () => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down(425));
  const account = useActiveWalletContext();
  const walletAddress = account?.address as Address;
  const activeChainId: ChainId = useChainId();
  const burstFactoryAddress = ADDRESSES.BURST_FACTORY_ADDRESS[activeChainId];
  const [metadataURIModalOpen, setMetadataURIModalOpen] = useState(false);

  const EditMetadataModal = lazy(() => import('../DashboardItems/EditMetadataModal'));

  const { tokenAddress } = useParams<{ tokenAddress: string }>();
  const {
    burstTokenInfo,
    curveDetails,
    nativePriceUSD,
    refreshBurstTokenInfo,
    isLoading: providerLoading,
  } = useBurstFactoryTokens();

  const token = burstTokenInfo.find((t) => t?.burstTokenAddress === tokenAddress);
  const curve = curveDetails.find((c) => c?.index === token?.curveIndex) ?? null;

  const [binDetails, binDetailsLoading, , refreshBinDetails] = useGetBinDetails(
    burstFactoryAddress,
    tokenAddress as Address,
  );

  const [tokenInfo, tokenInfoLoading, tokenInfoError] = useGetTokenInfo(tokenAddress as Address);

  const isLoading = providerLoading || binDetailsLoading || tokenInfoLoading || !token || tokenInfoError;
  const hasLaunched = token?.hasLaunched;

  // Tab state for switching between swaps and comments
  const [selectedTab, setSelectedTab] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  function handleOnSwapComplete() {
    refreshBinDetails();
    refreshBurstTokenInfo();
  }

  function handleOnMaxWalletUpdateComplete() {
    refreshBurstTokenInfo();
  }

  // Inject breadcrumb schema
  useEffect(() => {
    if (!token || !tokenAddress) return;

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
          name: 'Burst',
          item: 'https://apexdefi.xyz/burst',
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: tokenInfo?.name || 'Token Details',
          item: `https://apexdefi.xyz/burst/${tokenAddress}`,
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
  }, [token, tokenAddress, tokenInfo]);

  return (
    <Box
      sx={{ maxWidth: '100%', mx: 'auto', width: '100%', padding: '0px', minHeight: '100vh' }}
      justifyContent={'center'}
    >
      <Grid container spacing={1} sx={{ flex: 1 }}>
        <Grid item xs={12} md={8}>
          {isLoading ? (
            <BurstTokenCardSkeleton isCompactView={false} />
          ) : (
            <BurstTokenCardLarge
              token={token}
              tokenInfo={tokenInfo}
              binDetails={binDetails}
              curveDetails={curve}
              nativePriceUSD={nativePriceUSD}
            />
          )}
        </Grid>

        <TokenBalanceProvider tokenAddress={token?.burstTokenAddress}>
          {/* BurstSwap Section */}
          <Grid item xs={12} md={4}>
            {isLoading ? (
              <CardSkeleton />
            ) : token.hasLaunched && token.burstTokenAddress ? (
              <Swap tokenAddress={token.burstTokenAddress} />
            ) : (
              <BurstSwap
                token={token}
                binDetails={binDetails}
                curveDetails={curve}
                burstFactoryAddress={burstFactoryAddress}
                onSwapComplete={handleOnSwapComplete}
              />
            )}
          </Grid>

          {/* Tabs and Content Section */}
          <Grid item xs={12} md={8}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: isSmallScreen ? 'column' : 'row', // Stack tabs on small screens
                justifyContent: 'space-between',
                alignItems: isSmallScreen ? 'flex-start' : 'center',
                borderBottom: 1,
                borderColor: 'transparent',
              }}
            >
              {/* Left-aligned Tabs */}
              <Tabs
                value={selectedTab >= 0 && selectedTab <= 3 ? selectedTab : false} // Default to "Swaps" if out of range
                onChange={handleTabChange}
                aria-label="burst tabs"
                variant={isSmallScreen ? 'scrollable' : 'fullWidth'} // Use scrollable tabs on small screens
                scrollButtons={isSmallScreen ? 'auto' : false} // Enable scroll buttons for smaller screens
                sx={{
                  '& .MuiTab-root': {
                    fontSize: isSmallScreen ? '0.8rem' : '1rem', // Decrease font size on small screens
                    minWidth: isSmallScreen ? 'auto' : 'auto', // Adjust tab width
                    padding: isSmallScreen ? '4px 8px' : '8px 16px', // Reduce padding on small screens
                  },
                  '& .MuiTabs-indicator': {
                    height: 3, // Slightly thicker indicator for visibility
                  },
                }}
              >
                <Tab label="Swaps" value={0} />
                <Tab label="Comments" value={1} />
                <Tab label="Holders" value={2} />
                {/*Display the "Manage" tab only if the user is the token creator and the token has not launched */}
                {token?.creator === account.address && !token?.hasLaunched && (
                  <Tab
                    sx={{
                      color: theme.palette.secondary.main,
                      boxShadow: `inset 0 0 10px ${theme.palette.secondary.main}`,
                      '&.Mui-selected': {
                        boxShadow: `inset 0 0 20px ${theme.palette.primary.main}`,
                      },
                    }}
                    label="Manage"
                    value={3}
                  />
                )}
              </Tabs>
            </Box>

            {selectedTab === 3 && (
              <Box>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                    overflow: 'visible',
                    alignItems: 'center',
                    contentVisibility: 'auto',
                  }}
                >
                  <CardContent>
                    <Stack spacing={2}>
                      <MaxWalletPercent
                        isConnectedOwner={token?.creator === account.address}
                        tokenAddress={tokenAddress as Address}
                        maxWallet={Number(tokenInfo?.maxWalletPercent) / 100}
                        isBurst={true}
                        onMaxWalletUpdateComplete={handleOnMaxWalletUpdateComplete}
                      />
                      <Button variant="contained" onClick={() => setMetadataURIModalOpen(true)}>
                        Edit Metadata URI
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              </Box>
            )}

            {/* Display the BurstSwapsTable or BurstCommentTable based on the selected tab */}
            {selectedTab === 0 && (isLoading ? <TableSkeleton /> : <BurstSwapsTable token={token} />)}
            {selectedTab === 1 &&
              (isLoading ? (
                <TableSkeleton />
              ) : (
                <Box>
                  <BurstCommentTable walletAddress={walletAddress} tokenAddress={tokenAddress as Address} />
                </Box>
              ))}
            {selectedTab === 2 &&
              (isLoading ? (
                <CardSkeleton />
              ) : (
                <BurstHoldersList
                  burstFactoryAddress={burstFactoryAddress}
                  tokenAddress={tokenAddress as Address}
                  totalSupply={tokenInfo?.totalSupply ?? 0n}
                />
              ))}
          </Grid>

          {/* BurstStaking Section */}
          <Grid item xs={12} md={4}>
            {isLoading && !hasLaunched ? (
              <CardSkeleton />
            ) : (
              <BurstStaking
                token={token}
                burstFactoryAddress={burstFactoryAddress}
                curveDetails={curve}
                nativePriceUSD={nativePriceUSD}
              />
            )}
          </Grid>
        </TokenBalanceProvider>
      </Grid>

      <Suspense fallback={<></>}>
        <EditMetadataModal
          open={metadataURIModalOpen}
          onClose={() => setMetadataURIModalOpen(false)}
          tokenAddress={token?.burstTokenAddress as Address}
          burstFactoryAddress={burstFactoryAddress}
          metadataURI={tokenInfo?.metadataURI ?? ''}
        />
      </Suspense>
    </Box>
  );
};

export default BurstToken;
