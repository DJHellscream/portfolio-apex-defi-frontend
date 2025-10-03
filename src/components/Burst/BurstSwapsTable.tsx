import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Card,
  Tooltip,
  IconButton,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { BurstSwapDetails, BurstTokenInfo } from '@/config/types';
import { Address, formatEther } from 'viem';
import { numberToDisplay, toDisplay } from '@/functions/toDisplayValue';
import { truncate } from '@/features/truncateAddress';
import { OpenInBrowserOutlined } from '@mui/icons-material';
import { useExternalNavigation } from '@/hooks/Core/useExternalNavigation';
import useGetTokenNameSymbol from '@/hooks/Core/useGetTokenNameSymbol';
import { getTimeSinceTransaction } from '@/functions/helpers';
import { green, red } from '@mui/material/colors';
import useGetBurstSwapsByToken from '@/hooks/Burst/useGetBurstSwapsByToken';
import TableSkeleton from '../Skeletons/TableSkeleton';

interface BurstSwapsTableProps {
  token: BurstTokenInfo;
}

const BurstSwapsTable: React.FC<BurstSwapsTableProps> = ({ token }) => {
  const tokenAddress = token?.burstTokenAddress as Address;
  const theme = useTheme();
  const isMobile = !useMediaQuery(theme.breakpoints.up(768));

  const openBlockExplorer = useExternalNavigation();
  const [swaps, getBurstSwapsLoading, getBurstSwapsError] = useGetBurstSwapsByToken(tokenAddress, 5000);
  const [nameAndSymbol] = useGetTokenNameSymbol(tokenAddress);

  if (getBurstSwapsLoading || getBurstSwapsError) {
    return <TableSkeleton />;
  }

  if (!swaps || swaps.length === 0 || !nameAndSymbol) {
    return <TableSkeleton />;
  }

  const amountTokenSwapped = (swap: BurstSwapDetails): bigint => {
    const type = swap.type?.toLowerCase();
    return type === 'buy' ? swap.amount0Out : swap.amount0In;
  };

  const amountAvaxSwapped = (swap: BurstSwapDetails): bigint => {
    const type = swap.type?.toLowerCase();
    return type === 'buy' ? swap.amount1In : swap.amount1Out;
  };

  return (
    <Card sx={{ contentVisibility: 'auto', height: '400px', overflow: 'hidden' }}>
      <TableContainer
        component={Paper}
        id="infinite-scroll-table"
        sx={{
          height: '100%',
          overflowY: 'auto',
          scrollbarWidth: 'auto',
          scrollbarColor: `${theme.palette.primary.main} transparent`,
        }}
      >
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: '10%' }}>TIME</TableCell>
              <TableCell sx={{ width: '10%', textAlign: 'center' }}>TYPE</TableCell>
              <TableCell sx={{ width: '15%', textAlign: 'right' }}>AVAX</TableCell>
              <TableCell sx={{ width: '15%', textAlign: 'right' }}>{nameAndSymbol?.symbol}</TableCell>
              <TableCell
                sx={{
                  width: '25%',
                  textAlign: 'center',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                MAKER
              </TableCell>
              <TableCell sx={{ width: '3%' }}>TXN</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {swaps.map((swap, index) => (
              <TableRow
                hover
                key={index}
                sx={{
                  color: swap.type?.toLowerCase() === 'buy' ? green[400] : red[400],
                }}
              >
                <TableCell sx={{ fontSize: '12px', color: 'grey', textAlign: 'left' }}>
                  {getTimeSinceTransaction(swap.timestamp)} ago
                </TableCell>
                <TableCell sx={{ textAlign: 'center', color: 'inherit' }}>{swap.type}</TableCell>
                <TableCell sx={{ textAlign: 'right', color: 'inherit' }}>
                  {toDisplay(amountAvaxSwapped(swap))}
                </TableCell>
                <TableCell sx={{ textAlign: 'right', color: 'inherit' }}>
                  {numberToDisplay(Number(formatEther(amountTokenSwapped(swap))))}
                </TableCell>
                <TableCell sx={{ textAlign: 'center', color: 'inherit' }}>
                  <Tooltip title={swap.sender}>
                    <span>{truncate(swap.sender, { nPrefix: 6, nSuffix: 6 })}</span>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  <Tooltip title="View on snowtrace" placement="top-end" disableInteractive>
                    <IconButton
                      sx={{ height: '24px', width: '24px' }}
                      size="small"
                      onClick={() => openBlockExplorer(swap.transactionHash ?? '', true)}
                    >
                      <OpenInBrowserOutlined fontSize="small" color="primary" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
};

export default BurstSwapsTable;
