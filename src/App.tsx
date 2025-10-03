import { BrowserRouter } from 'react-router-dom';
import { Box, Container, CssBaseline, useMediaQuery, useTheme } from '@mui/material';
import Routing from './routes/Routing';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './customtoastify.css';

const App = () => {
  const theme = useTheme();
  const isMobile = !useMediaQuery(theme.breakpoints.up(1024));

  return (
    <BrowserRouter>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh', // Full viewport height
        }}
      >
        <CssBaseline />
        <Navbar />
        <Container maxWidth="xl" sx={{ flex: 1, padding: 1, pt: isMobile ? 8 : 'inherit' }}>
          <Routing />
        </Container>
        <Footer padding={75} />
        <ToastContainer
          position="bottom-left"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss={false}
          draggable
          pauseOnHover
          stacked={true}
        />
      </Box>
    </BrowserRouter>
  );
};

export default App;
