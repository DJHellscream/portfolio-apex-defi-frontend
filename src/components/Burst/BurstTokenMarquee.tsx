import React, { useEffect, useState } from 'react';
import { Box, Slide, Stack, useTheme } from '@mui/material';
import { BurstSwapDetails } from '@/config/types';
import CardSkeletonMarquee from '../Skeletons/CardSkeletonMarquee';
import useGetBurstSwapsByAmount from '@/hooks/Burst/useGetBurstSwapsByAmount';
import BurstTokenMarqueeCard from './BurstTokenMarqueeCard';
import useBurstFactoryTokens from '@/providers/hooks/useBurstFactoryTokens';

interface BurstTokenMarqueeProps {
  maxVisible?: number;
}

const BurstTokenMarquee: React.FC<BurstTokenMarqueeProps> = ({ maxVisible = 5 }) => {
  const [visibleSwaps, setVisibleSwaps] = useState<BurstSwapDetails[]>([]);
  const [swaps, loading, error] = useGetBurstSwapsByAmount(maxVisible, 3000);
  const theme = useTheme();
  const secondaryColor = theme.palette.secondary.main;

  const { refreshBurstTokenInfo } = useBurstFactoryTokens();

  // Update visible swaps when new data is available
  useEffect(() => {
    if (swaps) {
      setVisibleSwaps(swaps.slice(-maxVisible)); // Show only the latest swaps
    }

    // if a new swap is added, refresh the token info
    if (swaps && swaps.length > 0) {
      refreshBurstTokenInfo();
    }
  }, [swaps, maxVisible]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', overflow: 'hidden', paddingBottom: '15px', paddingTop: '15px' }}>
        <Stack direction="row" spacing={1}>
          {[0, 1, 2, 3, 4].map((index) => (
            <CardSkeletonMarquee key={index} />
          ))}
        </Stack>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', overflow: 'hidden', paddingBottom: '15px', paddingTop: '15px' }}>
        <Stack direction="row" spacing={1}>
          {[0, 1, 2, 3, 4].map((index) => (
            <CardSkeletonMarquee key={index} />
          ))}
        </Stack>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        overflow: 'hidden',
        maxWidth: '100%',
        mx: 'auto',
        width: '100%',
      }}
    >
      {visibleSwaps.map((swap) => (
        <Slide key={swap._id} direction="right" in={true} mountOnEnter unmountOnExit timeout={500}>
          <Box>
            <BurstTokenMarqueeCard burstSwapDetails={swap} />
          </Box>
        </Slide>
      ))}
    </Box>
  );
};

export default BurstTokenMarquee;
