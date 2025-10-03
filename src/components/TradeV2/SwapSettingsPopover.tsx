import React from 'react';
import { Popover, Card, Typography, Divider, Box, TextField, InputAdornment, Slider } from '@mui/material';
import CustomButton from './CustomButton';

interface SwapSettingsPopoverProps {
  open: boolean;
  anchorEl: HTMLElement | null;
  onClose: () => void;
  slippage: number;
  deadline: number;
  customSlippage: string;
  onSlippageChange: (value: number) => void;
  onCustomSlippageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onDeadlineChange: (event: Event, newValue: number | number[]) => void;
}

const SwapSettingsPopover: React.FC<SwapSettingsPopoverProps> = ({
  open,
  anchorEl,
  onClose,
  slippage,
  deadline,
  customSlippage,
  onSlippageChange,
  onCustomSlippageChange,
  onDeadlineChange,
}) => {
  // Define preset slippage values
  const slippagePresets = [0.1, 0.5, 1, 5];

  // Define deadline slider marks
  const deadlineMarks = [1, 5, 10, 20, 30, 40, 50, 60].map((value) => ({
    value,
    label: `${value}m`,
  }));

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'right',
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'right',
      }}
      elevation={4}
      sx={{
        '& .MuiPopover-paper': {
          borderRadius: 3,
          background: 'rgba(31, 41, 55)',
        },
      }}
    >
      <Card sx={{ p: 3, width: 420, maxWidth: '100%' }}>
        <Typography variant="h6" gutterBottom>
          Swap Settings
        </Typography>

        <Divider sx={{ mb: 2 }} />

        <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
          Slippage Tolerance
        </Typography>

        {/* Slippage buttons using map */}
        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
          {slippagePresets.map((value) => (
            <CustomButton
              key={`slippage-${value}`}
              size="small"
              selected={slippage === value && customSlippage === ''}
              onClick={() => onSlippageChange(value)}
            >
              {value}%
            </CustomButton>
          ))}
          <TextField
            size="small"
            placeholder="Custom"
            value={customSlippage}
            onChange={onCustomSlippageChange}
            InputProps={{
              endAdornment: <InputAdornment position="end">%</InputAdornment>,
            }}
          />
        </Box>

        <Typography variant="subtitle2" sx={{ mt: 3, mb: 1 }}>
          Transaction Deadline
        </Typography>

        <Box sx={{ px: 1 }}>
          <Slider
            value={deadline}
            onChange={onDeadlineChange}
            min={1}
            max={60}
            step={1}
            marks={deadlineMarks}
            valueLabelDisplay="auto"
          />
        </Box>

        <Box sx={{ mt: 2, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Your transaction will revert if it is pending for more than {deadline} minutes.
          </Typography>
        </Box>
      </Card>
    </Popover>
  );
};

export default SwapSettingsPopover;
