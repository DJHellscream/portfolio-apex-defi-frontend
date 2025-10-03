// ErrorBoundary.tsx
import React, { Component, ReactNode } from 'react';
import { Box, Button, Typography } from '@mui/material';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    if (error.message.includes('Failed to fetch dynamically imported module')) {
      console.error('Module loading failed. Forcing a refresh...');
      window.location.reload(); // Reload the page to fix the issue
    } else {
      console.error('Error caught by ErrorBoundary:', error);
    }
  }

  resetError = () => {
    window.location.reload(); // Refreshes the page, clearing any cache issues
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
          height="100vh"
          sx={{
            backgroundImage: 'linear-gradient(rgb(17, 24, 39), rgb(10, 10, 10))',
            color: 'text.primary',
          }}
        >
          <img
            src={'/images/APEX_LOGO_CROPPED_TRANSPARENT.PNG'}
            alt="token logo"
            style={{
              height: '150px',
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
              height: '150px',
              margin: '5px auto',
              borderRadius: '12px',
              transition: 'transform 0.3s ease',
            }}
            onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
            onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          />
          <Typography color="error" sx={{ mb: 2 }}>
            Something went wrong. Please refresh the page or try again later.
          </Typography>
          <Button variant="contained" onClick={this.resetError} sx={{ mt: 2 }}>
            Try Again
          </Button>
        </Box>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
