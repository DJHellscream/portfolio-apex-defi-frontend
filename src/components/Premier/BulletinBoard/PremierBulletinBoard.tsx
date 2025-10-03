import { useState, useEffect, useMemo } from 'react';
import usePremierFactory from '@/providers/hooks/usePremierFactory';
import { Box, LinearProgress, Grid, Typography } from '@mui/material';
import { PremierCalculatedState } from '@/config/types';
import PremierBulletinBoardHeader from './PremierBulletinBoardHeader';
import PremierBulletinActive from './PremierBulletinActive';
import PremierBulletinUpcoming from './PremierBulletinUpcoming';
import PremierBulletinComplete from './PremierBulletinComplete';
import PremierDisclaimer from '../PremierDisclaimer';

const PremierBulletinBoard = () => {
  const [showLoading, setShowLoading] = useState(false);

  const { allPremierInfo, isLoading, error, refetchAllPremier } = usePremierFactory();

  // Memoize the filtered arrays
  const { activePremiers, upcomingPremiers, completePremiers } = useMemo(
    () => ({
      activePremiers: allPremierInfo?.filter((info) => info.calculatedState === PremierCalculatedState.Active) ?? [],
      upcomingPremiers:
        allPremierInfo?.filter((info) => info.calculatedState === PremierCalculatedState.Upcoming) ?? [],
      completePremiers:
        allPremierInfo?.filter((info) => info.calculatedState === PremierCalculatedState.Complete) ?? [],
    }),
    [allPremierInfo],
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

  if (!allPremierInfo || (allPremierInfo.length === 0 && !isLoading)) {
    return (
      <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%', marginBottom: 4 }} justifyContent={'center'}>
        <Grid container spacing={1} sx={{ flex: 1 }}>
          <Grid item xs={12} textAlign={'center'} marginBottom={2}>
            <PremierBulletinBoardHeader />
          </Grid>
        </Grid>

        <Grid container spacing={1} justifyContent={'center'}>
          <Typography variant="h6" color="text.primary">
            No Bulletins found.
          </Typography>
        </Grid>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%', marginBottom: 4 }} justifyContent={'center'}>
      <Grid container spacing={2} sx={{ flex: 1 }}>
        <Grid item xs={12} textAlign={'center'} marginBottom={2}>
          <PremierBulletinBoardHeader />
        </Grid>
      </Grid>

      {showLoading ? (
        <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%', padding: '8px' }}>
          <LinearProgress />
        </Box>
      ) : (
        <>
          <Grid container spacing={1} marginBottom={4}>
            <PremierBulletinActive premierInfos={activePremiers} />
          </Grid>

          <Grid container spacing={1} marginBottom={4}>
            <PremierBulletinUpcoming premierInfos={upcomingPremiers} />
          </Grid>

          <Grid container spacing={1} marginBottom={2}>
            <PremierBulletinComplete premierInfos={completePremiers} />
          </Grid>
        </>
      )}
      <PremierDisclaimer />
    </Box>
  );
};

export default PremierBulletinBoard;
