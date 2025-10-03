import { Box, Button, Paper, Stack, Typography, useTheme, IconButton } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import CustomConnectButton from './Custom/CustomConnectButton';
import { ApexBurstIcon } from '@/config/svgIcons';
import { CandlestickChartOutlined, CurrencyExchange, FlareOutlined } from '@mui/icons-material';
import { useState } from 'react';
import MenuIcon from '@mui/icons-material/Menu';
import TradeIcon from '@mui/icons-material/SwapHoriz';
import Footer from './Footer';
import SwipeableDrawer from '@mui/material/SwipeableDrawer'; // Import SwipeableDrawer instead of regular Drawer

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

const NavItem = ({ icon, label, onClick }: NavItemProps) => {
  const theme = useTheme();

  return (
    <Box
      onClick={onClick}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        width: '100%',
        gap: theme.spacing(0.5),
        padding: theme.spacing(1),
        borderRadius: theme.shape.borderRadius,
        transition: 'color 0.3s ease, background-color 0.3s ease',
        '&:hover': {
          backgroundColor: theme.palette.action.hover,
          color: theme.palette.secondary.main,
        },
      }}
    >
      {icon}
      <Typography
        variant="caption"
        sx={{
          fontSize: '0.75rem',
          textAlign: 'center',
          lineHeight: 1,
          color: 'inherit', // Inherit color from parent Box
          transition: 'inherit', // Sync transition with parent Box
        }}
      >
        {label}
      </Typography>
    </Box>
  );
};

const NavbarMobile = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavigation = (path: string) => {
    navigate('/' + path);
    setMobileOpen(false);
  };

  const iOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);

  const drawerContent = (
    <Box
      onClick={() => setMobileOpen(false)}
      sx={{
        textAlign: 'center',
        width: 'auto',
        padding: '20px',
        display: 'flex',
        height: '90vh',
        flexDirection: 'column',
        alignItems: 'center',
        backgroundColor: theme.palette.background.default,
      }}
    >
      <Stack direction={'row'} alignItems={'center'} justifyContent={'center'} spacing={1}>
        <img
          src={'/images/APEX_LOGO_CROPPED_TRANSPARENT.PNG'}
          alt="token logo"
          style={{
            height: '75px',
            margin: '5px auto',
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
            height: '75px',
            margin: '5px auto',
            borderRadius: '12px',
            transition: 'transform 0.3s ease',
          }}
          onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
          onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        />
      </Stack>
      <Stack
        pt={1}
        width={'100%'}
        direction={'column'}
        display={'flex'}
        flexGrow={3}
        justifyContent="space-between"
        alignItems="center"
        spacing={1}
      >
        <Button variant="contained" color="primary" sx={{ width: '50%' }} onClick={() => handleNavigation('')}>
          Home
        </Button>
        <Button variant="contained" color="primary" sx={{ width: '50%' }} onClick={() => handleNavigation('swap')}>
          Swap
        </Button>
        <Button variant="contained" color="primary" sx={{ width: '50%' }} onClick={() => handleNavigation('trade')}>
          Trade
        </Button>
        <Button variant="contained" color="primary" sx={{ width: '50%' }} onClick={() => handleNavigation('premier')}>
          Premier
        </Button>
        <Button variant="contained" color="primary" sx={{ width: '50%' }} onClick={() => handleNavigation('burst')}>
          Burst
        </Button>
        <Button variant="contained" color="primary" sx={{ width: '50%' }} onClick={() => handleNavigation('earn')}>
          Earn
        </Button>
        <Button variant="contained" color="primary" sx={{ width: '50%' }} onClick={() => handleNavigation('factory')}>
          Create
        </Button>
        <Button variant="contained" color="primary" sx={{ width: '50%' }} onClick={() => handleNavigation('dashboard')}>
          Manage
        </Button>
        <Button variant="contained" color="primary" sx={{ width: '50%' }} onClick={() => handleNavigation('locker')}>
          Secure
        </Button>
        <Footer padding={75} />
      </Stack>
    </Box>
  );

  return (
    <>
      {/* Top-right Menu Button */}
      <Box
        sx={{
          position: 'fixed',
          top: 8,
          right: 8,
          zIndex: 1200,
        }}
      >
        <IconButton
          onClick={() => setMobileOpen(!mobileOpen)}
          sx={{
            backgroundColor: 'transparent',
            border: `1px solid ${theme.palette.primary.main}`,
            boxShadow: 2,
            '&:hover': {
              backgroundColor: theme.palette.secondary.main,
            },
          }}
          size="large"
        >
          <MenuIcon />
        </IconButton>
      </Box>

      {/* Bottom Navigation Bar */}
      <Paper
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1300,
          borderRadius: 0,
          backgroundColor: theme.palette.background.default,
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)', // Changed to 5 columns since we removed Menu button
            py: 0.5,
            px: 0.5,
            justifyItems: 'center',
            alignItems: 'center',
          }}
        >
          <NavItem icon={<TradeIcon />} label="Swap" onClick={() => handleNavigation('swap')} />
          <NavItem icon={<CandlestickChartOutlined />} label="Trade" onClick={() => handleNavigation('trade')} />
          <NavItem icon={<FlareOutlined />} label="Premier" onClick={() => handleNavigation('premier')} />
          <NavItem icon={<ApexBurstIcon />} label="Burst" onClick={() => handleNavigation('burst')} />
          <NavItem icon={<CurrencyExchange />} label="Earn" onClick={() => handleNavigation('earn')} />
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <CustomConnectButton isMobile={true} />
            <Typography
              variant="caption"
              sx={{ marginBottom: '2px', fontSize: '0.75rem', textAlign: 'center', lineHeight: 1 }}
            >
              Wallet
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* Replace standard Drawer with SwipeableDrawer */}
      <SwipeableDrawer
        anchor={'bottom'}
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onOpen={() => setMobileOpen(true)}
        disableBackdropTransition={!iOS}
        disableDiscovery={iOS}
        SwipeAreaProps={{
          sx: {
            // Optional - this creates a larger swipe area at bottom of screen
            height: 20,
            bottom: 0,
            position: 'fixed',
            width: '100%',
          },
        }}
        PaperProps={{
          sx: {
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            // Keep the handle visual element
            '&::before': {
              content: '""',
              display: 'block',
              width: 40,
              height: 4,
              backgroundColor: theme.palette.divider,
              borderRadius: 2,
              margin: '8px auto',
              cursor: 'grab', // Add grab cursor to indicate it's draggable
            },
            // Add active state for the handle
            '&:active::before': {
              cursor: 'grabbing',
            },
          },
        }}
      >
        {/* Add a dedicated drag handle area for better UX */}
        <Box
          sx={{
            height: 20,
            width: '100%',
            position: 'sticky',
            top: 0,
            zIndex: 1,
            cursor: 'grab',
            '&:active': {
              cursor: 'grabbing',
            },
          }}
          onClick={(e) => {
            // Prevent clicks on handle from closing drawer
            e.stopPropagation();
          }}
          onTouchStart={() => {
            // Optional - add custom touch handling if needed
          }}
        />
        {drawerContent}
      </SwipeableDrawer>
    </>
  );
};

export default NavbarMobile;
