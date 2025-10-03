import { Box, Button, Divider, IconButton, Menu, MenuItem, styled, useTheme } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import CustomConnectButton from './Custom/CustomConnectButton';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LockIcon from '@mui/icons-material/Lock';
import TwitterIcon from '@mui/icons-material/Twitter';
import TelegramIcon from '@mui/icons-material/Telegram';
import { allowedWallets, discordUrl, gitBookUrl, telegramUrl, twitterUrl } from '@/config/constants/constants';
import { DiscordIcon, GitBookIcon } from '@/config/svgIcons';
import { useState } from 'react';
import { ChairAltOutlined, Factory } from '@mui/icons-material';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const NavButton = styled(Button)(({ theme }) => ({
  backgroundColor: 'transparent',
  backdropFilter: 'none',
  '&:hover': {
    backgroundColor: '#2D3748',
  },
  boxShadow: 'none',
}));

const MenuItemStyled = styled(MenuItem)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '8px 16px',
  '&:hover': {
    backgroundColor: '#2D3748',
  },
});

const NavbarDesktop = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const pathName = useLocation().pathname;
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const account = useActiveWalletContext();
  const canViewManagement = allowedWallets.includes(account.address ?? '');

  const handleNavigation = (path: string) => {
    navigate('/' + path);
    handleClose();
  };

  const handleExternalLink = (url: string) => {
    window.open(url, '_blank');
    handleClose();
  };

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const pathNameMatch = (path: string) => {
    return path === '' ? pathName === '/' : pathName.startsWith('/' + path);
  };

  return (
    <Box display={'flex'} flexDirection={'row'} alignItems={'center'} justifyContent={'space-between'} margin={'10px'}>
      <Box display={'flex'} flexDirection={'row'} alignItems={'center'} gap={0}>
        <img
          onClick={() => handleNavigation('')}
          src={'/images/APEX_LOGO_CROPPED_TRANSPARENT.PNG'}
          alt="token logo"
          style={{
            height: '80px',
            borderRadius: '12px',
            transition: 'transform 0.3s ease',
            cursor: 'pointer',
            marginLeft: '10px',
            marginRight: '10px',
          }}
          onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
          onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        />
        {/* <img
          src={'/images/APEX_FANCY_FONT_NO_DEFI_NO_BG.png'}
          alt="token logo"
          style={{
            height: '60px',
            margin: '5px auto',
            borderRadius: '12px',
            transition: 'transform 0.3s ease',
          }}
          onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
          onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        /> */}
        {/* <NavButton
          variant="contained"
          sx={{ color: pathNameMatch('') ? 'secondary.main' : '#fff' }}
          onClick={() => handleNavigation('')}
        >
          Home
        </NavButton> */}
        <NavButton
          variant="contained"
          sx={{ color: pathNameMatch('swap') ? 'secondary.main' : '#fff' }}
          onClick={() => handleNavigation('swap')}
        >
          Swap
        </NavButton>
        <NavButton
          variant="contained"
          sx={{ color: pathNameMatch('trade') ? 'secondary.main' : '#fff' }}
          onClick={() => handleNavigation('trade')}
        >
          Trade
        </NavButton>
        <NavButton
          variant="contained"
          sx={{ color: pathNameMatch('premier') ? 'secondary.main' : '#fff' }}
          onClick={() => handleNavigation('premier')}
        >
          Premier
        </NavButton>
        <NavButton
          variant="contained"
          sx={{ color: pathNameMatch('burst') ? 'secondary.main' : '#fff' }}
          onClick={() => handleNavigation('burst')}
        >
          Burst
        </NavButton>
        <NavButton
          variant="contained"
          sx={{ color: pathNameMatch('earn') ? 'secondary.main' : '#fff' }}
          onClick={() => handleNavigation('earn')}
        >
          Earn
        </NavButton>
        <IconButton
          onClick={handleMenu}
          sx={{
            color: 'white',
            '&:hover': {
              backgroundColor: '#2D3748',
            },
          }}
        >
          <MenuIcon />
        </IconButton>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'center',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          slotProps={{
            paper: {
              sx: {
                background: 'rgba(31, 41, 55, 0.2)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 2px 8px black',
                borderRadius: '12px',
                color: '#FFF',
                mt: 1,
                minWidth: 200,
                '& .MuiList-root': {
                  padding: 1,
                },
                '&:hover': {
                  boxShadow: `0 0 10px ${theme.palette.primary.main}`,
                },
              },
            },
          }}
        >
          <MenuItemStyled onClick={() => handleNavigation('factory')}>
            <Factory /> Create
          </MenuItemStyled>
          <MenuItemStyled onClick={() => handleNavigation('dashboard')}>
            <DashboardIcon /> Manage
          </MenuItemStyled>
          <MenuItemStyled onClick={() => handleNavigation('locker')}>
            <LockIcon /> Secure
          </MenuItemStyled>
          {canViewManagement && (
            <MenuItemStyled onClick={() => handleNavigation('throne')}>
              <ChairAltOutlined /> Throne
            </MenuItemStyled>
          )}
          <Divider />
          <MenuItemStyled onClick={() => handleExternalLink(twitterUrl)}>
            <TwitterIcon /> Twitter
          </MenuItemStyled>
          <MenuItemStyled onClick={() => handleExternalLink(telegramUrl)}>
            <TelegramIcon /> Telegram
          </MenuItemStyled>
          <MenuItemStyled onClick={() => handleExternalLink(discordUrl)}>
            <DiscordIcon /> Discord
          </MenuItemStyled>
          <MenuItemStyled onClick={() => handleExternalLink(gitBookUrl)}>
            <GitBookIcon /> Gitbook
          </MenuItemStyled>
        </Menu>
      </Box>
      <Box display={'flex'} alignItems={'center'} gap={1}>
        <CustomConnectButton isMobile={false} />
      </Box>
    </Box>
  );
};

export default NavbarDesktop;
