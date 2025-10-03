import React from 'react';
import { BarChart, Bar, ResponsiveContainer, Tooltip } from 'recharts';
import { formatEther } from 'viem';
import { Stack, Tooltip as MuiTooltip, Typography, IconButton, useTheme } from '@mui/material';
import { numberToDisplay } from '@/functions/toDisplayValue';
import { ChainId } from '@/config/chains';
import { useChainId } from 'wagmi';
import { telegramUrl } from '@/config/constants/constants';
import { Telegram } from '@mui/icons-material';
import { blue, orange } from '@mui/material/colors';

interface CurveChartProps {
  tokenSymbol: string; // Token symbol to display on the tooltip
  tokens: bigint[]; // Array of token values for each bin
  avax: bigint[]; // Array of avax values for each bin
  tokensPerAvax: bigint[]; // Array of tokens per AVAX for each bin
  width?: string | number; // Width of the chart container
  height?: string | number; // Height of the chart container
  fillColor?: string; // Fill color for the token bars
  secondaryColor?: string; // Fill color for the AVAX bars
  barRadius?: [number, number, number, number]; // Radius for rounding bar edges
}

interface CustomToolTipProps {
  tokenSymbol?: string;
  active?: boolean;
  payload?: {
    payload: any;
    value: number;
  }[];
  label?: string;
}

const CustomToolTip: React.FC<CustomToolTipProps> = ({ tokenSymbol, active, payload, label }) => {
  const activeChainId: ChainId = useChainId();
  const gasToken = activeChainId === ChainId.AVALANCHE ? 'AVAX' : 'ETH';
  if (active && payload && payload.length) {
    return (
      <Stack
        spacing={1}
        direction={'column'}
        sx={{
          fontSize: '12px',
          backgroundColor: '#2e2e33',
          border: '1px solid #fff',
          boxShadow: '0 0 10px rgba(0, 0, 0, 0.3)',
          borderRadius: '5px',
          padding: '8px',
        }}
      >
        <Stack spacing={1} direction={'row'}>
          <Typography variant="body1" color="primary.main">
            {gasToken}:
          </Typography>
          <Typography variant="body1">{numberToDisplay(payload[0].payload.avax, 4)}</Typography>
        </Stack>
        <Stack spacing={1} direction={'row'}>
          <Typography variant="body1" color="primary.main">
            {tokenSymbol ?? 'TOKEN'}:
          </Typography>
          <Typography variant="body1">{numberToDisplay(payload[0].payload.tokens)}</Typography>
        </Stack>
      </Stack>
    );
  }

  return null;
};

const createChartData = (tokens: bigint[], avax: bigint[], tokensPerAvax: bigint[]) => {
  return tokens.map((tokenValue, index) => {
    const tokenValueNumber = parseFloat(formatEther(tokenValue)) || 0;
    const avaxValueNumber = parseFloat(formatEther(avax[index])) || 0;
    const tokensPerAvaxNumber = parseFloat(formatEther(tokensPerAvax[index])) || 0;

    return {
      bin: `Bin ${index + 1}`,
      tokens: tokenValueNumber,
      avax: avaxValueNumber,
      tokenEquivalentToAvax: avaxValueNumber * tokensPerAvaxNumber || 0,
    };
  });
};

const tokenBarRadius = (data: any[]): [number, number, number, number] =>
  data.some((d) => d.avax === 0)
    ? [0, 0, 0, 0] // Flat top if tokens are 0
    : [10, 10, 0, 0]; // Rounded top otherwise

const avaxBarRadius = (data: any[]): [number, number, number, number] =>
  data.some((d) => d.avax === 0)
    ? [10, 10, 0, 0] // Rounded top if AVAX is only present
    : [10, 10, 0, 0]; // Flat top if tokens are present

const CurveChartResponsive: React.FC<CurveChartProps> = ({
  tokenSymbol,
  tokens,
  avax,
  tokensPerAvax,
  width = 500,
  height = 300,
  fillColor = blue[800],
  secondaryColor = orange[500], // Color for AVAX bars
}) => {
  if (!tokens || !avax || !tokensPerAvax)
    return (
      <Stack direction={'row'} alignItems={'center'} justifyContent={'center'}>
        <Typography variant="body1" color="error">
          Insufficient data to render the chart. Please notify the developer.
        </Typography>
        <IconButton component="a" href={telegramUrl} target="_blank" rel="noopener noreferrer">
          <Telegram sx={{ '&:hover': { color: 'secondary.main' }, color: 'white' }} />
        </IconButton>
      </Stack>
    );

  const data = createChartData(tokens, avax, tokensPerAvax);
  const theme = useTheme();
  fillColor = theme.palette.primary.main;
  secondaryColor = theme.palette.secondary.main;

  return (
    <ResponsiveContainer width={width} height={height}>
      <BarChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
        <Tooltip
          contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
          cursor={{ fill: 'rgba(0, 0, 0, 0.1)' }}
          content={<CustomToolTip tokenSymbol={tokenSymbol} />}
        />

        {/* Tokens Bar */}
        <Bar
          dataKey="tokens"
          fill={fillColor}
          stackId="a" // Ensures this bar is stacked with the AVAX bar
          radius={tokenBarRadius(data)}
        />

        {/* AVAX Bar */}
        <Bar
          dataKey="tokenEquivalentToAvax"
          fill={secondaryColor}
          stackId="a" // Stacks this bar on top of the tokens bar
          radius={avaxBarRadius(data)}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default CurveChartResponsive;
