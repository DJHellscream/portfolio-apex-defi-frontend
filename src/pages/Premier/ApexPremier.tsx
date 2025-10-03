import { Box, Button, LinearProgress } from '@mui/material';
import { Stack } from '@mui/material';
import { Grid } from '@mui/material';
import PremierIntro from '@/components/Premier/PremierIntro';
import { useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import usePremierFactory from '@/providers/hooks/usePremierFactory';
import { PremierCalculatedState } from '@/config/types';
import PremierBulletinFeatured from '@/components/Premier/BulletinBoard/PremierBulletinFeatured';
import useFeaturedPremiers, { FeaturedPremier } from '@/hooks/Premier/useFeaturedPremiers';
import PremierDisclaimer from '@/components/Premier/PremierDisclaimer';

const ApexPremier = () => {
  const navigate = useNavigate();
  const [showLoading, setShowLoading] = useState(false);

  const { allPremierInfo, isLoading } = usePremierFactory();

  const { featuredPremiers } = useFeaturedPremiers();

  // Memoize the filtered arrays
  const { featuredPremiersList } = useMemo(
    () => ({
      featuredPremiersList:
        allPremierInfo
          ?.filter(
            (info) =>
              (info.calculatedState === PremierCalculatedState.Active ||
                info.calculatedState === PremierCalculatedState.Upcoming ||
                info.calculatedState === PremierCalculatedState.Complete) &&
              featuredPremiers.some((feature: FeaturedPremier) => feature.address === info.premierAddress),
          )
          .reverse() ?? [],
    }),
    [allPremierInfo, featuredPremiers],
  );

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isLoading) {
      timer = setTimeout(() => setShowLoading(true), 300);
    } else {
      setShowLoading(false);
    }
    return () => clearTimeout(timer);
  }, [isLoading]);

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%' }} justifyContent="center">
      <Grid container spacing={1} justifyContent="center" marginBottom={1}>
        <Grid item xs={12}>
          <Stack direction="column" spacing={2} justifyContent="center" alignItems="center">
            <PremierIntro />
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              justifyContent="center"
              alignItems="center"
              useFlexGap
              flexWrap="wrap"
            >
              <Button
                variant="premier"
                sx={{
                  fontFamily: 'RobotoSlabVariable',
                  textTransform: 'none',
                  fontWeight: 'normal',
                  fontSize: '20px',
                }}
                onClick={() => navigate('/premier/bulletin-board')}
              >
                Bulletin Board
              </Button>

              <Button
                variant="premier"
                sx={{
                  fontFamily: 'RobotoSlabVariable',
                  textTransform: 'none',
                  fontWeight: 'normal',
                  fontSize: '20px',
                }}
                onClick={() => navigate('/premier/apply')}
              >
                Apply
              </Button>
              <Button
                variant="premier"
                sx={{
                  fontFamily: 'RobotoSlabVariable',
                  textTransform: 'none',
                  fontWeight: 'normal',
                  fontSize: '20px',
                }}
                onClick={() => navigate('/premier/manage')}
              >
                Manage
              </Button>
            </Stack>
          </Stack>
        </Grid>
      </Grid>

      {showLoading ? (
        <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%', padding: '8px' }}>
          <LinearProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={3} marginTop={1}>
            <PremierBulletinFeatured premierInfos={featuredPremiersList} />
          </Grid>
        </>
      )}

      <PremierDisclaimer />
    </Box>
  );
};

export default ApexPremier;
