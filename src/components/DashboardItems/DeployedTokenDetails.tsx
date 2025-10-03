import { Card, CardContent, CardHeader, Skeleton, Box, Typography, Stack, styled } from '@mui/material';
import { Address } from 'viem';
import useGetTokenDetails from '@/hooks/Core/useGetTokenDetails';
import { bigIntToShortScale, toDisplay } from '@/functions/toDisplayValue';
import TokenBanner from '@/components/Custom/TokenBanner';
import { CheckCircleOutlineOutlined, CancelOutlined, PoolOutlined } from '@mui/icons-material';
import { NATIVE_TOKENS } from '@/config/constants/constants';
import { ChainId } from '@/config/chains';
import { useChainId } from 'wagmi';

const InfoBox = styled(Box)(({ theme }) => ({
  border: `1px solid rgba(255, 255, 255, 0.3)`,
  borderRadius: theme.shape.borderRadius,
  padding: theme.spacing(1),
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  flex: 1,
}));

const CenteredTypographyWithIcon = ({ text }: { text: string }) => (
  <Box display="flex" alignItems="center">
    <Typography variant="body3" color="text.secondary">
      {text}
    </Typography>
    <PoolOutlined sx={{ color: 'text.secondary', height: '15px', width: '15px', marginLeft: '4px' }} />
  </Box>
);

const DeployedTokenDetails = ({ tokenAddress }: { tokenAddress?: Address }) => {
  const [tokenDetails, tokenDetailsLoading, tokenDetailsError] = useGetTokenDetails(tokenAddress);
  const nativeSymbol = NATIVE_TOKENS.SYMBOL[useChainId() as ChainId];

  const renderContentOrSkeleton = (content: React.ReactNode) => {
    return tokenDetailsLoading ? <Skeleton width="80%" /> : content;
  };

  let content;

  if (tokenDetailsError) {
    content = <Typography variant="body1">Error loading token info: {tokenDetailsError.name}</Typography>;
  } else if (!tokenDetails) {
    content = <Typography variant="body1">Token info not found</Typography>;
  } else {
    content = (
      <Card sx={{ margin: 'auto' }}>
        <CardHeader title="Token Details" sx={{ paddingBottom: 0 }} />
        <CardContent sx={{ paddingTop: 0 }}>
          {/* <Box>
            <TokenBanner tokenAddress={tokenAddress as Address} alt="token banner" />
          </Box> */}
          <Stack spacing={1} sx={{ width: '100%', marginTop: 2 }}>
            <Stack direction="row" spacing={1}>
              <InfoBox>
                <Typography variant="body2" color="textSecondary">
                  NAME
                </Typography>
                <Typography variant="body2">{renderContentOrSkeleton(tokenDetails.name)}</Typography>
              </InfoBox>
              <InfoBox>
                <Typography variant="body2" color="textSecondary">
                  SYMBOL
                </Typography>
                <Typography variant="body2">{renderContentOrSkeleton(tokenDetails.symbol)}</Typography>
              </InfoBox>
            </Stack>
            <Stack direction="row" spacing={1}>
              <InfoBox>
                <Typography variant="body2" color="textSecondary">
                  SUPPLY
                </Typography>
                <Typography variant="body2">
                  {renderContentOrSkeleton(bigIntToShortScale(tokenDetails.totalSupply ?? 0n))}
                </Typography>
              </InfoBox>
              <InfoBox>
                <CenteredTypographyWithIcon text={nativeSymbol ?? 'NATIVE'} />
                <Typography variant="body2">
                  {renderContentOrSkeleton(bigIntToShortScale(tokenDetails.reserves?.nativeReserve ?? 0n))}
                </Typography>
              </InfoBox>
              <InfoBox>
                <CenteredTypographyWithIcon text={tokenDetails.symbol ?? 'TOKEN'} />
                <Typography variant="body2">
                  {renderContentOrSkeleton(bigIntToShortScale(tokenDetails.reserves?.tokenReserve ?? 0n))}
                </Typography>
              </InfoBox>
            </Stack>
            <Stack direction="row" spacing={1}>
              <InfoBox>
                <Typography variant="body2" color="textSecondary">
                  FLASHSWAP FEE RATE
                </Typography>
                <Typography variant="body2">
                  {renderContentOrSkeleton((Number(tokenDetails.flashswapFeeRate) / 10000) * 100 + '%')}
                </Typography>
              </InfoBox>
              <InfoBox>
                <Typography variant="body2" color="textSecondary">
                  INITIALIZED
                </Typography>
                <Typography variant="body2">
                  {renderContentOrSkeleton(
                    tokenDetails.isInitialized ? (
                      <CheckCircleOutlineOutlined sx={{ height: '17px', width: '17px' }} color="success" />
                    ) : (
                      <CancelOutlined sx={{ height: '17px', width: '17px' }} color="error" />
                    ),
                  )}
                </Typography>
              </InfoBox>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  return content;
};

export default DeployedTokenDetails;
