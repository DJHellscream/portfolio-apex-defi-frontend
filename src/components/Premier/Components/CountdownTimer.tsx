import { Typography } from '@mui/material';
import { useEffect, useState, useRef } from 'react';

interface CountdownTimerProps {
  startTimestamp: number;
  text?: string;
  color?: string;
  onCountdownEnd?: () => void;
}

const CountdownTimer = ({ startTimestamp, text, color, onCountdownEnd }: CountdownTimerProps) => {
  const [countdown, setCountdown] = useState('');
  const intervalRef = useRef<NodeJS.Timeout | null>(null); // Store interval ID

  const getCountdownToStart = () => {
    const now = Date.now();
    const difference = startTimestamp * 1000 - now;

    if (difference <= -1) {
      return '00:00:00:00';
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);

    const format = (num: number) => num.toString().padStart(2, '0');
    return `${format(days)}:${format(hours)}:${format(minutes)}:${format(seconds)}`;
  };

  useEffect(() => {
    setCountdown(getCountdownToStart());

    const timer = setInterval(() => {
      const newCountdown = getCountdownToStart();
      setCountdown(newCountdown);

      // Check if countdown has ended and stop interval
      if (newCountdown === '00:00:00:00') {
        onCountdownEnd?.(); // Call only once when hitting zero
        clearInterval(timer); // Stop the interval
        intervalRef.current = null; // Clear ref
      }
    }, 1000);

    intervalRef.current = timer;

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [startTimestamp, onCountdownEnd]); // Include onCountdownEnd in deps if it changes

  return (
    <Typography variant="body2" sx={{ color: color }}>
      {text} {countdown}
    </Typography>
  );
};

export default CountdownTimer;
