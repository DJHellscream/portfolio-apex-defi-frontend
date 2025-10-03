import React, { useEffect, useState } from 'react';
import { Address } from 'viem';
import Liquidity from '@/components/Trade/Liquidity';
import TokenInfo from '@/components/Trade/TokenInfo';
import { Card, CardContent, Grid, Box, useMediaQuery, useTheme } from '@mui/material';
import CandlestickChartRealm from '@/components/Trade/CandlestickChartRealm';
import { ChainId } from '@/config/chains';
import Transactions from '@/components/Trade/Transactions';
import { getSelectedTokenData, setSelectedTokenData } from '@/functions/helpers';
import { TokenBalanceProvider } from '@/providers/TokenBalanceProvider';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import SwapV2 from '@/components/TradeV2/SwapV2';
import ADDRESSES from '@/config/constants/contracts';
import { useParams } from 'react-router-dom';
import { getAddress } from 'thirdweb';

const Trade = () => {
  const kimbonetChainId = ChainId.KIMBONET_TEST as ChainId;
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const theme = useTheme();
  const isMobile = !useMediaQuery(theme.breakpoints.up(1024));
  const [selectedToken, setSelectedToken] = useState<Address | undefined>(undefined);

  const { tokenAddress } = useParams<{ tokenAddress: Address }>();
  const initialToken = tokenAddress
    ? getAddress(tokenAddress)
    : (getSelectedTokenData(activeChainId) as Address | undefined);

  // ✅ Set initial token
  useEffect(() => {
    if (initialToken && !selectedToken) {
      setSelectedToken(initialToken);
    }
  }, [initialToken, selectedToken]);

  useEffect(() => {
    if (!account.isConnected) {
      setSelectedToken(undefined);
    }
  }, [account.isConnected]);

  const handleTokenChange = (address: Address) => {
    console.log(`🔄 Token changed in Trade.tsx: ${address}`);
    setSelectedToken(address);
    window.history.replaceState(null, '', `/trade/${address}`);
    setSelectedTokenData(activeChainId, address);
  };

  // Define all components - each loads its own data
  const swapComponent = (
    <SwapV2
      hideSwapButton={true}
      initialTokenAddress={initialToken || ADDRESSES.APEX_ADDRESS[activeChainId]}
      lockedTokenAddress={ADDRESSES.WNATIVE_ADDRESS[activeChainId]}
      onTokenChange={handleTokenChange}
    />
  );

  const chartComponent = activeChainId !== kimbonetChainId && <CandlestickChartRealm tokenAddress={selectedToken} />;

  const transactionsComponent = activeChainId !== kimbonetChainId && <Transactions tokenAddress={selectedToken} />;

  const detailsComponent = (
    <Card sx={{ margin: 'auto' }}>
      <CardContent sx={{ paddingBottom: '10px !important', paddingTop: '5px !important' }}>
        <TokenInfo tokenAddress={selectedToken} />
      </CardContent>
    </Card>
  );

  const liquidityComponent = (
    <TokenBalanceProvider tokenAddress={selectedToken}>
      {account.isConnected && selectedToken && <Liquidity tokenAddress={selectedToken} />}
    </TokenBalanceProvider>
  );

  return (
    <Box
      sx={{
        maxWidth: '100%',
        mx: 'auto',
        width: '100%',
        mb: 2,
      }}
      justifyContent={'center'}
    >
      <Grid container spacing={1} justifyContent="center">
        {isMobile ? (
          // Mobile layout
          <>
            <Grid item xs={12} sx={{ order: 1 }}>
              {swapComponent}
            </Grid>
            <Grid item xs={12} sx={{ order: 2 }}>
              {chartComponent}
            </Grid>
            <Grid item xs={12} sx={{ order: 3 }}>
              {transactionsComponent}
            </Grid>
            <Grid item xs={12} sx={{ order: 4 }}>
              {detailsComponent}
            </Grid>
            <Grid item xs={12} sx={{ order: 5 }}>
              {liquidityComponent}
            </Grid>
          </>
        ) : (
          // Desktop layout
          <>
            <Grid item md={2} lg={3}>
              {detailsComponent}
            </Grid>
            <Grid item md={6} lg={6}>
              <Grid container spacing={1} direction="column">
                <Grid item>{chartComponent}</Grid>
                <Grid item>{transactionsComponent}</Grid>
              </Grid>
            </Grid>
            <Grid item md={4} lg={3}>
              <Grid container spacing={1} direction="column">
                <Grid item>{swapComponent}</Grid>
                <Grid item>{liquidityComponent}</Grid>
              </Grid>
            </Grid>
          </>
        )}
      </Grid>
    </Box>
  );
};

export default Trade;
