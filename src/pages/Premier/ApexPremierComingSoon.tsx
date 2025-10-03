import { Box, Typography } from '@mui/material';
import { Stack } from '@mui/material';
import { Grid } from '@mui/material';
import PremierIntro from '@/components/Premier/PremierIntro';

const ApexPremierComingSoon = () => {
  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%' }} justifyContent="center">
      <Grid container spacing={1} justifyContent="center" marginBottom={1}>
        <Grid item xs={12}>
          <Stack direction="column" spacing={2} justifyContent="center" alignItems="center">
            <PremierIntro />
            <Typography variant="h6">Coming Soon!</Typography>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ApexPremierComingSoon;
