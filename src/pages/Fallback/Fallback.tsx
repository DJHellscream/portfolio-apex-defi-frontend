import React from 'react';
import { Box, LinearProgress, useMediaQuery } from '@mui/material';

const Fallback: React.FC = () => {
  const isMobile = useMediaQuery('(max-width: 425px)');
  return (
    <Box display="flex" flexDirection="column" alignItems="center" height="100vh" sx={{ color: 'text.primary' }}>
      <img
        src={'/images/APEX_LOGO_CROPPED_TRANSPARENT.PNG'}
        alt="token logo"
        style={{
          height: isMobile ? '75px' : '150px',
          borderRadius: '12px',
          transition: 'transform 0.3s ease',
        }}
        onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
        onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      />
      <img
        src={'/images/APEX_FANCY_FONT_NO_DEFI_NO_BG.png'}
        alt="token logo"
        style={{
          height: isMobile ? '75px' : '150px',
          margin: '5px auto',
          borderRadius: '12px',
          transition: 'transform 0.3s ease',
        }}
        onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
        onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      />
      <LinearProgress
        sx={{ width: '50%', borderRadius: '12px', mt: '20px' }}
        color="secondary"
        variant="indeterminate"
      />
    </Box>
  );
};

export default Fallback;
