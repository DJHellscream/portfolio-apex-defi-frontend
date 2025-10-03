import React from 'react';
import { Card, CardContent, Skeleton, Stack } from '@mui/material';

const CardSkeleton = () => {
  return (
    <Card>
      <CardContent>
        <Stack spacing={1}>
          {/* Skeleton for the card title or header */}
          <Skeleton variant="text" width="40%" height={30} />
          <Skeleton variant="text" width="40%" height={30} />
          <Skeleton variant="text" width="40%" height={30} />

          {/* First Slider Skeleton */}
          <Stack direction="row" alignItems="center" spacing={1}>
            <Skeleton variant="circular" width={20} height={20} />
            <Skeleton variant="rectangular" width="100%" height={8} />
          </Stack>

          {/* Button with text*/}
          <Stack direction="row" alignItems="center" spacing={1}>
            <Skeleton variant="text" width="10%" height={40} />
            <Skeleton variant="rectangular" width="20%" height={40} />
          </Stack>

          {/* Second Slider Skeleton */}
          <Stack direction="row" alignItems="center" spacing={1}>
            <Skeleton variant="circular" width={20} height={20} />
            <Skeleton variant="rectangular" width="100%" height={8} />
          </Stack>

          {/* Button with text*/}
          <Stack direction="row" alignItems="center" spacing={1}>
            <Skeleton variant="text" width="10%" height={40} />
            <Skeleton variant="rectangular" width="20%" height={40} />
          </Stack>

          {/* Skeletons for Buttons */}
          <Stack direction="row" alignItems="center" spacing={1}>
            <Skeleton variant="text" width="10%" height={40} />
            <Skeleton variant="text" width="10%" height={40} />
            <Skeleton variant="rectangular" width="20%" height={40} />
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default CardSkeleton;
