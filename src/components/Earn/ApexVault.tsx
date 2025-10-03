import { Box, Grid, useMediaQuery, useTheme } from '@mui/material';
import ApexVaultStaking from './ApexVaultStaking';
import ApexConverter from './ApexConverter';

const ApexVault: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down(1025));

  return (
    <Box
      sx={{ maxWidth: isMobile ? '100%' : '80%', mx: 'auto', width: '100%', padding: '0px' }}
      justifyContent={'center'}
    >
      <Grid container spacing={1}>
        <Grid item xs={12} md={6}>
          <ApexConverter />
        </Grid>
        <Grid item xs={12} md={6}>
          <ApexVaultStaking />
        </Grid>
      </Grid>
    </Box>
  );
};

export default ApexVault;
