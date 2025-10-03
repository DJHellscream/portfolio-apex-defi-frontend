import React from 'react';
import { Card, CardContent, CardHeader, Skeleton, Stack, CardMedia, Box, SxProps, Theme } from '@mui/material';

interface BurstTokenCardSkeletonProps {
  isCompactView?: boolean;
  sx?: SxProps<Theme>;
}

const BurstTokenCardSkeleton: React.FC<BurstTokenCardSkeletonProps> = ({ isCompactView = false, sx }) => {
  return (
    <Card
      sx={{
        ...sx,
        display: 'flex',
        flexDirection: isCompactView ? 'row' : 'column',
        minWidth: '299px',
        flex: '0 0 auto',
      }}
    >
      <CardHeader
        avatar={<Skeleton variant="circular" width={56} height={56} />}
        title={
          <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
            <Skeleton variant="text" width={100} height={30} />
            {!isCompactView && <Skeleton variant="rectangular" width={32} height={32} />}
          </Stack>
        }
        subheader={<Skeleton variant="text" width={150} />}
      />

      {!isCompactView && (
        <CardMedia
          component="div"
          sx={{
            width: '100%',
            height: 107,
            backgroundColor: 'grey.300',
            borderRadius: 1,
          }}
        />
      )}

      <CardContent sx={{ flex: 1 }}>
        <Stack direction="column" spacing={2} justifyContent="center">
          <Stack direction="row" justifyContent="center" spacing={1}>
            <Box>
              <Skeleton variant="text" width={120} height={30} />
              <Skeleton variant="text" width="100%" height={20} />
            </Box>
          </Stack>

          <Stack direction="row" justifyContent="space-evenly" spacing={1}>
            <Box>
              <Skeleton variant="text" width={80} height={20} />
              <Skeleton variant="text" width={80} height={25} />
            </Box>
            {isCompactView && <Skeleton variant="rectangular" width={24} height={24} />}

            <Skeleton variant="rectangular" width="100%" height={24} sx={{ borderRadius: 12 }} />
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default BurstTokenCardSkeleton;
