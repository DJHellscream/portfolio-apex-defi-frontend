import { Box } from '@mui/material';
import { green } from '@mui/material/colors';
import { useActiveWalletConnectionStatus } from 'thirdweb/react';

const CustomMobileConnectButton = () => {
  const status = useActiveWalletConnectionStatus();

  const isConnected = status === 'connected';

  return (
    <Box
      // onClick={handleClick} // Trigger appropriate modal based on connection status
      sx={{
        position: 'relative',
        display: 'inline-flex',
      }}
    >
      <Box
        sx={{
          backgroundColor: 'transparent',
          backgroundImage: 'url(/images/wallet2.svg)',
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          width: '24px !important',
          height: '24px !important',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '14px',
          fontSize: '16px',
          fontStyle: 'Arial',
        }}
      />
      <Box
        component="span"
        sx={{
          position: 'absolute',
          top: -1,
          right: -8,
          width: 10,
          height: 10,
          borderRadius: '50%',
          backgroundColor: isConnected ? green['A700'] : 'red',
        }}
      />
    </Box>
  );
};

export default CustomMobileConnectButton;
