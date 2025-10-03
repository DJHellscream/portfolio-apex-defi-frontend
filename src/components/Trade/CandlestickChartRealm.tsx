import React, { SetStateAction, useEffect, useMemo, useRef, useState } from 'react';
import {
  ColorType,
  createChart,
  CrosshairMode,
  IChartApi,
  ISeriesApi,
  PriceScaleMode,
  UTCTimestamp,
} from 'lightweight-charts';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  ToggleButton,
  ToggleButtonGroup,
  useMediaQuery,
  useTheme,
  CircularProgress,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { Address } from 'viem';
import { useCandleData } from '@/hooks/Supabase/useCandleData';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

interface ChartProps {
  tokenAddress?: Address;
}

const CandlestickChart: React.FC<ChartProps> = ({ tokenAddress }) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<IChartApi | null>(null);
  const series = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const [period, setPeriod] = useState<number>(900);
  const [priceType, setPriceType] = useState<'avax' | 'usd'>('usd');
  const theme = useTheme();
  const isMobile = !useMediaQuery(theme.breakpoints.up(375));

  const account = useActiveWalletContext();
  const { candles, isLoading, error } = useCandleData(tokenAddress, account.chainId, period);

  // ✅ Period name mapping
  const getPeriodName = (period: number): string => {
    const periodMap: { [key: number]: string } = {
      60: '1 minute',
      300: '5 minute',
      900: '15 minute',
      3600: '1 hour',
      14400: '4 hour',
      86400: 'daily',
      604800: 'weekly',
      2628000: 'monthly',
    };
    return periodMap[period] || `${period}s`;
  };

  useEffect(() => {
    if (series.current) {
      series.current.setData([]);
    }
  }, [tokenAddress, period]);

  const transformedCandles = useMemo(() => {
    if (!candles || candles.length === 0) return [];

    return candles.map((candle) => {
      if (priceType === 'usd') {
        return {
          ...candle,
          open: candle.openUSD || candle.open,
          close: candle.closeUSD || candle.close,
          high: candle.highUSD || candle.high,
          low: candle.lowUSD || candle.low,
        };
      }
      return candle;
    });
  }, [candles, priceType]);

  useEffect(() => {
    if (!chartContainerRef.current || !tokenAddress || isLoading) return;

    if (!transformedCandles || transformedCandles.length === 0) {
      return;
    }

    if (!chartInstance.current) {
      const chart = createChart(chartContainerRef.current, {
        layout: {
          background: { type: ColorType.Solid, color: theme.palette.background.paper },
          textColor: '#ffffff',
        },
        grid: {
          vertLines: { color: 'grey', style: 1, visible: true },
          horzLines: { color: 'grey', style: 1, visible: true },
        },
      });

      chart.applyOptions({
        rightPriceScale: {
          mode: PriceScaleMode.Normal,
          autoScale: true,
          borderVisible: true,
          borderColor: 'grey',
        },
        timeScale: {
          minBarSpacing: 0,
          timeVisible: true,
          secondsVisible: true,
          borderVisible: true,
          borderColor: 'grey',
        },
        crosshair: { mode: CrosshairMode.Normal },
      });

      series.current = chart.addCandlestickSeries({
        priceFormat: { type: 'price', precision: 10, minMove: 1 / 10 ** 10 },
        borderVisible: false,
      });

      chartInstance.current = chart;
    }

    const sortedData = [...transformedCandles].sort((a, b) => a.time - b.time);
    const formattedData = sortedData.map((candle) => ({
      time: candle.time as UTCTimestamp,
      open: parseFloat(candle.open.toString()),
      close: parseFloat(candle.close.toString()),
      high: parseFloat(candle.high.toString()),
      low: parseFloat(candle.low.toString()),
    }));

    if (series.current) {
      try {
        series.current.setData(formattedData);
        if (chartInstance.current) {
          chartInstance.current.timeScale().fitContent();
        }
      } catch (e) {
        console.error('Error updating candlestick chart:', e);
      }
    }
  }, [transformedCandles, tokenAddress, theme, isLoading, period]);

  useEffect(() => {
    return () => {
      if (series.current) series.current.setData([]);
      if (chartInstance.current) {
        chartInstance.current.remove();
        chartInstance.current = null;
      }
    };
  }, []);

  const handlePeriodChange = (_: React.MouseEvent<HTMLElement>, newMode: SetStateAction<number> | null) => {
    if (newMode !== null) {
      setPeriod(newMode);
    }
  };

  const handlePriceTypeChange = (_: React.MouseEvent<HTMLElement>, newType: 'avax' | 'usd' | null) => {
    if (newType !== null) {
      setPriceType(newType);
    }
  };

  if (error) {
    console.error('Error with candle data:', error);
  }

  const showLoading = isLoading || !tokenAddress || !candles || candles.length === 0;

  return (
    <Card sx={{ margin: 'auto', padding: 0 }}>
      <CardHeader
        sx={{ padding: '15px 15px 0px 15px' }}
        title={
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <Box sx={{ width: isMobile ? '60%' : '65%' }}>
              <ToggleButtonGroup color="primary" value={period} exclusive onChange={handlePeriodChange} fullWidth>
                <ToggleButton sx={{ border: 'none' }} value={60}>
                  1m
                </ToggleButton>
                <ToggleButton sx={{ border: 'none' }} value={300}>
                  5m
                </ToggleButton>
                {!isMobile && (
                  <ToggleButton sx={{ border: 'none' }} value={900}>
                    15m
                  </ToggleButton>
                )}
                <ToggleButton sx={{ border: 'none' }} value={3600}>
                  1h
                </ToggleButton>
                <ToggleButton sx={{ border: 'none' }} value={14400}>
                  4h
                </ToggleButton>
                <ToggleButton sx={{ border: 'none' }} value={86400}>
                  D
                </ToggleButton>
                {!isMobile && (
                  <ToggleButton sx={{ border: 'none' }} value={604800}>
                    W
                  </ToggleButton>
                )}
                {!isMobile && (
                  <ToggleButton sx={{ border: 'none' }} value={2628000}>
                    M
                  </ToggleButton>
                )}
              </ToggleButtonGroup>
            </Box>

            <Box sx={{ width: isMobile ? '35%' : '25%' }}>
              <ToggleButtonGroup
                color="primary"
                value={priceType}
                exclusive
                onChange={handlePriceTypeChange}
                fullWidth
                size="small"
              >
                <ToggleButton sx={{ border: 'none' }} value="usd">
                  USD
                </ToggleButton>
                <ToggleButton sx={{ border: 'none' }} value="avax">
                  AVAX
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
          </Box>
        }
      />
      <CardContent sx={{ padding: '0px 0px 0px 0px !important', position: 'relative' }}>
        <div ref={chartContainerRef} style={{ height: '307px' }} />

        {showLoading && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.palette.background.paper,
              zIndex: 10,
            }}
          >
            <Stack spacing={2} alignItems="center">
              <CircularProgress size={40} thickness={4} />
              <Typography variant="body2" color="text.secondary">
                {!tokenAddress ? 'Select a token...' : `Loading ${getPeriodName(period)} chart...`}
              </Typography>
              <Stack direction="row" spacing={1} alignItems="end" sx={{ mt: 2 }}>
                {[...Array(8)].map((_, i) => (
                  <Skeleton
                    key={i}
                    variant="rectangular"
                    width={12}
                    height={Math.random() * 40 + 20}
                    animation="wave"
                    sx={{ backgroundColor: theme.palette.action.hover, borderRadius: 1 }}
                  />
                ))}
              </Stack>
            </Stack>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default CandlestickChart;
