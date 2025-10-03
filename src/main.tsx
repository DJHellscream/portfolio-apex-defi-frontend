import './polyfills';
import './main.css';

import { AppThemeProvider } from './themes/AppThemeProvider';
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { wagmiConfig } from './client';
import store from './app/store';
import React from 'react';
import App from './App';
import { ThirdwebProvider } from 'thirdweb/react';
import { ActiveWalletProvider } from './providers/ActiveWalletProvider';
import ErrorBoundary from './routes/ErrorBoundary';
import { TokenListProvider } from './providers/TokenListProvider';
import { SupabaseProvider } from './providers/SupabaseProvider';

const queryClient = new QueryClient();

// Global error handler for uncaught errors
window.onerror = (message, source, lineno, colno, error) => {
  console.error('Global error caught:', { message, source, lineno, colno, error });
};

// Global error handler for unhandled promise rejections
window.onunhandledrejection = (event) => {
  console.error('Unhandled promise rejection:', event.reason);
};

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <Provider store={store}>
      <AppThemeProvider>
        <ThirdwebProvider>
          <WagmiProvider config={wagmiConfig}>
            <QueryClientProvider client={queryClient}>
              <ActiveWalletProvider>
                <ErrorBoundary>
                  <TokenListProvider>
                    <SupabaseProvider>
                      <App />
                    </SupabaseProvider>
                  </TokenListProvider>
                </ErrorBoundary>
              </ActiveWalletProvider>
            </QueryClientProvider>
          </WagmiProvider>
        </ThirdwebProvider>
      </AppThemeProvider>
    </Provider>
  </React.StrictMode>,
);
