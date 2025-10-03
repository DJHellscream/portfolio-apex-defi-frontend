import { Typography } from '@mui/material';

import { Box } from '@mui/material';

const PremierDisclaimer = () => {
  return (
    <Box sx={{ maxWidth: '50%', mx: 'auto' }}>
      <Typography
        variant="subtitle1"
        fontStyle="italic"
        fontSize="12px"
        color="text.secondary"
        textAlign={'center'}
        marginTop={4}
      >
        Disclaimer: While we strive to verify the legitimacy of projects launched on Apex Premier, we cannot guarantee
        their success, security, or authenticity. Participation is at your own risk.
      </Typography>
    </Box>
  );
};

export default PremierDisclaimer;
