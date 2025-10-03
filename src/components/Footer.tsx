import React from 'react';
import { Box, Link, Typography, IconButton, useMediaQuery, useTheme } from '@mui/material';
import XIcon from '@mui/icons-material/X';
import { arenaUrl, discordUrl, gitBookUrl, telegramUrl, twitterUrl } from '@/config/constants/constants';
import { ArenaIcon, DiscordIcon, GitBookIcon, MoralisIcon } from '@/config/svgIcons';
import { Telegram } from '@mui/icons-material';

const Footer = ({ padding }: { padding?: number }) => {
  const theme = useTheme();
  const isMobile = !useMediaQuery(theme.breakpoints.up(1024));

  return (
    <Box
      sx={{
        width: '100%',
        textAlign: 'center',
        backgroundColor: 'transparent',
        pb: isMobile ? padding?.toString() + 'px' : '0px', // Adjust padding bottom for mobile navigation
      }}
    >
      <Box sx={{ mb: 2 }}>
        <IconButton component="a" aria-label="Go to X page" href={twitterUrl} target="_blank" rel="noopener noreferrer">
          <XIcon fontSize="small" sx={{ '&:hover': { color: 'secondary.main' }, color: 'white' }} />
        </IconButton>
        <IconButton
          component="a"
          aria-label="Go to the Telegram chat"
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Telegram sx={{ '&:hover': { color: 'secondary.main' }, color: 'white' }} />
        </IconButton>
        <IconButton
          component="a"
          aria-label="Go to the Discord chat"
          href={discordUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <DiscordIcon sx={{ '&:hover': { color: 'secondary.main' }, color: 'white' }} />
        </IconButton>

        <IconButton
          component="a"
          aria-label="Read more about Apex"
          href={gitBookUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <GitBookIcon sx={{ '&:hover': { color: 'secondary.main' }, color: 'white' }} />
        </IconButton>
        <IconButton
          component="a"
          aria-label="Go to the Arena"
          href={arenaUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ArenaIcon sx={{ '&:hover': { color: 'secondary.main' }, color: 'white' }} />
        </IconButton>
        <IconButton
          component="a"
          aria-label="Go to the Moralis"
          href="https://moralismoney.com/chain/avalanche/token/price/apex-3"
          target="_blank"
          rel="noopener noreferrer"
        >
          <MoralisIcon sx={{ '&:hover': { color: 'secondary.main' }, color: 'white' }} />
        </IconButton>
      </Box>
      <Box pb={1}>
        <Typography variant="body2" sx={{ color: 'text.primary' }}>
          <Link
            href="/terms-of-service"
            sx={{
              mr: 2,
              color: 'inherit',
              textDecoration: 'none',
              cursor: 'pointer',
              '&:hover': { textDecoration: 'underline', color: 'secondary.main' },
            }}
          >
            Terms of Service
          </Link>
          <Link
            href="/privacy-policy"
            sx={{
              mr: 2,
              color: 'inherit',
              textDecoration: 'none',
              cursor: 'pointer',
              '&:hover': { textDecoration: 'underline', color: 'secondary.main' },
            }}
          >
            Privacy Policy
          </Link>
          <Link
            href="/analytics"
            sx={{
              color: 'inherit',
              textDecoration: 'none',
              cursor: 'pointer',
              '&:hover': { textDecoration: 'underline', color: 'secondary.main' },
            }}
          >
            Analytics
          </Link>
        </Typography>
      </Box>
    </Box>
  );
};

export default Footer;
