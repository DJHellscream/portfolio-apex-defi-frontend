import { TableRow, TableCell, Stack, Skeleton } from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledTableCell = styled(TableCell)({
  backgroundColor: 'transparent',
  border: 'none',
  padding: '12px 16px',
});

const TokenScreenerSkeletonRow = () => {
  return (
    <TableRow>
      <StyledTableCell>
        <Stack direction="row" spacing={2} alignItems="center">
          <Skeleton variant="circular" width={32} height={32} />
          <Stack>
            <Skeleton variant="text" width={120} height={24} />
            <Skeleton variant="text" width={60} height={20} />
          </Stack>
        </Stack>
      </StyledTableCell>
      <StyledTableCell align="right">
        <Skeleton variant="text" width={80} />
      </StyledTableCell>
      <StyledTableCell align="right">
        <Skeleton variant="text" width={100} />
      </StyledTableCell>
      <StyledTableCell align="right">
        <Skeleton variant="text" width={90} />
      </StyledTableCell>
      <StyledTableCell align="right">
        <Skeleton variant="text" width={60} />
      </StyledTableCell>
      <StyledTableCell align="right">
        <Skeleton variant="text" width={70} />
      </StyledTableCell>
      <StyledTableCell align="right">
        <Skeleton variant="text" width={70} />
      </StyledTableCell>
      <StyledTableCell align="right">
        <Skeleton variant="text" width={50} />
      </StyledTableCell>
      <StyledTableCell align="right">
        <Skeleton variant="text" width={50} />
      </StyledTableCell>
      <StyledTableCell align="right">
        <Skeleton variant="text" width={50} />
      </StyledTableCell>
      <StyledTableCell align="right">
        <Skeleton variant="text" width={50} />
      </StyledTableCell>
      <StyledTableCell align="right">
        <Skeleton variant="text" width={80} />
      </StyledTableCell>
    </TableRow>
  );
};

export default TokenScreenerSkeletonRow;
