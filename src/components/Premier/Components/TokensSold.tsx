import { Typography } from '@mui/material';

interface TokensSoldProps {
  totalTokensSold: number;
  amountOfTokensToSell: number;
  symbol: string;
}

const TokensSold = ({ totalTokensSold, amountOfTokensToSell, symbol }: TokensSoldProps) => {
  return (
    <Typography variant="body1" color="text.secondary" justifySelf={'flex-end'}>
      {totalTokensSold.toLocaleString(undefined, {
        maximumFractionDigits: 4,
      })}{' '}
      /{' '}
      {amountOfTokensToSell.toLocaleString(undefined, {
        maximumFractionDigits: 0,
      })}{' '}
      {symbol}
    </Typography>
  );
};

export default TokensSold;
