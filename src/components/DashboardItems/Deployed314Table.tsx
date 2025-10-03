import React, { useEffect, useState } from 'react';
import { useChainId } from 'wagmi';
import { ChainId } from '@/config/chains';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Skeleton,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TablePagination,
  TableContainer,
} from '@mui/material';
import useGetTokensByDeployer from '@/hooks/Core/useGetTokensByDeployer';
import DeployedTokenEdit from './DeployedTokenEdit';
import DeployedTokenDetails from './DeployedTokenDetails';
import { Address } from 'viem';
import Liquidity from '../Trade/Liquidity';
import useGetAllTokens from '@/hooks/Core/useGetAllTokens';
import useGetTokensByOwner from '@/hooks/Core/useGetTokensByOwner';
import useGetTokensByFeeCollector from '@/hooks/Core/useGetTokensByFeeCollector';
import DeployedTokenItemRow from './DeployedTokenItemRow';
import { TokenBalanceProvider } from '@/providers/TokenBalanceProvider';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

const Deployed314TableTest = ({ tokenAddress }: { tokenAddress: Address | undefined }) => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = account.chainId;
  const [deployed314s, setDeployed314s] = useState<readonly Address[]>([]);
  const [editAddress, setEditAddress] = useState<Address | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const [deployed314, isDeployed314Loading] = useGetTokensByDeployer(accountAddress, activeChainId);
  const [addresses, isGetAllTokensLoading, getAllTokensError] = useGetAllTokens(activeChainId);
  const [tokensByOwner, isTokensByOwnerLoading, tokensByOwnerError] = useGetTokensByOwner(activeChainId, addresses);
  const [tokensByFeeCollector, isTokensByFeeCollectorLoading, tokensByFeeCollectorError] = useGetTokensByFeeCollector(
    activeChainId,
    addresses,
  );

  useEffect(() => {
    if (deployed314 && tokensByOwner && tokensByFeeCollector && accountAddress) {
      const allTokens = [...deployed314, ...tokensByOwner, ...tokensByFeeCollector];
      const uniqueTokens = Array.from(new Set(allTokens));

      if (uniqueTokens) {
        setDeployed314s(uniqueTokens.toReversed());
        if (!tokenAddress) {
          setEditAddress(uniqueTokens.toReversed()[0] || undefined);
        } else {
          setEditAddress(tokenAddress);
        }
      }
    }
  }, [deployed314, tokensByOwner, tokensByFeeCollector, accountAddress, activeChainId]);

  useEffect(() => {
    if (!accountAddress) {
      setDeployed314s([]);
      setEditAddress(undefined);
    }
  }, [accountAddress]);

  const handleChangePage = (event: unknown, newPage: number) => {
    setCurrentPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setCurrentPage(0);
  };

  let content;
  if (isDeployed314Loading || isGetAllTokensLoading || isTokensByOwnerLoading || isTokensByFeeCollectorLoading) {
    content = (
      <Skeleton
        width={'80%'}
        sx={{
          bgcolor: 'grey.300',
          animation: 'pulse 1.5s ease-in-out infinite',
          height: '14px',
          '@keyframes pulse': {
            '0%': {
              transform: 'scale(1)',
            },
            '50%': {
              transform: 'scale(1.05)',
            },
            '100%': {
              transform: 'scale(1)',
            },
          },
        }}
      />
    );
  } else if (deployed314s.length > 0) {
    const startIndex = currentPage * rowsPerPage;
    const paginatedItems = deployed314s.slice(startIndex, startIndex + rowsPerPage);
    content = (
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Token</TableCell>
              <TableCell>Address</TableCell>
              <TableCell>Deployer</TableCell>
              <TableCell>Owner</TableCell>
              <TableCell>Collector</TableCell>
              <TableCell>Edit</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedItems.map((deployed) => (
              <DeployedTokenItemRow
                key={deployed}
                tokenAddress={deployed}
                onEditClicked={() => setEditAddress(deployed)}
                isEditing={editAddress === deployed}
                isDeployer={deployed314?.includes(deployed) || false}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  } else {
    content = <Typography variant="body1">No deployed tokens found.</Typography>;
  }

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%' }}>
      <Grid container spacing={1} justifyContent="center">
        <Grid item xs={12} sm={12} md={6} lg={6}>
          <Card sx={{ minHeight: 345, margin: 'auto', mb: 1 }}>
            <CardHeader title="Your Tokens" />
            <CardContent>
              {content}
              {deployed314s && deployed314s.length !== 0 ? (
                <>
                  <TablePagination
                    rowsPerPageOptions={[5, 10, 25]}
                    component="div"
                    count={deployed314s.length}
                    rowsPerPage={rowsPerPage}
                    page={currentPage}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                  />
                </>
              ) : null}
            </CardContent>
          </Card>
          <TokenBalanceProvider tokenAddress={editAddress}>
            {editAddress && <Liquidity tokenAddress={editAddress} />}
          </TokenBalanceProvider>
          {editAddress && <DeployedTokenDetails tokenAddress={editAddress} />}
        </Grid>

        {/* Right side: DeployedTokenEdit */}
        {editAddress && (
          <Grid item xs={12} sm={12} md={6} lg={6}>
            <DeployedTokenEdit tokenAddress={editAddress} />
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default Deployed314TableTest;
