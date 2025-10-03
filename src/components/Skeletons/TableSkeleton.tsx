import React from 'react';
import { Card, CardContent, Skeleton, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';

interface TableSkeletonProps {
  rows?: number; // Optional prop for the number of rows
}

const TableSkeleton: React.FC<TableSkeletonProps> = ({ rows = 3 }) => {
  return (
    <Card sx={{ width: '100%', overflow: 'hidden' }}>
      <CardContent>
        <Table>
          <TableHead>
            <TableRow>
              {/* Table Header Skeletons */}
              {[...Array(5)].map((_, index) => (
                <TableCell key={index}>
                  <Skeleton variant="text" width="80%" height={20} />
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {/* Table Row Skeletons */}
            {[...Array(rows)].map((_, rowIndex) => (
              <TableRow key={rowIndex}>
                {[...Array(5)].map((_, cellIndex) => (
                  <TableCell key={cellIndex}>
                    <Skeleton variant="rectangular" width="100%" height={30} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default TableSkeleton;
