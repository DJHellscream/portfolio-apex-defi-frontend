import useTokenScreener from '@/providers/hooks/useTokenScreener';
import { Box, Table, TableContainer, TableHead, TableBody } from '@mui/material';
import { styled } from '@mui/material/styles';
import TokenScreenerHeader from './TokenScreenerHeader';
import TokenScreenerRow from './TokenScreenerRow';
import TokenScreenerSkeletonRow from './TokenScreenerSkeletonRow';
import { useState } from 'react';

const StyledTableContainer = styled(TableContainer)({
  background: 'transparent',
  borderRadius: '12px',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  boxShadow: '0 2px 8px black',
  padding: '8px',
});

const StyledTable = styled(Table)({
  '& .MuiTableBody-root': {
    position: 'relative',
    zIndex: 0,
  },
});

type SortDirection = 'asc' | 'desc';
export type SortableColumn =
  | 'token'
  | 'priceUSD'
  | 'marketCap'
  | 'volume24h'
  | 'transactions24h'
  | 'uniqueTraders24h'
  | 'holders'
  | '1H'
  | '4H'
  | '12H'
  | '24H'
  | '1W'
  | 'liquidity';

const TokenScreener = () => {
  const { data, loading, error } = useTokenScreener();
  const [sortConfig, setSortConfig] = useState<{
    column: SortableColumn;
    direction: SortDirection;
  }>({
    column: 'volume24h',
    direction: 'desc',
  });

  const handleSort = (column: SortableColumn) => {
    setSortConfig((prev) => ({
      column,
      direction: prev.column === column && prev.direction === 'desc' ? 'asc' : 'desc',
    }));
  };

  const sortedData = loading
    ? []
    : [...data].sort((a, b) => {
        const direction = sortConfig.direction === 'asc' ? 1 : -1;

        switch (sortConfig.column) {
          case 'token':
            return direction * ((a.name || '').toLowerCase() < (b.name || '').toLowerCase() ? -1 : 1);
          case 'priceUSD':
            return direction * (Number(a.priceUSD) - Number(b.priceUSD));
          case 'marketCap':
            return direction * (Number(a.marketCap) - Number(b.marketCap));
          case 'volume24h':
            return direction * (Number(a.volume24h) - Number(b.volume24h));
          case 'transactions24h':
            return direction * (a.transactions24h - b.transactions24h);
          case 'uniqueTraders24h':
            return direction * (a.uniqueTraders24h - b.uniqueTraders24h);
          case 'holders':
            return direction * (Number(a.holders) - Number(b.holders));
          case '1H':
            return direction * (a.priceChanges['1H'] - b.priceChanges['1H']);
          case '4H':
            return direction * (a.priceChanges['4H'] - b.priceChanges['4H']);
          // case '12H':
          //   return direction * (a.priceChanges['12H'] - b.priceChanges['12H']);
          case '24H':
            return direction * (a.priceChanges['24H'] - b.priceChanges['24H']);
          case '1W':
            return direction * (a.priceChanges['1W'] - b.priceChanges['1W']);
          case 'liquidity':
            return direction * (Number(a.liquidity) - Number(b.liquidity));
          default:
            return 0;
        }
      });

  if (error) {
    return <Box>Error loading token data</Box>;
  }

  return (
    <Box sx={{ width: '100%' }}>
      <StyledTableContainer>
        <StyledTable>
          <TableHead>
            <TokenScreenerHeader sortConfig={sortConfig} onSort={handleSort} />
          </TableHead>
          <TableBody>
            {loading ? (
              <>
                {[...Array(10)].map((_, index) => (
                  <TokenScreenerSkeletonRow key={index} />
                ))}
              </>
            ) : (
              sortedData
                .slice(0, 100)
                .map((token, index) => <TokenScreenerRow key={token.address} token={token} rank={index + 1} />)
            )}
          </TableBody>
        </StyledTable>
      </StyledTableContainer>
    </Box>
  );
};

export default TokenScreener;
