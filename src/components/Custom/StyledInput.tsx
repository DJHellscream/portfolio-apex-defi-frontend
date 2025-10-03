import React from 'react';
import { Input, InputAdornment, IconButton, Typography } from '@mui/material';
import { Add, Remove } from '@mui/icons-material';

const StyledInput = ({
  value,
  onIncrement,
  onDecrement,
  handleInputChange,
  handleBlur,
}: {
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleBlur: () => void;
}) => {
  return (
    <Input
      value={value}
      size="small"
      sx={{
        width: '120px',
        '& input[type=number]': {
          MozAppearance: 'textfield', // Firefox
          WebkitAppearance: 'none', // Chrome, Safari, Edge
          appearance: 'none', // Standard
        },
        '& input[type=number]::-webkit-outer-spin-button, & input[type=number]::-webkit-inner-spin-button': {
          WebkitAppearance: 'none',
          margin: 0,
        },
        '& .MuiInputBase-root': {
          padding: '0 8px',
        },
        '& input': {
          textAlign: 'center',
        },
      }}
      onChange={handleInputChange}
      onBlur={handleBlur}
      inputProps={{
        step: 1,
        min: 0,
        max: 5,
        type: 'number',
        'aria-labelledby': 'input-slider',
      }}
      startAdornment={
        <InputAdornment position="start">
          <IconButton
            size="small"
            onClick={onDecrement}
            sx={{
              border: '1px solid #ccc',
              borderRadius: '4px',
              padding: '4px',
              '&:hover': {
                backgroundColor: '#f0f0f0',
              },
            }}
          >
            <Remove fontSize="small" />
          </IconButton>
        </InputAdornment>
      }
      endAdornment={
        <InputAdornment position="end">
          <IconButton
            size="small"
            onClick={onIncrement}
            sx={{
              border: '1px solid #ccc',
              borderRadius: '4px',
              padding: '4px',
              '&:hover': {
                backgroundColor: '#f0f0f0',
              },
            }}
          >
            <Add fontSize="small" />
          </IconButton>
          <Typography sx={{ marginLeft: '4px' }}>%</Typography>
        </InputAdornment>
      }
    />
  );
};

export default StyledInput;
