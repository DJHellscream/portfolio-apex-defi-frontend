import { useParams } from 'react-router-dom';
import { Address } from 'thirdweb';
import usePremierFactory from '@/providers/hooks/usePremierFactory';
import { useEffect, useState } from 'react';
import { PremierInfo } from '@/config/types';
import useGetPremierMetadata from '@/hooks/Premier/useGetPremierMetadata';
import { Box, Grid, Stack, Tab, Tabs, Typography, useTheme } from '@mui/material';
import Fallback from '@/pages/Fallback/Fallback';
import PremierPurchase from './PremierPurchase';
import PremierSocialIcons from '../PremierSocialIcons';
import PremierTokenInfo from './PremierTokenInfo';
import PremierAbout from './PremierAbout';
import PremierSaleInfo from './PremierSaleInfo';
import useGetBasicTokenInfo from '@/hooks/Premier/useGetBasicTokenInfo';
import DOMPurify from 'dompurify';
import PremierPhaseIndicator from './PremierPhaseIndicator';
import { useChainId } from 'wagmi';
import { ChainId } from '@/config/chains';
import PremierDisclaimer from '../PremierDisclaimer';
import { getCalculatedState } from '@/functions/premierHelpers';
const Premier = () => {
  const theme = useTheme();
  const activeChainId: ChainId = useChainId();
  const primaryColor = theme.palette.primary.main;
  const secondaryColor = theme.palette.secondary.main;
  const { tokenAddress } = useParams<{ tokenAddress: Address }>();
  const [premierInfo, setPremierInfo] = useState<PremierInfo>();
  const [selectedTab, setSelectedTab] = useState(0);

  const { allPremierInfo, isLoading, error, refetchAllPremier } = usePremierFactory();

  useEffect(() => {
    if (allPremierInfo) {
      setPremierInfo(allPremierInfo.find((premier) => premier.premierAddress === tokenAddress));
    }
  }, [allPremierInfo, tokenAddress]);

  const [basicTokenInfo, basicTokenInfoLoading, ,] = useGetBasicTokenInfo(premierInfo?.premierDetails?.token);

  const {
    metadata,
    isLoading: metadataLoading,
    error: metadataError,
  } = useGetPremierMetadata({
    allowPartial: true,
    premierAddress: premierInfo?.premierAddress,
    chainId: activeChainId,
  });

  if (isLoading || metadataLoading) {
    return <Fallback />;
  }

  if (!tokenAddress || !basicTokenInfo) {
    return <div>Token address is required</div>;
  }

  if (!premierInfo) {
    return <div>Premier not found</div>;
  }

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  const tokenName = basicTokenInfo?.name === 'aJACK' ? 'JACK' : basicTokenInfo?.name;

  const premierTitle = metadata?.projectName ? metadata?.projectName + ' Premier' : '';
  const premierInfoTitle = premierInfo.premierDetails?.name ? premierInfo.premierDetails?.name + "'s Premier Info" : '';
  const tokenInfoTitle = tokenName ? tokenName + ' Token Info' : '';
  const aboutTitle = metadata?.projectName ? 'About ' + metadata?.projectName : '';
  const validateDescription = (): string | null => {
    if (metadata && metadata.projectDescription && metadata.projectDescription !== '') {
      const cleanDescription = DOMPurify.sanitize(metadata.projectDescription);
      return cleanDescription;
    }

    return null;
  };

  const sanitizedDescription = validateDescription();

  const handleRefetch = async () => {
    refetchAllPremier();

    // Update the calculated state
    if (premierInfo) {
      setPremierInfo((prev) => {
        if (!prev) return prev;
        const calculatedState = getCalculatedState(prev.premierDetails, prev.state);
        return {
          ...prev,
          calculatedState: calculatedState,
        };
      });
    }
  };

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%' }}>
      {/* <CustomBackButton path="/premier/bulletin-board" text="bulletin board" sx={{ justifyContent: 'flex-start' }} /> */}
      {/* Title */}
      <Typography
        textAlign="center"
        fontSize="48px"
        fontWeight="600"
        sx={{
          background: `linear-gradient(90deg, ${primaryColor}, #8e44ad, ${secondaryColor})`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: 2,
        }}
      >
        {premierTitle}
      </Typography>

      {/* Banner Section */}
      <Box
        sx={{
          width: '100vw', // Full viewport width
          position: 'relative',
          marginLeft: 'calc(-50vw + 50%)', // Center the box
          marginRight: 'calc(-50vw + 50%)',
          left: 0,
          right: 0,
          backgroundImage: `linear-gradient(90deg, rgba(0, 0, 0, 0.3) 0%, rgba(0, 0, 0, 0.3) 100%), url(${metadata?.bannerUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          overflowY: 'visible',
          overflowX: 'clip',
          paddingTop: 3,
          paddingX: 1,
        }}
      >
        <Grid container spacing={3} justifyContent="center" marginTop={2}>
          {/* Left Content */}
          <Grid item xs={12} md={6} sx={{ display: 'flex', justifyContent: 'center' }}>
            <Stack
              direction="column"
              sx={{ maxWidth: '550px', width: '100%', height: '100%', justifyContent: 'center' }}
            >
              <Typography variant="h1" fontWeight="700">
                {metadata?.projectName || ''}
              </Typography>
              {sanitizedDescription && (
                <Typography
                  variant="body2"
                  sx={{ marginTop: 2 }}
                  dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
                />
              )}
              <PremierSocialIcons metadata={metadata} sx={{ marginTop: 2 }} />
            </Stack>
          </Grid>

          {/* Right Content */}
          <Grid item xs={12} md={6} sx={{ display: 'flex', justifyContent: 'center' }}>
            <PremierPurchase premierInfo={premierInfo} metadata={metadata} refetchPremierInfo={handleRefetch} />
          </Grid>
        </Grid>

        {/* Wave */}
        <Box
          sx={{
            aspectRatio: '12/1',
            backgroundImage: 'url(/images/wave-full.svg)',
            backgroundSize: '100%',
            bottom: 0,
            height: 'auto',
            width: '100%',
            transform: 'scale(1.025)',
            transformOrigin: 'center',
            boxSizing: 'border-box',
            display: 'block',
          }}
        />
      </Box>

      {premierInfo && (
        <PremierPhaseIndicator
          premierAddress={premierInfo.premierAddress}
          phase={premierInfo.phase}
          calculatedState={premierInfo.calculatedState}
          startTime={Number(premierInfo.premierDetails?.startTime)}
          duration={Number(premierInfo.premierDetails?.duration)}
        />
      )}

      {/* Tabs */}
      <Tabs
        value={selectedTab}
        onChange={handleTabChange}
        variant="fullWidth"
        sx={{
          marginTop: 4,
          '& .MuiTab-root': {
            fontSize: '1rem',
            minWidth: 'auto',
            padding: '8px 16px',
            boxShadow: 'none',
            borderBottomLeftRadius: 0,
            borderBottomRightRadius: 0,
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            margin: '0 4px', // Add horizontal spacing between tabs
            '&:first-of-type': {
              marginLeft: 0, // Remove left margin from first tab
            },
            '&:last-of-type': {
              marginRight: 0, // Remove right margin from last tab
            },
          },
          '& .MuiTabs-indicator': {
            height: 2,
          },
        }}
      >
        <Tab label={premierInfoTitle} />
        <Tab label={tokenInfoTitle} />
        <Tab label={aboutTitle} />
      </Tabs>

      {selectedTab === 0 && <PremierSaleInfo premierInfo={premierInfo} metadata={metadata} />}
      {selectedTab === 1 && (
        <PremierTokenInfo
          premierInfo={premierInfo}
          basicTokenInfo={basicTokenInfo}
          basicTokenInfoLoading={basicTokenInfoLoading}
        />
      )}
      {selectedTab === 2 && <PremierAbout premierAddress={premierInfo.premierAddress} />}

      <PremierDisclaimer />
    </Box>
  );
};

export default Premier;
