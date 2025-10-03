import { Skeleton, Stack, Typography } from '@mui/material';
import { Address } from 'viem';
import TokenLogo from '@/components/Custom/TokenLogo';
import { DeployedTokenInfoWithLPBalance } from '@/config/types';

export type TokenLockerSelectorListItemProps = {
  tokenInfoWithLPBalance: DeployedTokenInfoWithLPBalance;
  loading: boolean;
  error: Error | null;
};

const TokenLockerSelectorListItem: React.FC<TokenLockerSelectorListItemProps> = (TokenLockerSelectorListItemProps) => {
  if (TokenLockerSelectorListItemProps.loading) {
    return <Skeleton variant="rectangular" width="50%" />;
  } else if (TokenLockerSelectorListItemProps.error) {
    return <Typography variant="body1">Error loading token: {TokenLockerSelectorListItemProps.error.name}</Typography>;
  } else if (!TokenLockerSelectorListItemProps.tokenInfoWithLPBalance?.name) {
    return <Typography variant="body1">Token not found</Typography>;
  } else if (
    !TokenLockerSelectorListItemProps.tokenInfoWithLPBalance.balance ||
    TokenLockerSelectorListItemProps.tokenInfoWithLPBalance.balance === BigInt(0)
  ) {
    return null;
  } else {
    return (
      <Stack direction={'row'} spacing={1}>
        <TokenLogo
          tokenAddress={TokenLockerSelectorListItemProps.tokenInfoWithLPBalance.tokenAddress as Address}
          alt="currency logo"
        />
        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }}>
          {TokenLockerSelectorListItemProps.tokenInfoWithLPBalance.symbol} LP
        </Typography>
      </Stack>
    );
  }
};
export default TokenLockerSelectorListItem;
