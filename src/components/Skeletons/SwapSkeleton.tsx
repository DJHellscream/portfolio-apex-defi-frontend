import React from 'react';
import { Skeleton, Card, CardContent, CardHeader, Box, Stack, Typography } from '@mui/material';

const SwapSkeleton: React.FC = () => {
  return (
    <Card sx={{ margin: 'auto' }}>
      <CardHeader
        title={
          <Stack spacing={0} direction="column" justifyContent="space-between">
            <Stack spacing={1} direction="row" justifyContent="space-between">
              <Typography variant="h5">
                <Skeleton width={100} />
              </Typography>
              <Skeleton variant="circular" width={24} height={24} />
            </Stack>
            <Skeleton width={150} height={24} />
          </Stack>
        }
        sx={{ paddingBottom: 0 }}
      />
      <CardContent sx={{ paddingTop: '5px !important' }}>
        <Stack spacing={2}>
          {/* Swap Input Token From */}
          <Box>
            <Skeleton variant="rectangular" width="100%" height={40} />
          </Box>

          {/* Flip Button */}
          <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%', paddingBottom: 1 }}>
            <Skeleton variant="circular" width={32} height={32} />
          </Box>

          {/* Swap Input Token To */}
          <Box>
            <Skeleton variant="rectangular" width="100%" height={40} />
          </Box>

          {/* Price Impact */}
          <Stack direction="row" alignItems="center" spacing={1}>
            <Skeleton variant="circular" width={24} height={24} />
            <Skeleton width="60%" />
          </Stack>

          {/* Slippage Slider */}
          <Stack flexDirection="row" justifyContent="space-between" alignItems="center">
            <Skeleton width={80} />
            <Skeleton width={50} />
          </Stack>
          <Skeleton variant="rectangular" width="100%" height={10} />

          {/* Swap Button */}
          <Skeleton sx={{ borderRadius: '33px' }} variant="rectangular" width="100%" height={40} />
        </Stack>
      </CardContent>
    </Card>
  );
};

export default SwapSkeleton;
