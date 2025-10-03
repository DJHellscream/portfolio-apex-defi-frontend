import { PremierInfo } from '@/config/types';
import useGetPremierMetadata from '@/hooks/Premier/useGetPremierMetadata';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { useEffect, useState } from 'react';
import {
  Button,
  Box,
  Card,
  CardContent,
  LinearProgress,
  Stack,
  Typography,
  useTheme,
  TextField,
  Checkbox,
  FormControlLabel,
} from '@mui/material';
import axios from 'axios';
import StyledDropzone from '../../Custom/StyledDropzone';
import { isValidDiscordURL, isValidTelegramURL, isValidTwitterURL, isValidXURL } from '@/functions/helpers';
import { isValidURL } from '@/functions/helpers';
import { toast } from 'react-toastify';

interface PremierManageMetadataProps {
  premierInfo: PremierInfo;
}

const PremierManageMetadata = ({ premierInfo }: PremierManageMetadataProps) => {
  const theme = useTheme();
  const account = useActiveWalletContext();
  const activeChainId = account?.chainId;
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [bannerUrl, setBannerUrl] = useState<string>('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [acknowledge, setAcknowledge] = useState<boolean>(false);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [showLoading, setShowLoading] = useState(true);

  const [formData, setFormData] = useState({
    premierAddress: '',
    projectName: '',
    website: '',
    X: '',
    telegram: '',
    discord: '',
    pitchDeckUrl: '',
    projectDescription: '',
    chainId: activeChainId,
  });

  const { metadata, isLoading, error, refetch } = useGetPremierMetadata({
    allowPartial: true,
    premierAddress: premierInfo?.premierAddress,
    chainId: activeChainId,
  });

  useEffect(() => {
    setLogoUrl('');
    setBannerUrl('');
    setAcknowledge(false);
    setFormData({
      premierAddress: premierInfo?.premierAddress || '',
      projectName: '',
      website: '',
      X: '',
      telegram: '',
      discord: '',
      pitchDeckUrl: '',
      projectDescription: '',
      chainId: activeChainId,
    });
  }, [premierInfo, activeChainId]);

  useEffect(() => {
    setFormData({
      premierAddress: premierInfo?.premierAddress || '',
      projectName: metadata.projectName || '',
      website: metadata.projectUrl || '',
      X: metadata.x || '',
      telegram: metadata.telegram || '',
      discord: metadata.discord || '',
      pitchDeckUrl: metadata.pitchDeckUrl || '',
      projectDescription: metadata.projectDescription || '',

      chainId: activeChainId,
    });

    setLogoUrl(metadata.logoUrl || '');
    setBannerUrl(metadata.bannerUrl || '');
    setAcknowledge(false);
  }, [metadata, premierInfo]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isLoading || !metadata || !premierInfo) {
      timer = setTimeout(() => setShowLoading(true), 300);
    } else {
      setShowLoading(false);
    }
    return () => clearTimeout(timer);
  }, [isLoading, metadata, premierInfo]);

  if (error) {
    return (
      <Card sx={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, '&:hover': { boxShadow: 'none' } }}>
        <CardContent>
          <Typography variant="h6" color={theme.palette.error.main}>
            Error loading Premier
          </Typography>
        </CardContent>
      </Card>
    );
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsUpdating(true);

    const premierMetadata = {
      premierAddress: premierInfo.premierAddress,
      chainId: activeChainId,

      projectName: formData.projectName,
      projectUrl: formData.website,
      x: formData.X,
      telegram: formData.telegram,
      discord: formData.discord,
      pitchDeckUrl: formData.pitchDeckUrl,
      projectDescription: formData.projectDescription,
      logo: logoFile,
      banner: bannerFile,
    };

    const submissionData = new FormData();

    submissionData.append('premierAddress', premierMetadata.premierAddress?.toString() || '');
    submissionData.append('chainId', premierMetadata.chainId.toString());

    // Do we have new metadata
    submissionData.append('projectName', premierMetadata.projectName);
    submissionData.append('projectUrl', premierMetadata.projectUrl);
    submissionData.append('x', premierMetadata.x);
    submissionData.append('telegram', premierMetadata.telegram);
    submissionData.append('discord', premierMetadata.discord);
    submissionData.append('pitchDeckUrl', premierMetadata.pitchDeckUrl);
    submissionData.append('projectDescription', premierMetadata.projectDescription);

    // Only append new files if they've been uploaded
    if (logoFile) {
      submissionData.append('logo', logoFile);
    }
    if (bannerFile) {
      submissionData.append('banner', bannerFile);
    }

    try {
      const { data } = await axios.post('/.netlify/functions/uploadPremierMetadata', submissionData);

      setLogoFile(null);
      setBannerFile(null);
      setAcknowledge(false);
      toast.success('Premier metadata updated successfully', { autoClose: 3000, draggable: true });
    } catch (error) {
      toast.error('Error updating metadata, please try again', { autoClose: false, draggable: true });
      console.error('Error updating metadata:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const isMetadataTheSame = () => {
    return (
      formData.projectName === metadata.projectName &&
      formData.website === metadata.projectUrl &&
      formData.X === metadata.x &&
      formData.telegram === metadata.telegram &&
      formData.discord === metadata.discord &&
      formData.pitchDeckUrl === metadata.pitchDeckUrl &&
      formData.projectDescription === metadata.projectDescription
    );
  };

  const haveNewFileUploads = logoFile || bannerFile;

  const submitEnabled = acknowledge && (!isMetadataTheSame() || haveNewFileUploads);

  return (
    <Card sx={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, '&:hover': { boxShadow: 'none' } }}>
      <CardContent>
        {showLoading ? (
          <LinearProgress />
        ) : (
          <Stack direction="column" spacing={1}>
            <Typography variant="h6" gutterBottom>
              Edit Premier Information
            </Typography>
            <form onSubmit={handleSubmit}>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <StyledDropzone
                  text="logo"
                  onFileAccepted={(file) => {
                    setLogoFile(file);
                  }}
                  currentLogo={logoUrl}
                />
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <StyledDropzone
                  text="banner"
                  onFileAccepted={(file) => {
                    setBannerFile(file);
                  }}
                  currentLogo={bannerUrl}
                />
              </Box>
              <TextField
                type="text"
                variant="filled"
                name="projectName"
                label="Project Name"
                placeholder="Your Project Name"
                value={formData.projectName}
                onChange={(event) => setFormData({ ...formData, projectName: event.target.value })}
                fullWidth
                margin="normal"
              />
              <TextField
                variant="filled"
                name="projectURL"
                label="Website"
                placeholder="https://yourproject.com"
                value={formData.website}
                onChange={(event) => setFormData({ ...formData, website: event.target.value })}
                fullWidth
                margin="normal"
                error={!isValidURL(formData.website) && formData.website !== ''}
                helperText={!isValidURL(formData.website) && formData.website !== '' ? 'Invalid URL format' : ''}
              />

              <TextField
                variant="filled"
                name="X"
                label="X"
                value={formData.X}
                onChange={(event) => setFormData({ ...formData, X: event.target.value })}
                fullWidth
                margin="normal"
                error={!isValidXURL(formData.X) && !isValidTwitterURL(formData.X) && formData.X !== ''}
                helperText={
                  !isValidXURL(formData.X) && !isValidTwitterURL(formData.X) && formData.X !== ''
                    ? 'Invalid URL format'
                    : ''
                }
              />
              <TextField
                type="text"
                variant="filled"
                name="telegram"
                label="Telegram"
                placeholder="https://t.me/project"
                value={formData.telegram}
                onChange={(event) => setFormData({ ...formData, telegram: event.target.value })}
                fullWidth
                margin="normal"
                error={formData.telegram !== '' && !isValidTelegramURL(formData.telegram)}
                helperText={
                  formData.telegram !== '' && !isValidTelegramURL(formData.telegram)
                    ? 'Invalid Telegram contact format'
                    : ''
                }
              />
              <TextField
                variant="filled"
                name="discord"
                label="Discord"
                placeholder="https://discord.gg/project"
                value={formData.discord}
                onChange={(event) => setFormData({ ...formData, discord: event.target.value })}
                fullWidth
                margin="normal"
                error={formData.discord !== '' && !isValidDiscordURL(formData.discord)}
                helperText={
                  formData.discord !== '' && !isValidDiscordURL(formData.discord)
                    ? 'Invalid Discord contact format'
                    : ''
                }
              />
              <TextField
                variant="filled"
                name="pitchDeckLink"
                label="Link to Pitch Deck"
                placeholder="https://yourproject.com/pitchdeck"
                value={formData.pitchDeckUrl}
                onChange={(event) => setFormData({ ...formData, pitchDeckUrl: event.target.value })}
                fullWidth
                margin="normal"
                error={!isValidURL(formData.pitchDeckUrl) && formData.pitchDeckUrl !== ''}
                helperText={
                  !isValidURL(formData.pitchDeckUrl) && formData.pitchDeckUrl !== '' ? 'Invalid URL format' : ''
                }
              />

              <TextField
                type="text"
                variant="filled"
                name="projectDescription"
                label="Project Description"
                placeholder="e.g. Apexius Maximus is a project that is building a new token on the Avalanche blockchain. The token is a governance token for the project and will be used to vote on the direction of the project."
                value={formData.projectDescription}
                onChange={(event) => setFormData({ ...formData, projectDescription: event.target.value })}
                fullWidth
                margin="normal"
                multiline
                rows={4}
                spellCheck={true}
              />

              <FormControlLabel
                control={
                  <Checkbox
                    checked={acknowledge}
                    onChange={(event) => setAcknowledge(event.target.checked)}
                    color="primary"
                    inputProps={{ 'aria-label': 'secondary checkbox' }}
                  />
                }
                label="I have verified the information above and it is correct"
              />
              {acknowledge && isMetadataTheSame() && !haveNewFileUploads && (
                <Typography variant="subtitle1" color={theme.palette.error.main}>
                  *The information above is the same, please make changes if needed.
                </Typography>
              )}
              <Button type="submit" variant="premier" fullWidth sx={{ mt: 2 }} disabled={!submitEnabled && !isUpdating}>
                Submit
              </Button>
            </form>
          </Stack>
        )}
      </CardContent>
    </Card>
  );
};

export default PremierManageMetadata;
