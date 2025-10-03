import { Stack, SxProps } from '@mui/material';
import { IconButton } from '@mui/material';
import { LanguageOutlined, X, Telegram } from '@mui/icons-material';
import { PremierMetadata } from '@/hooks/Premier/useGetPremierMetadata';
import { DiscordIcon } from '@/config/svgIcons';

interface PremierSocialIconsProps {
  metadata: Partial<PremierMetadata>;
  sx?: SxProps;
}
const PremierSocialIcons = ({ metadata, sx }: PremierSocialIconsProps) => {
  return (
    <Stack direction="row" alignItems="center" spacing={2} sx={sx}>
      {metadata?.projectUrl && (
        <IconButton
          component="a"
          href={metadata?.projectUrl?.startsWith('http') ? metadata.projectUrl : `https://${metadata?.projectUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ padding: 0 }}
          onClick={(e) => e.stopPropagation()} // Prevent navigation from propagating
        >
          <LanguageOutlined sx={{ '&:hover': { color: 'secondary.main' }, color: 'text.primary' }} />
        </IconButton>
      )}
      {metadata?.x && (
        <IconButton
          component="a"
          href={metadata?.x?.startsWith('http') ? metadata.x : `https://${metadata?.x}`}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ padding: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <X sx={{ '&:hover': { color: 'secondary.main' }, color: 'text.primary' }} />
        </IconButton>
      )}
      {metadata?.telegram && (
        <IconButton
          component="a"
          href={metadata?.telegram?.startsWith('http') ? metadata.telegram : `https://${metadata?.telegram}`}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ padding: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <Telegram sx={{ '&:hover': { color: 'secondary.main' }, color: 'text.primary' }} />
        </IconButton>
      )}
      {metadata?.discord && (
        <IconButton
          component="a"
          href={metadata?.discord?.startsWith('http') ? metadata.discord : `https://${metadata?.discord}`}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ padding: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <DiscordIcon sx={{ '&:hover': { color: 'secondary.main' }, color: 'text.primary' }} />
        </IconButton>
      )}
    </Stack>
  );
};

export default PremierSocialIcons;
