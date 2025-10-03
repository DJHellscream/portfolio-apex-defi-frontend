import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  IconButton,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import useGetTokenNameSymbol from '@/hooks/Core/useGetTokenNameSymbol';
import { NATIVE_TOKENS } from '@/config/constants/constants';
import { useChainId } from 'wagmi';
import { ChainId } from '@/config/chains';
import { bigIntToShortScale, formatNumber, numberToDisplay, numberToShortScale } from '@/functions/toDisplayValue';
import { green, red } from '@mui/material/colors';
import { ArrowUpwardOutlined, ArrowDownwardOutlined, CurrencyExchange, AttachMoney } from '@mui/icons-material';
import { useExternalNavigation } from '@/hooks/Core/useExternalNavigation';
import { Address, formatEther } from 'viem';
import SubscriptNumber from '../Custom/SubscriptNumber';
import { getTimeSinceTransaction } from '@/functions/helpers';
import { useSwapData } from '@/hooks/Supabase/useSwapData';

interface TransactionProps {
  tokenAddress?: Address;
}

const Transactions: React.FC<TransactionProps> = ({ tokenAddress }) => {
  const [priceType, setPriceType] = useState<'price' | 'priceUSD'>('price');
  const activeChainId: ChainId = useChainId();
  const nativeSymbol = NATIVE_TOKENS.SYMBOL[activeChainId];
  const [tokenNameSymbol] = useGetTokenNameSymbol(tokenAddress);
  const openExternalPage = useExternalNavigation();
  const theme = useTheme();
  const isMobile = !useMediaQuery(theme.breakpoints.up(768));

  const { swaps, isLoading, error, hasMore, loadMore } = useSwapData(tokenAddress, activeChainId);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(isMobile ? 5 : 10);

  useEffect(() => {
    setPage(0);
  }, [tokenAddress]);

  const tableContainerRef = useRef<HTMLDivElement>(null);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);

    if (tableContainerRef.current) {
      tableContainerRef.current.scrollTop = 0;
    }

    const totalPages = Math.ceil(swaps.length / rowsPerPage);
    if (newPage >= totalPages - 2 && hasMore && !isLoading) {
      loadMore();
    }
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const togglePriceType = () => {
    setPriceType((prev) => (prev === 'price' ? 'priceUSD' : 'price'));
  };

  if (error) {
    console.error('Error with swap data:', error);
  }

  const sortedSwapData = [...swaps].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <Card
      sx={{
        margin: 'auto',
        height: '425px',
        width: '100%',
        padding: 0,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <CardHeader
        sx={{
          paddingTop: isMobile ? '10px !important' : '0px !important',
          paddingBottom: '0px !important',
          height: '60px',
          flexShrink: 0,
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
        title={
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              height: '100%',
            }}
          >
            <Typography variant="h5">Transactions</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <TablePagination
                rowsPerPageOptions={[5, 10, 25, 50]}
                component="div"
                count={sortedSwapData.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                sx={{
                  '& .MuiTablePagination-toolbar': {
                    minHeight: 'auto',
                    paddingLeft: '8px',
                    paddingRight: '8px',
                  },
                }}
              />
            </Box>
          </Box>
        }
      />
      <CardContent
        sx={{
          overflow: 'auto',
          flex: 1,
          padding: '0px !important',
          scrollbarWidth: 'thin',
          scrollbarColor: `${theme.palette.primary.main} transparent`,
          position: 'relative',
        }}
      >
        {tokenAddress ? (
          <TableContainer ref={tableContainerRef} sx={{ height: '100%' }}>
            <Table stickyHeader sx={{ height: '100%' }}>
              <TableHead>
                <TableRow>
                  {isMobile ? (
                    <>
                      <TableCell sx={{ textAlign: 'center', width: '18%' }}>TXN</TableCell>
                      <TableCell sx={{ textAlign: 'center', width: '18%' }}>USD</TableCell>
                      <TableCell sx={{ textAlign: 'right', width: '18%' }}>{tokenNameSymbol?.symbol}</TableCell>
                      <TableCell sx={{ textAlign: 'right', width: '20%' }}>
                        <Box display="flex" alignItems="center" justifyContent="center">
                          PRICE
                          <Tooltip title={`Switch to ${priceType === 'price' ? 'USD Price' : 'Token Price'}`}>
                            <IconButton onClick={togglePriceType} size="small">
                              {priceType === 'price' ? <CurrencyExchange /> : <AttachMoney />}
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center', width: '20%' }}>MAKER</TableCell>
                    </>
                  ) : (
                    <>
                      <TableCell sx={{ textAlign: 'left', width: '13%' }}>TIME</TableCell>
                      <TableCell sx={{ textAlign: 'center', width: '8%' }}>TYPE</TableCell>
                      <TableCell sx={{ textAlign: 'right', width: '10%' }}>USD</TableCell>
                      <TableCell sx={{ textAlign: 'right', width: '20%' }}>{tokenNameSymbol?.symbol}</TableCell>
                      <TableCell sx={{ textAlign: 'right', width: '17%' }}>{nativeSymbol}</TableCell>
                      <TableCell sx={{ textAlign: 'right', width: '20%' }}>
                        <Box display="flex" alignItems="center" justifyContent="flex-end">
                          PRICE
                          <Tooltip title={`Switch to ${priceType === 'price' ? 'USD Price' : 'Token Price'}`}>
                            <IconButton onClick={togglePriceType} size="small">
                              {priceType === 'price' ? <CurrencyExchange /> : <AttachMoney />}
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ textAlign: 'center', width: '12%' }}>MAKER</TableCell>
                    </>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedSwapData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((swap, index) => (
                  <TableRow
                    hover
                    key={`${swap.id}-${index}`}
                    sx={{
                      color: swap.type === 'Buy' ? green[400] : red[400],
                    }}
                  >
                    {isMobile ? (
                      <>
                        <TableCell sx={{ fontSize: '12px', color: 'grey', textAlign: 'left' }}>
                          {getTimeSinceTransaction(swap.timestamp)}
                          {swap.type === 'Buy' ? (
                            <ArrowUpwardOutlined sx={{ fontSize: 'small', color: green[400], marginLeft: '5px' }} />
                          ) : (
                            <ArrowDownwardOutlined sx={{ fontSize: 'small', color: red[400], marginLeft: '5px' }} />
                          )}
                        </TableCell>
                        <TableCell sx={{ textAlign: 'left', color: 'inherit' }}>
                          ${numberToShortScale(Number(formatEther(BigInt(parseInt(swap.amountUSDSwapped)))))}
                        </TableCell>
                        <TableCell sx={{ textAlign: 'right', color: 'inherit' }}>
                          {bigIntToShortScale(BigInt(swap.amountTokenSwapped))}
                        </TableCell>
                        <TableCell sx={{ textAlign: 'left', color: 'inherit' }}>
                          {priceType === 'priceUSD' ? '$' : ''}
                          <SubscriptNumber value={parseFloat(priceType === 'price' ? swap.price : swap.priceUSD)} />
                        </TableCell>
                        <TableCell sx={{ textAlign: 'center', color: 'inherit' }}>
                          <Typography
                            sx={{
                              cursor: 'pointer',
                              '&:hover': { textDecoration: 'underline', color: 'primary.main' },
                            }}
                            variant="body2"
                            onClick={() => openExternalPage(swap.sender as Address)}
                          >
                            {swap.sender.substring(swap.sender.length - 7, swap.sender.length - 1)}
                          </Typography>
                        </TableCell>
                      </>
                    ) : (
                      <>
                        <TableCell sx={{ fontSize: '12px', color: 'grey', textAlign: 'left' }}>
                          {getTimeSinceTransaction(swap.timestamp)} ago
                        </TableCell>
                        <TableCell sx={{ textAlign: 'center', color: 'inherit' }}>{swap.type}</TableCell>
                        <TableCell sx={{ textAlign: 'right', color: 'inherit' }}>
                          ${formatNumber(Number(formatEther(BigInt(parseInt(swap.amountUSDSwapped)))).toString())}
                        </TableCell>
                        <TableCell sx={{ textAlign: 'right', color: 'inherit' }}>
                          {numberToDisplay(Number(formatEther(BigInt(swap.amountTokenSwapped))))}
                        </TableCell>
                        <TableCell sx={{ textAlign: 'right', color: 'inherit' }}>
                          {formatNumber(formatEther(BigInt(swap.amountNativeSwapped)))}
                        </TableCell>
                        <TableCell sx={{ textAlign: 'right', color: 'inherit' }}>
                          {priceType === 'priceUSD' ? '$' : ''}
                          <SubscriptNumber value={parseFloat(priceType === 'price' ? swap.price : swap.priceUSD)} />
                        </TableCell>
                        <TableCell sx={{ textAlign: 'center', color: 'inherit' }}>
                          <Typography
                            sx={{
                              cursor: 'pointer',
                              '&:hover': { textDecoration: 'underline', color: 'primary.main' },
                            }}
                            variant="body2"
                            onClick={() => openExternalPage(swap.sender as Address)}
                          >
                            {swap.sender.substring(swap.sender.length - 6)}
                          </Typography>
                        </TableCell>
                      </>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <></>
        )}

        {(isLoading || !tokenAddress || sortedSwapData.length === 0) && (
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
              <CircularProgress size={40} thickness={4} sx={{ color: theme.palette.primary.main }} />
              <Typography variant="body2" color="text.secondary">
                {!tokenAddress ? 'Select a token to view transactions...' : 'Loading transactions...'}
              </Typography>

              <Stack spacing={1} sx={{ mt: 2, width: '200px' }}>
                {[...Array(3)].map((_, i) => (
                  <Box
                    key={i}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      p: 1,
                      borderRadius: 1,
                      backgroundColor: theme.palette.action.hover,
                    }}
                  >
                    <Skeleton
                      variant="circular"
                      width={16}
                      height={16}
                      animation="wave"
                      sx={{ backgroundColor: i % 2 === 0 ? green[400] : red[400], opacity: 0.3 }}
                    />
                    <Skeleton variant="text" width="60px" height={16} animation="wave" />
                    <Skeleton variant="text" width="40px" height={16} animation="wave" />
                    <Skeleton variant="text" width="50px" height={16} animation="wave" />
                  </Box>
                ))}
              </Stack>
            </Stack>
          </Box>
        )}

        {hasMore && sortedSwapData.length > 0 && (
          <Box
            sx={{
              position: 'absolute',
              bottom: 10,
              right: 10,
              backgroundColor: 'rgba(0,0,0,0.8)',
              color: 'white',
              padding: '4px 8px',
              borderRadius: 1,
              fontSize: '12px',
              zIndex: 15,
            }}
          >
            {isLoading ? 'Loading more...' : `${sortedSwapData.length} loaded`}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default Transactions;
