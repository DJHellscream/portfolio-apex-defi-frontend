import { useNavigate } from 'react-router-dom';
import { IconButton, IconButtonProps, Typography, Box } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

interface CustomBackButtonProps extends Omit<IconButtonProps, 'onClick'> {
  fallbackPath?: string;
  path?: string; // Direct path that always gets used
  onBack?: () => void;
  text?: string; // Optional text to display
  textProps?: React.ComponentProps<typeof Typography>; // Optional typography props
}

const CustomBackButton = ({
  fallbackPath = '/',
  path,
  onBack,
  text,
  textProps,
  sx,
  ...props
}: CustomBackButtonProps) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }

    if (path) {
      navigate(path);
      return;
    }

    // Check if there's history to go back to
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      // If no history, go to fallback path
      navigate(fallbackPath);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5, // Spacing between button and text
      }}
    >
      <IconButton
        onClick={handleBack}
        sx={{
          color: 'text.secondary',
          opacity: 0.7,
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            color: 'text.primary',
            opacity: 1,
            backgroundColor: 'action.hover',
          },
          ...sx,
        }}
        aria-label={text || 'go back'}
        {...props}
      >
        <ArrowBackIcon />
      </IconButton>

      {text && (
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            opacity: 0.7,
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              color: 'text.primary',
              opacity: 1,
              cursor: 'pointer',
            },
          }}
          onClick={handleBack}
          {...textProps}
        >
          {text}
        </Typography>
      )}
    </Box>
  );
};

export default CustomBackButton;
