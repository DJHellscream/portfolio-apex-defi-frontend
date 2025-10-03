import { ChainId } from '@/config/chains';
import { InfoOutlined, RefreshOutlined } from '@mui/icons-material';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  TableSortLabel,
  ClickAwayListener,
  useTheme,
  Skeleton,
} from '@mui/material';
import { useState } from 'react';
import { Address, formatEther, isAddressEqual } from 'viem';
import { styled } from '@mui/material/styles';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip as ChartTooltip,
  Legend,
} from 'chart.js';
import useGetAllDeployedTokenInfo from '@/hooks/Core/useGetAllDeployedTokenInfo';
import useGetAllDeployedTokenInfoWithReserves from '@/hooks/Core/useGetAllDeployedTokenInfoWithReserves';
import { calculateLiquidityUSDToNumber } from '@/functions/calculateTokenMetrics';
import useGetPriceInUSD from '@/hooks/Core/useGetPriceInUSD';
import { useStakingPoolAnalytics } from '@/providers/StakingPoolAnalyticsProvider';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { useBurstFactoryAnalytics } from '@/providers/BurstFactoryAnalyticsProvider';
import { grey } from '@mui/material/colors';
import { useAnalytics, TokenData } from '@/hooks/Supabase/useAnalytics';

const StyledTableContainer = styled(TableContainer)(({ theme }) => ({
  '& .MuiTableCell-root': {
    fontSize: '16px',
    fontFamily: 'Sans-serif',
  },
}));

ChartJS.register(BarElement, CategoryScale, LinearScale, Title, ChartTooltip, Legend);

