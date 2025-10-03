import { Box, useTheme } from '@mui/material';
import { blue } from '@mui/material/colors';
import React from 'react';
import { BarChart, Bar } from 'recharts';

interface CurveChartProps {
  distribution: number[];
  width?: number; // Width of the chart container
  height?: number; // Height of the chart container
  fillColor?: string; // Fill color of the bars
  barRadius?: [number, number, number, number]; // Radius for rounding the bar edges
}

const createChartData = (distribution: number[]) => {
  return distribution.map((value, index) => ({
    bin: `Bin ${index + 1}`,
    value,
  }));
};

const CurveChart: React.FC<CurveChartProps> = ({
  distribution,
  width = 46,
  height = 46,
  fillColor = blue[800],
  barRadius = [10, 10, 0, 0],
}) => {
  const data = createChartData(distribution);
  const theme = useTheme();
  fillColor = theme.palette.primary.main;

  return (
    <Box>
      <BarChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }} height={height} width={width}>
        <Bar dataKey="value" fill={fillColor} radius={barRadius} />
      </BarChart>
    </Box>
  );
};

export default CurveChart;
