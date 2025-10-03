import { DateTimePicker } from '@mui/x-date-pickers';
import { useTheme } from '@mui/material';
import { Dayjs } from 'dayjs';

interface CustomDateTimePickerProps {
  label: string;
  value: Dayjs | null;
  onChange: (value: Dayjs | null) => void;
  error?: boolean;
  disabled?: boolean;
  helperText?: string;
}

const CustomDateTimePicker = ({
  label,
  value,
  onChange,
  disabled = false,
  helperText = '',
  error,
}: CustomDateTimePickerProps) => {
  const theme = useTheme();

  const scrollbarStyles = {
    '.MuiPaper-root': {
      '& *': {
        scrollbarWidth: 'auto',
        scrollbarColor: `${theme.palette.primary.main} transparent`,
        '&::-webkit-scrollbar': {
          width: '8px',
          height: '8px',
        },
        '&::-webkit-scrollbar-track': {
          background: 'transparent',
        },
        '&::-webkit-scrollbar-thumb': {
          backgroundColor: theme.palette.primary.main,
          borderRadius: '4px',
        },
      },
    },
  };

  return (
    <DateTimePicker
      label={label}
      disablePast
      value={value}
      onChange={onChange}
      disabled={disabled}
      closeOnSelect={false}
      slotProps={{
        field: { clearable: true },
        textField: {
          variant: 'filled',
          error: error,
          helperText: error ? helperText : '',
        },
        popper: {
          sx: scrollbarStyles,
        },
        actionBar: {
          actions: ['cancel', 'accept'],
        },
      }}
    />
  );
};

export default CustomDateTimePicker;
