import { TableRow, TableCell, styled, Box } from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import { SortableColumn } from './TokenScreener';

interface Props {
  sortConfig: {
    column: SortableColumn;
    direction: 'asc' | 'desc';
  };
  onSort: (column: SortableColumn) => void;
}

// Fix: Use shouldForwardProp to prevent 'active' and 'isfirst' from being passed to DOM
const StyledHeaderCell = styled(TableCell, {
  shouldForwardProp: (prop) => prop !== 'active' && prop !== 'isfirst',
})<{ active?: boolean; isfirst?: boolean }>(({ theme, active, isfirst }) => ({
  backgroundColor: 'transparent',
  color: active ? theme.palette.primary.main : theme.palette.text.secondary,
  border: 'none',
  padding: '16px',
  fontWeight: 600,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  transition: 'color 0.2s ease',
  ...(isfirst && {
    width: '250px', // Fixed width for first column
    maxWidth: '250px',
  }),
  '&:hover': {
    color: theme.palette.primary.main,
  },
}));

const TokenScreenerHeader = ({ sortConfig, onSort }: Props) => {
  const SortIndicator = ({ column }: { column: SortableColumn }) => {
    if (sortConfig.column !== column) return null;
    return (
      <Box component="span" sx={{ ml: 0.5, verticalAlign: 'middle' }}>
        {sortConfig.direction === 'desc' ? <ArrowDropDownIcon /> : <ArrowDropUpIcon />}
      </Box>
    );
  };

  return (
    <TableRow>
      <StyledHeaderCell active={sortConfig.column === 'token'} onClick={() => onSort('token')} isfirst>
        Token
        <SortIndicator column="token" />
      </StyledHeaderCell>
      <StyledHeaderCell active={sortConfig.column === 'priceUSD'} align="right" onClick={() => onSort('priceUSD')}>
        <SortIndicator column="priceUSD" />
        Price
      </StyledHeaderCell>
      <StyledHeaderCell active={sortConfig.column === 'marketCap'} align="right" onClick={() => onSort('marketCap')}>
        <SortIndicator column="marketCap" />
        Market Cap
      </StyledHeaderCell>
      <StyledHeaderCell active={sortConfig.column === 'volume24h'} align="right" onClick={() => onSort('volume24h')}>
        <SortIndicator column="volume24h" />
        Volume 24H
      </StyledHeaderCell>
      <StyledHeaderCell
        active={sortConfig.column === 'transactions24h'}
        align="right"
        onClick={() => onSort('transactions24h')}
      >
        <SortIndicator column="transactions24h" />
        Txns 24H
      </StyledHeaderCell>
      <StyledHeaderCell
        active={sortConfig.column === 'uniqueTraders24h'}
        align="right"
        onClick={() => onSort('uniqueTraders24h')}
      >
        <SortIndicator column="uniqueTraders24h" />
        Traders 24H
      </StyledHeaderCell>
      {/* <StyledHeaderCell active={sortConfig.column === 'holders'} align="right" onClick={() => onSort('holders')}>
        <SortIndicator column="holders" />
        Holders
      </StyledHeaderCell> */}
      <StyledHeaderCell active={sortConfig.column === '1H'} align="right" onClick={() => onSort('1H')}>
        <SortIndicator column="1H" />
        1H
      </StyledHeaderCell>
      <StyledHeaderCell active={sortConfig.column === '4H'} align="right" onClick={() => onSort('4H')}>
        <SortIndicator column="4H" />
        4H
      </StyledHeaderCell>
      {/* <StyledHeaderCell active={sortConfig.column === '12H'} align="right" onClick={() => onSort('12H')}>
        <SortIndicator column="12H" />
        12H
      </StyledHeaderCell> */}
      <StyledHeaderCell active={sortConfig.column === '24H'} align="right" onClick={() => onSort('24H')}>
        <SortIndicator column="24H" />
        24H
      </StyledHeaderCell>
      <StyledHeaderCell active={sortConfig.column === '1W'} align="right" onClick={() => onSort('1W')}>
        <SortIndicator column="1W" />
        1W
      </StyledHeaderCell>
      <StyledHeaderCell active={sortConfig.column === 'liquidity'} align="right" onClick={() => onSort('liquidity')}>
        <SortIndicator column="liquidity" />
        Liquidity
      </StyledHeaderCell>
    </TableRow>
  );
};

export default TokenScreenerHeader;
