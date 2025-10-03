import React from 'react';
import { Box, TextField, IconButton, styled, InputAdornment } from '@mui/material';
import { ArrowDropUp, ArrowDropDown } from '@mui/icons-material';

interface CustomNumberInputProps {
  value: number;
  onChange: (newValue: number) => void;
}

const iconButtonHeight = '19px'; // Adjust to half the height of the TextField
const iconButtonWidth = '19px';

const StyledContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  overflow: 'hidden',
  width: '90px',
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiInputBase-root': {
    paddingRight: 0,
    borderRadius: '8px 0px 0px 8px',
    '&:hover fieldset': {
      borderColor: theme.palette.secondary.main,
      borderRadius: '8px 0px 0px 8px',
    },
    '&.Mui-focused fieldset': {
      borderColor: theme.palette.primary.main,
    },
  },
  '& .MuiInputBase-input': {
    padding: '8px 2px 8px 12px',
    textAlign: 'right',
  },
}));

const StyledIconButtonTop = styled(IconButton)(({ theme }) => ({
  borderRadius: '0px',
  backgroundColor: theme.palette.primary.main,
  '&:hover': {
    backgroundColor: theme.palette.secondary.main,
  },
  borderBottom: '1px solid rgba(255, 255, 255, 0.3)',
  borderTopRightRadius: '4px',
  padding: '2px',
  width: iconButtonWidth,
  height: iconButtonHeight,
}));

const StyledIconButtonBottom = styled(IconButton)(({ theme }) => ({
  borderRadius: '0px',
  backgroundColor: theme.palette.primary.main,
  '&:hover': {
    backgroundColor: theme.palette.secondary.main,
  },
  borderBottomRightRadius: '4px',
  padding: '2px',
  width: iconButtonWidth,
  height: '20px',
}));

const CustomNumberInput: React.FC<CustomNumberInputProps> = ({ value, onChange }) => {
  const handleIncrement = () => {
    if (value < 100) {
      onChange(value + 1);
    }
  };

  const handleDecrement = () => {
    if (value > 0) {
      onChange(value - 1);
    }
  };

  return (
    <StyledContainer>
      <StyledTextField
        placeholder="0"
        value={value}
        onChange={(e) => {
          const newValue = parseInt(e.target.value, 10);
          if (!isNaN(newValue) && newValue >= 0 && newValue <= 100) {
            onChange(newValue);
          }
        }}
        InputProps={{
          endAdornment: (
            <InputAdornment
              sx={{ marginX: '4px', textAlign: 'center', justifyContent: 'center', alignItems: 'center' }}
              position="end"
            >
              %
            </InputAdornment>
          ),
        }}
        variant="outlined"
      />
      <Box display="flex" flexDirection="column">
        <StyledIconButtonTop onClick={handleIncrement} size="small">
          <ArrowDropUp />
        </StyledIconButtonTop>
        <StyledIconButtonBottom onClick={handleDecrement} size="small">
          <ArrowDropDown />
        </StyledIconButtonBottom>
      </Box>
    </StyledContainer>
  );
};

export default CustomNumberInput;
