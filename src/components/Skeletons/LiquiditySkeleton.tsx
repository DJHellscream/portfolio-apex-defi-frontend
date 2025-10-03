import React from 'react';
import { Skeleton, Card, CardContent, CardHeader, Stack, Box, Typography } from '@mui/material';

const LiquiditySkeleton: React.FC = () => {
  return (
    <Card sx={{ margin: 'auto', mb: 2 }}>
      {/* Card Header */}
      <CardHeader
        sx={{ paddingBottom: 0 }}
        title={
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="h5">
              <Skeleton width="60%" />
            </Typography>
            <Skeleton variant="rectangular" width="100%" height={36} />
          </Box>
        }
      />
      <CardContent>
        <Stack gap={1}>
          {/* Add Liquidity Section */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box title="add-liquidity" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Skeleton variant="rectangular" width="100%" height={56} />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                <Skeleton variant="circular" width={24} height={24} />
                <Skeleton width="50px" height={20} sx={{ ml: 1 }} />
              </Box>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Skeleton variant="rectangular" width="100%" height={56} />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                <Skeleton variant="circular" width={24} height={24} />
                <Skeleton width="50px" height={20} sx={{ ml: 1 }} />
              </Box>
            </Box>
            <Skeleton variant="rectangular" width="100%" sx={{ borderRadius: '33px' }} height={40} />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default LiquiditySkeleton;