const AnalyticsBase: React.FC = () => {
  const kimbonetChainId = ChainId.KIMBONET_TEST as ChainId;
  const account = useActiveWalletContext();
  const theme = useTheme();
  const activeChainId: ChainId = account.chainId;

  const [tooltipOpen, setTooltipOpen] = useState(false);
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [orderBy, setOrderBy] = useState<keyof TokenData>('volToday');

  const { totalValueLockedUSD } = useStakingPoolAnalytics();
  const { analyticsData: burstAnalytics } = useBurstFactoryAnalytics();
  const [priceUSD] = useGetPriceInUSD(true);

  // ✅ Use Supabase analytics hook
  const {
    totalAllTimeVolumeUSD,
    totalAllTimeTransactions,
    dexTotalAllTimeVolumeUSD,
    dexTotalAllTimeTransactions,
    pastWeekData,
    tokenData,
    isLoading,
    error,
    refetch,
  } = useAnalytics(activeChainId, burstAnalytics);

  // ✅ Get token addresses for symbol lookup
  const tokenAddresses = tokenData.map((data) => data.token as Address);
  const [allDeployedTokenInfo] = useGetAllDeployedTokenInfo(activeChainId, tokenAddresses);
  const [tokenInfoWithReserves] = useGetAllDeployedTokenInfoWithReserves(allDeployedTokenInfo);

  const totalValueLocked = tokenInfoWithReserves?.reduce((acc, token) => {
    return (
      acc + calculateLiquidityUSDToNumber({ reserves: { nativeReserve: token?.reserves?.nativeReserve } }, priceUSD)
    );
  }, 0);

  const handleTooltipOpen = () => setTooltipOpen(true);
  const handleTooltipClose = () => setTooltipOpen(false);
  const handleToolTip = () => (tooltipOpen ? handleTooltipClose() : handleTooltipOpen());

  const handleRequestSort = (property: keyof TokenData) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortData = (array: TokenData[], comparator: (a: TokenData, b: TokenData) => number) => {
    const stabilizedThis = array.map((el, index) => [el, index] as [TokenData, number]);
    stabilizedThis.sort((a, b) => {
      const order = comparator(a[0], b[0]);
      if (order !== 0) return order;
      return a[1] - b[1];
    });
    return stabilizedThis.map((el) => el[0]);
  };

  const descendingComparator = <T,>(a: T, b: T, orderBy: keyof T): number => {
    if (b[orderBy] < a[orderBy]) return -1;
    if (b[orderBy] > a[orderBy]) return 1;
    return 0;
  };

  const getComparator = (order: 'asc' | 'desc', orderBy: keyof TokenData) => {
    return order === 'desc'
      ? (a: TokenData, b: TokenData) => descendingComparator(a, b, orderBy)
      : (a: TokenData, b: TokenData) => -descendingComparator(a, b, orderBy);
  };

  const getTokenSymbol = (tokenAddress: string) => {
    // Custom case for aBLACK token
    if (tokenAddress.toLowerCase() === '0xeb3dfdc417196957ead466f103336d02e96a8734') {
      return 'aBLACK';
    }

    // Default case - find in deployed token info
    const tokenInfo = allDeployedTokenInfo?.find((token) =>
      isAddressEqual(token?.tokenAddress as Address, tokenAddress as Address),
    );

    return tokenInfo?.symbol || tokenAddress;
  };

  // ✅ Early return for Kimbonet
  if (activeChainId === kimbonetChainId) {
    return (
      <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%', padding: '8px' }} justifyContent={'center'}>
        <Card>
          <CardContent>
            <Typography variant="h6" textAlign="center">
              Analytics are not available on Kimbonet
            </Typography>
          </CardContent>
        </Card>
      </Box>
    );
  }

  // ✅ Loading states
  const renderContent = (content: React.ReactNode) => {
    return isLoading ? <Skeleton width="100%" /> : content;
  };

  const barData = {
    labels: pastWeekData.map((data) => {
      // ✅ Parse UTC date consistently
      const utcDate = new Date(data.date + 'T00:00:00.000Z');
      return utcDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      });
    }),
    datasets: [
      {
        label: 'Burst Volume (USD)',
        data: pastWeekData.map((data) => data.burstVolumeUSD),
        backgroundColor: theme.palette.secondary.main,
        borderColor: theme.palette.secondary.main,
        borderWidth: 1,
        borderRadius: 8,
        hoverBackgroundColor: theme.palette.secondary.dark,
        hoverBorderColor: theme.palette.secondary.dark,
        stack: 'Volume',
      },
      {
        label: 'DEX Volume (USD)',
        data: pastWeekData.map((data) => data.dexVolumeUSD),
        backgroundColor: theme.palette.primary.main,
        borderColor: theme.palette.primary.main,
        borderWidth: 1,
        borderRadius: 8,
        hoverBackgroundColor: theme.palette.primary.dark,
        hoverBorderColor: theme.palette.primary.dark,
        stack: 'Volume',
      },
    ],
  };

  const barOptions = {
    type: 'bar',
    responsive: true,
    interaction: {
      intersect: false,
    },
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Volume for the Past Week',
      },
    },
    scales: {
      x: {
        stacked: true,
        grid: {
          color: 'transparent',
        },
        border: {
          color: grey[800],
        },
      },
      y: {
        stacked: true,
        grid: {
          color: 'transparent',
        },
        border: {
          color: grey[800],
        },
      },
    },
  };

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%', padding: '8px' }} justifyContent={'center'}>
      <Grid container spacing={1} justifyContent="center">
        <Grid item xs={12}>
          <Card>
            <CardHeader
              title={
                <Stack spacing={1} direction={'row'} justifyContent={'space-between'}>
                  <Typography variant="h5">Volume analytics</Typography>
                  <Tooltip title="Refresh">
                    <span>
                      <IconButton onClick={refetch} sx={{ padding: 0 }} disabled={isLoading}>
                        <RefreshOutlined
                          sx={{
                            color: 'primary.main',
                            '&:hover': {
                              color: 'secondary.main',
                            },
                          }}
                        />
                      </IconButton>
                    </span>
                  </Tooltip>
                </Stack>
              }
            />
            <CardContent>
              <Box sx={{ textAlign: 'left', fontSize: '24px', fontWeight: 'bold' }}>
                <Stack
                  direction={'column'}
                  spacing={2}
                  display={'flex'}
                  justifyContent={'center'}
                  sx={{ maxWidth: '600px', height: 'auto', marginX: 'auto' }}
                >
                  <Bar data={barData} options={barOptions} height={'auto'} width={'auto'} />
                  <ClickAwayListener onClickAway={handleTooltipClose}>
                    <Tooltip
                      title={
                        <Stack spacing={1} direction={'column'}>
                          <Stack spacing={1} direction={'row'}>
                            <Typography variant="body1" color="primary.main">
                              Liquidity:
                            </Typography>
                            <Typography variant="body1">
                              $
                              {(totalValueLocked || 0).toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </Typography>
                          </Stack>
                          <Stack spacing={1} direction={'row'}>
                            <Typography variant="body1" color="primary.main">
                              Staking:
                            </Typography>
                            <Typography variant="body1">
                              $
                              {(totalValueLockedUSD || 0).toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}
                            </Typography>
                          </Stack>
                        </Stack>
                      }
                      open={tooltipOpen}
                      onClose={handleTooltipClose}
                      onMouseEnter={handleTooltipOpen}
                      onMouseLeave={handleTooltipClose}
                      disableFocusListener
                      disableTouchListener
                    >
                      <Stack direction={'row'} justifyContent={'center'} alignItems={'center'}>
                        <Typography variant="h6" sx={{ textAlign: 'center' }}>
                          Total Value Locked: $
                          {((totalValueLocked || 0) + (totalValueLockedUSD || 0)).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </Typography>
                        <IconButton size="small" onClick={handleToolTip}>
                          <InfoOutlined sx={{ color: 'text.secondary', fontSize: 'small' }} />
                        </IconButton>
                      </Stack>
                    </Tooltip>
                  </ClickAwayListener>
                </Stack>
                <StyledTableContainer>
                  <Table aria-label="volume analytics table">
                    <TableHead>
                      <TableRow>
                        <TableCell>Date</TableCell>
                        <TableCell align="right">Total Volume</TableCell>
                        <TableCell align="right">Total Swaps</TableCell>
                        <TableCell align="right">Dex Volume</TableCell>
                        <TableCell align="right">Burst Volume</TableCell>
                        <TableCell align="right">Dex Swaps</TableCell>
                        <TableCell align="right">Burst Swaps</TableCell>
                        <TableCell align="right">Revenue</TableCell>
                        <TableCell align="right">Burst Revenue</TableCell>
                        <TableCell align="right">LP Fees</TableCell>
                        <TableCell align="right">Creator Rewards</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      <TableRow>
                        <TableCell component="th" scope="row">
                          All-Time
                        </TableCell>
                        <TableCell align="right">
                          {renderContent(
                            `$${totalAllTimeVolumeUSD.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`,
                          )}
                        </TableCell>
                        <TableCell align="right">{renderContent(totalAllTimeTransactions.toLocaleString())}</TableCell>
                        <TableCell align="right">
                          {renderContent(
                            `$${dexTotalAllTimeVolumeUSD.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`,
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {renderContent(
                            `$${(burstAnalytics?.totalVolumeAnalytics?.totalVolumeUSD ?? 0).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`,
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {renderContent(dexTotalAllTimeTransactions.toLocaleString())}
                        </TableCell>
                        <TableCell align="right">
                          {renderContent((burstAnalytics?.totalSwapCount ?? 0).toLocaleString())}
                        </TableCell>
                        <TableCell align="right" sx={{ color: 'green' }}>
                          {renderContent(
                            `$${Math.round(0.001 * totalAllTimeVolumeUSD).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`,
                          )}
                        </TableCell>
                        <TableCell align="right" sx={{ color: 'green' }}>
                          {renderContent(
                            `$${Math.round(
                              0.0075 * (burstAnalytics?.totalVolumeAnalytics?.totalVolumeUSD ?? 0),
                            ).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`,
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {renderContent(
                            `$${Math.round(0.002 * totalAllTimeVolumeUSD).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`,
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {renderContent(
                            `$${Math.round(
                              0.0025 * (burstAnalytics?.totalVolumeAnalytics?.totalVolumeUSD ?? 0),
                            ).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`,
                          )}
                        </TableCell>
                      </TableRow>
                      {pastWeekData.toReversed().map((data, index) => (
                        <TableRow key={index}>
                          <TableCell component="th" scope="row">
                            {/* ✅ Display UTC date consistently */}
                            {new Date(data.date).toLocaleDateString('en-US', {
                              dateStyle: 'short',
                              timeZone: 'UTC', // Force UTC display
                            })}
                          </TableCell>
                          <TableCell align="right">
                            $
                            {data.volumeUSD.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </TableCell>
                          <TableCell align="right">{data.transactions.toLocaleString()}</TableCell>
                          <TableCell align="right">
                            $
                            {data.dexVolumeUSD.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </TableCell>
                          <TableCell align="right">
                            $
                            {data.burstVolumeUSD.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </TableCell>
                          <TableCell align="right">{data.dexTxns.toLocaleString()}</TableCell>
                          <TableCell align="right">{data.burstTxns.toLocaleString()}</TableCell>
                          <TableCell align="right" sx={{ color: 'green' }}>
                            $
                            {Math.round(0.001 * data.dexVolumeUSD).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </TableCell>
                          <TableCell align="right" sx={{ color: 'green' }}>
                            $
                            {Math.round(0.0075 * data.burstVolumeUSD).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </TableCell>
                          <TableCell align="right">
                            $
                            {Math.round(0.002 * data.dexVolumeUSD).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </TableCell>
                          <TableCell align="right">
                            $
                            {Math.round(0.0025 * data.burstVolumeUSD).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </StyledTableContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardHeader
              title={
                <Stack spacing={1} direction={'row'} justifyContent={'space-between'}>
                  <Typography variant="h5">Token analytics</Typography>
                  <Tooltip title="Refresh">
                    <span>
                      <IconButton onClick={refetch} sx={{ padding: 0 }} disabled={isLoading}>
                        <RefreshOutlined
                          sx={{
                            color: 'primary.main',
                            '&:hover': {
                              color: 'secondary.main',
                            },
                          }}
                        />
                      </IconButton>
                    </span>
                  </Tooltip>
                </Stack>
              }
            />
            <CardContent>
              <StyledTableContainer>
                <Table aria-label="token analytics table">
                  <TableHead>
                    <TableRow>
                      <TableCell>
                        <TableSortLabel
                          active={orderBy === 'token'}
                          direction={orderBy === 'token' ? order : 'asc'}
                          onClick={() => handleRequestSort('token')}
                        >
                          Token
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={orderBy === 'volToday'}
                          direction={orderBy === 'volToday' ? order : 'asc'}
                          onClick={() => handleRequestSort('volToday')}
                        >
                          VOL Today
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={orderBy === 'vol7d'}
                          direction={orderBy === 'vol7d' ? order : 'asc'}
                          onClick={() => handleRequestSort('vol7d')}
                        >
                          7D VOL
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={orderBy === 'vol30d'}
                          direction={orderBy === 'vol30d' ? order : 'asc'}
                          onClick={() => handleRequestSort('vol30d')}
                        >
                          30D VOL
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={orderBy === 'feesToday'}
                          direction={orderBy === 'feesToday' ? order : 'asc'}
                          onClick={() => handleRequestSort('feesToday')}
                        >
                          Fees Today
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={orderBy === 'fees7d'}
                          direction={orderBy === 'fees7d' ? order : 'asc'}
                          onClick={() => handleRequestSort('fees7d')}
                        >
                          7D Fees
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={orderBy === 'fees30d'}
                          direction={orderBy === 'fees30d' ? order : 'asc'}
                          onClick={() => handleRequestSort('fees30d')}
                        >
                          30D Fees
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={orderBy === 'lifetimeFees'}
                          direction={orderBy === 'lifetimeFees' ? order : 'asc'}
                          onClick={() => handleRequestSort('lifetimeFees')}
                        >
                          Lifetime Fees
                        </TableSortLabel>
                      </TableCell>
                      <TableCell align="right">
                        <TableSortLabel
                          active={orderBy === 'lifetimeVolume'}
                          direction={orderBy === 'lifetimeVolume' ? order : 'asc'}
                          onClick={() => handleRequestSort('lifetimeVolume')}
                        >
                          Lifetime Volume
                        </TableSortLabel>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {sortData(tokenData, getComparator(order, orderBy)).map((data, index) => (
                      <TableRow key={index}>
                        <TableCell component="th" scope="row">
                          {getTokenSymbol(data.token)}
                        </TableCell>
                        <TableCell align="right">
                          {renderContent(
                            `$${Number(formatEther(BigInt(Math.round(data.volToday)))).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`,
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {renderContent(
                            `$${Number(formatEther(BigInt(Math.round(data.vol7d)))).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`,
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {renderContent(
                            `$${Number(formatEther(BigInt(Math.round(data.vol30d)))).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`,
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {renderContent(
                            `$${Number(formatEther(BigInt(Math.round(data.feesToday)))).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`,
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {renderContent(
                            `$${Number(formatEther(BigInt(Math.round(data.fees7d)))).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`,
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {renderContent(
                            `$${Number(formatEther(BigInt(Math.round(data.fees30d)))).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`,
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {renderContent(
                            `$${Number(formatEther(BigInt(Math.round(data.lifetimeFees)))).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`,
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {renderContent(
                            `$${Number(formatEther(BigInt(Math.round(data.lifetimeVolume)))).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}`,
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </StyledTableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AnalyticsBase;
