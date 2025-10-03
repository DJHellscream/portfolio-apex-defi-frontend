import React from 'react';
import { Button, ButtonProps, styled } from '@mui/material';

// Styled Button with consistent styling
const StyledButton = styled(Button)<ButtonProps>(({ theme }) => ({
  background: 'transparent',
  minWidth: 'auto',
  whiteSpace: 'nowrap',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: theme.spacing(0.75, 1.5),
  '&.selected': {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
    '&:hover': {
      backgroundColor: theme.palette.secondary.main,
    },
  },
}));

interface CustomButtonProps extends ButtonProps {
  selected?: boolean;
}

const CustomButton: React.FC<CustomButtonProps> = ({ children, selected, variant = 'outlined', ...rest }) => {
  return (
    <StyledButton variant={variant} className={selected ? 'selected' : ''} {...rest}>
      {children}
    </StyledButton>
  );
};

export default CustomButton;
