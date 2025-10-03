import { Box, Card, CardContent, Grid, Typography } from '@mui/material';

const BurstNotAvailable = () => {

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%', padding: '8px' }} justifyContent="center">
    <Grid container spacing={1} justifyContent="center" marginBottom={1}>
      <Grid item xs={12}>
        <Card>
          <CardContent >
            <Typography >
              Burst is not available on this network
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  </Box>
  );
};

export default BurstNotAvailable;
