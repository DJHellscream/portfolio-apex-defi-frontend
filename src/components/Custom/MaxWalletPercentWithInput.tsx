import React, { useEffect, useState } from 'react';
import { Card, CardContent, Input, InputLabel, Slider, Stack, Typography } from '@mui/material';

interface MaxWalletPercentWithInputProps {
  maxWallet?: number;
  step: number | null | undefined;
  min: number | undefined;
  max: number | undefined;
  startValue?: number;
  marks: boolean | { value: number; label: string }[] | undefined;
  inputMax?: number;
  onChange: (maxWalletPercent: number) => void;
  disabled?: boolean;
}

const MaxWalletPercentWithInput: React.FC<MaxWalletPercentWithInputProps> = ({
  maxWallet,
  step,
  min,
  max,
  startValue,
  marks,
  inputMax,
  onChange,
  disabled = false,
}) => {
  const [maxWalletPercent, setMaxWalletPercent] = useState(startValue ?? 0);

  const handlePercentChange = (value: number) => {
    setMaxWalletPercent(value);
    onChange(value);
  };
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.value === '') {
      setMaxWalletPercent(0);
      onChange(0);
    } else {
      setMaxWalletPercent(Number(event.target.value));
      onChange(Number(event.target.value));
    }
  };

  const handleBlur = () => {
    if (maxWalletPercent < 0) {
      setMaxWalletPercent(0);
    } else if (maxWalletPercent > (inputMax ?? 100)) {
      setMaxWalletPercent(inputMax ?? 100);
    }
  };

  useEffect(() => {
    if (maxWallet || maxWallet === 0) {
      setMaxWalletPercent(maxWallet);
    }
  }, [maxWallet]);

  return (
    <Stack direction="column" alignItems="center" sx={{ width: '100%' }}>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ width: '100%' }}>
        <InputLabel sx={{ color: 'text.primary' }}>Max Wallet:</InputLabel>
        <Input
          value={maxWalletPercent}
          size="small"
          sx={{
            width: '65px',
            '& input[type=number]': {
              textAlign: 'center',
              MozAppearance: 'textfield',
            },
          }}
          onChange={handleInputChange}
          onBlur={handleBlur}
          inputProps={{
            step: 1,
            min: 0,
            max: inputMax ?? 100,
            type: 'number',
            'aria-labelledby': 'input-slider',
          }}
          endAdornment={<Typography>%</Typography>}
          disabled={disabled}
        />
      </Stack>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ width: '100%' }}>
        <Slider
          step={step}
          min={min}
          max={max}
          marks={marks}
          valueLabelDisplay="auto"
          value={maxWalletPercent}
          disabled={disabled}
          onChange={(_, value) => handlePercentChange(value as number)}
          sx={{
            // Style for inactive marks
            '& .MuiSlider-mark': {
              height: 8,
              width: 8,
              borderRadius: '50%',
            },
            // Style for active marks (marks to the left of the slider thumb)
            '& .MuiSlider-markActive': {
              backgroundColor: 'inherit', // Change to desired color
            },
          }}
        />
      </Stack>
      <Card sx={{ width: '100%', marginTop: 4 }}>
        <CardContent>
          <Stack direction={'column'} gap={1}>
            <Typography variant="body2" display="block" color="textSecondary">
              A value of 0% represents no limit on wallet holdings.
            </Typography>
            {/* <Typography variant="body2" display="block" color="textSecondary">
              This can be updated on the Burst Token Page or Manage Page (after burst).
            </Typography> */}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
};

export default MaxWalletPercentWithInput;
