import React from 'react';
import { Card, CardContent, Skeleton, Stack, CardHeader, Box } from '@mui/material';

const CardSkeletonMarquee: React.FC = () => {
  return (
    <Card
      sx={{
        height: '102px',
        display: 'flex',
        flexDirection: 'row',
        cursor: 'pointer',
        minWidth: '299px',
        marginRight: 1,
        flex: '0 0 auto',
      }}
    >
      {/* Card Header Skeleton */}
      <CardHeader
        avatar={<Skeleton variant="circular" width={56} height={56} />}
        title={<Skeleton variant="text" width="60%" height={30} />}
        subheader={<Skeleton variant="text" width="40%" height={20} />}
      />

      <CardContent sx={{ flex: 1 }}>
        <Stack direction="column" justifyContent="center" spacing={2}>
          {/* Chart and Value Row Skeleton */}
          <Stack direction="row" spacing={1} alignItems="center" justifyContent="right">
            <Skeleton variant="rectangular" width={32} height={32} />
            <Skeleton variant="text" width="20%" height={24} />
            <Skeleton variant="text" width="30%" height={24} />
          </Stack>

          {/* Progress Bar Skeleton */}
          <Box sx={{ position: 'relative', width: '100%', justifyContent: 'right' }}>
            <Skeleton variant="rectangular" width="100%" height={24} sx={{ borderRadius: 12 }} />
            <Skeleton
              variant="text"
              width="20%"
              height={20}
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default CardSkeletonMarquee;
