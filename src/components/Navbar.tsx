import { useMediaQuery, useTheme } from '@mui/material';
import NavbarMobile from './NavbarMobile';
import NavbarDesktop from './NavbarDesktop';

const Navbar = () => {
  const theme = useTheme();
  const isMobile = !useMediaQuery(theme.breakpoints.up(1024));

  return isMobile ? <NavbarMobile /> : <NavbarDesktop />;
};

export default Navbar;
