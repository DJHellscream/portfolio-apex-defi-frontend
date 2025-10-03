import { TableRow, TableCell, Stack, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { TokenScreenerData } from '@/providers/contexts/TokenScreenerContext';
import TokenLogo from '@/components/Custom/TokenLogo';
import SubscriptNumber from '../Custom/SubscriptNumber';
import { useNavigate } from 'react-router-dom';
import { numberToShortScale } from '@/functions/toDisplayValue';

interface TokenScreenerRowProps {
  token: TokenScreenerData;
  rank: number;
}

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  backgroundColor: 'transparent',
  transition: 'all 0.2s ease',
  margin: '4px 0',
  cursor: 'pointer',
  '&:hover': {
    backgroundColor: 'rgba(31, 41, 55, 0.6)',
    transform: 'scale(1.002)',
    boxShadow: `0 0 10px ${theme.palette.primary.main}`,
  },
}));

const StyledTableCell = styled(TableCell, {
  shouldForwardProp: (prop) => prop !== 'isfirst', // Add this line to prevent 'isfirst' from being passed to DOM
})<{ isfirst?: boolean }>(({ isfirst }) => ({
  backgroundColor: 'transparent',
  border: 'none',
  padding: '12px 16px',
  ...(isfirst && {
    width: '200px',
    maxWidth: '200px',
  }),
}));

const PriceChangeCell = styled(StyledTableCell)<{ change: number }>(({ change }) => ({
  color: change >= 0 ? '#4caf50' : '#f44336',
  fontWeight: 500,
}));

const TokenScreenerRow = ({ token }: TokenScreenerRowProps) => {
  const navigate = useNavigate();

  const handleRowClick = () => {
    // Default to the token address if underlyingAddress is not available
    // This is a fallback in case the token does not have an underlying address
    navigate(`/trade/${token.underlyingAddress ?? token.address}`);
  };

  return (
    <StyledTableRow onClick={handleRowClick}>
      <StyledTableCell isfirst>
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          sx={{
            overflow: 'hidden',
            '& > div:last-child': {
              overflow: 'hidden',
              '& > *': {
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              },
            },
          }}
        >
          <TokenLogo metadataUri={token.metadataURI} alt={token.symbol ?? 'token logo'} />
          <Stack>
            <Typography variant="body1" noWrap>
              {token.symbol}
            </Typography>
            <Typography variant="body2" color="text.secondary" noWrap>
              {token.name}
            </Typography>
          </Stack>
        </Stack>
      </StyledTableCell>
      <StyledTableCell align="right">${<SubscriptNumber value={Number(token.priceUSD)} />}</StyledTableCell>
      <StyledTableCell align="right">${numberToShortScale(token.marketCap ?? 0)}</StyledTableCell>
      <StyledTableCell align="right">
        $
        {Number(token.volume24h).toLocaleString(undefined, {
          maximumFractionDigits: 2,
        })}
      </StyledTableCell>
      <StyledTableCell align="right">{token.transactions24h}</StyledTableCell>
      <StyledTableCell align="right">{token.uniqueTraders24h}</StyledTableCell>
      {/* <StyledTableCell align="right">{token.holders}</StyledTableCell> */}
      <PriceChangeCell align="right" change={token.priceChanges['1H']}>
        {token.priceChanges['1H'].toLocaleString(undefined, {
          maximumFractionDigits: 2,
        })}
        %
      </PriceChangeCell>
      <PriceChangeCell align="right" change={token.priceChanges['4H']}>
        {token.priceChanges['4H'].toLocaleString(undefined, {
          maximumFractionDigits: 2,
        })}
        %
      </PriceChangeCell>
      {/* <PriceChangeCell align="right" change={token.priceChanges['12H']}>
        {token.priceChanges['12H'].toLocaleString(undefined, {
          maximumFractionDigits: 2,
        })}
        %
      </PriceChangeCell> */}
      <PriceChangeCell align="right" change={token.priceChanges['24H']}>
        {token.priceChanges['24H'].toLocaleString(undefined, {
          maximumFractionDigits: 2,
        })}
        %
      </PriceChangeCell>
      <PriceChangeCell align="right" change={token.priceChanges['1W']}>
        {token.priceChanges['1W'].toLocaleString(undefined, {
          maximumFractionDigits: 2,
        })}
        %
      </PriceChangeCell>
      <StyledTableCell align="right">${numberToShortScale(token.liquidity ?? 0)}</StyledTableCell>
    </StyledTableRow>
  );
};

export default TokenScreenerRow;
