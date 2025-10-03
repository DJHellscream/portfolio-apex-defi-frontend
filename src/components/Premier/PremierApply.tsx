import { isValidEmail, isValidTelegramURL, isValidTwitterURL, isValidURL, isValidXURL } from '@/functions/helpers';
import { Button, CardContent, Checkbox, Stack, Typography, useTheme } from '@mui/material';

import { Card, FormControlLabel } from '@mui/material';

import { TextField } from '@mui/material';
import axios from 'axios';
import { useState } from 'react';
import { toast } from 'react-toastify';

const PremierApply = () => {
  const theme = useTheme();
  const primaryColor = theme.palette.primary.main;
  const secondaryColor = theme.palette.secondary.main;
  const [formData, setFormData] = useState({
    projectName: '',
    projectURL: '',
    projectX: '',
    email: '',
    telegramContact: '',
    yourName: '',
    projectDescription: '',
    pitchDeckLink: '',
    avaxAmount: '',
    hasToken: false,
    tokenUtility: '',
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const premierApplication = {
      projectName: formData.projectName,
      projectUrl: formData.projectURL,
      x: formData.projectX,
      email: formData.email,
      telegram: formData.telegramContact,
      name: formData.yourName,
      pitchDeckUrl: formData.pitchDeckLink,
      projectDescription: formData.projectDescription,
      amountToRaise: Number(formData.avaxAmount),
      hasToken: formData.hasToken,
      tokenomics: formData.tokenUtility,
    };

    try {
      await axios.post('/.netlify/functions/uploadPremierApplication', premierApplication, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      toast.success('Application submitted successfully. We will get back to you soon.', {
        position: 'bottom-center',
        closeOnClick: true,
        autoClose: false,
        draggable: true,
      });

      clearForm();
    } catch (error) {
      console.error('Error submitting application:', error);
      toast.error('Error submitting application');
    }
  };

  function clearForm() {
    setFormData({
      projectName: '',
      projectURL: '',
      projectX: '',
      email: '',
      telegramContact: '',
      yourName: '',
      projectDescription: '',
      pitchDeckLink: '',
      avaxAmount: '',
      hasToken: false,
      tokenUtility: '',
    });
  }

  const submitDisabled =
    !formData.projectName ||
    !formData.projectURL ||
    !formData.email ||
    !formData.yourName ||
    !formData.pitchDeckLink ||
    !formData.projectDescription ||
    !formData.avaxAmount ||
    !formData.tokenUtility ||
    (formData.avaxAmount.length > 0 && Number(formData.avaxAmount) <= 0);

  return (
    <Stack direction="column" spacing={2} justifyContent="center" alignItems="center">
      <Typography
        textAlign="center"
        fontSize="48px"
        fontWeight="600"
        sx={{
          background: `linear-gradient(90deg, ${primaryColor}, #8e44ad, ${secondaryColor})`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          display: 'inline-block',
        }}
      >
        Apply for Apex Premier
      </Typography>
      <Card sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
        <CardContent sx={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
          <form onSubmit={handleSubmit}>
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
              label="Project URL"
              placeholder="https://yourproject.com"
              value={formData.projectURL}
              onChange={(event) => setFormData({ ...formData, projectURL: event.target.value })}
              fullWidth
              margin="normal"
              error={!isValidURL(formData.projectURL) && formData.projectURL !== ''}
              helperText={!isValidURL(formData.projectURL) && formData.projectURL !== '' ? 'Invalid URL format' : ''}
            />

            <TextField
              variant="filled"
              name="projectX"
              label="Project X"
              value={formData.projectX}
              onChange={(event) => setFormData({ ...formData, projectX: event.target.value })}
              fullWidth
              margin="normal"
              error={
                !isValidXURL(formData.projectX) && !isValidTwitterURL(formData.projectX) && formData.projectX !== ''
              }
              helperText={
                !isValidXURL(formData.projectX) && !isValidTwitterURL(formData.projectX) && formData.projectX !== ''
                  ? 'Invalid URL format'
                  : ''
              }
            />
            <TextField
              type="email"
              variant="filled"
              name="email"
              label="Email"
              placeholder="yourname@yourproject.com"
              value={formData.email}
              onChange={(event) => setFormData({ ...formData, email: event.target.value })}
              fullWidth
              margin="normal"
              error={!isValidEmail(formData.email) && formData.email !== ''}
              helperText={!isValidEmail(formData.email) && formData.email !== '' ? 'Invalid email format' : ''}
            />
            <TextField
              type="text"
              variant="filled"
              name="telegramContact"
              label="Telegram Contact"
              placeholder="https://t.me/username, @username, username"
              value={formData.telegramContact}
              onChange={(event) => setFormData({ ...formData, telegramContact: event.target.value })}
              fullWidth
              margin="normal"
              error={
                formData.telegramContact !== '' &&
                !(
                  formData.telegramContact.startsWith('@') ||
                  isValidTelegramURL(formData.telegramContact) ||
                  /^[A-Za-z0-9_]+$/.test(formData.telegramContact)
                )
              }
              helperText={
                formData.telegramContact !== '' &&
                !(
                  formData.telegramContact.startsWith('@') ||
                  isValidTelegramURL(formData.telegramContact) ||
                  /^[A-Za-z0-9_]+$/.test(formData.telegramContact)
                )
                  ? 'Invalid Telegram contact format'
                  : ''
              }
            />
            <TextField
              type="text"
              variant="filled"
              name="yourName"
              label="Your Name"
              placeholder="e.g. Apexius Maximus"
              value={formData.yourName}
              onChange={(event) => setFormData({ ...formData, yourName: event.target.value })}
              fullWidth
              margin="normal"
            />
            <TextField
              variant="filled"
              name="pitchDeckLink"
              label="Link to Pitch Deck"
              placeholder="https://yourproject.com/pitchdeck"
              value={formData.pitchDeckLink}
              onChange={(event) => setFormData({ ...formData, pitchDeckLink: event.target.value })}
              fullWidth
              margin="normal"
              error={!isValidURL(formData.pitchDeckLink) && formData.pitchDeckLink !== ''}
              helperText={
                !isValidURL(formData.pitchDeckLink) && formData.pitchDeckLink !== '' ? 'Invalid URL format' : ''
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
            <TextField
              type="number"
              variant="filled"
              name="avaxAmount"
              label="How much Avax are you wanting to raise?"
              placeholder="e.g. 1000"
              value={formData.avaxAmount}
              onChange={(event) => setFormData({ ...formData, avaxAmount: event.target.value })}
              fullWidth
              margin="normal"
              error={formData.avaxAmount.length > 0 && Number(formData.avaxAmount) <= 0}
              helperText={formData.avaxAmount.length > 0 && Number(formData.avaxAmount) <= 0 ? 'Invalid amount' : ''}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.hasToken}
                  onChange={(event) => setFormData({ ...formData, hasToken: event.target.checked })}
                  color="primary"
                  inputProps={{ 'aria-label': 'secondary checkbox' }}
                />
              }
              label="Already have a token?"
            />
            <TextField
              type="text"
              variant="filled"
              name="tokenUtility"
              label="Please describe your token's utility and tokenomics"
              placeholder="e.g. The token is a governance token for the project and will be used to vote on the direction of the project."
              value={formData.tokenUtility}
              onChange={(event) => setFormData({ ...formData, tokenUtility: event.target.value })}
              fullWidth
              margin="normal"
              multiline
              rows={4}
              spellCheck={true}
            />
            <Button type="submit" variant="premier" fullWidth sx={{ mt: 2 }} disabled={submitDisabled}>
              Submit
            </Button>
          </form>
        </CardContent>
      </Card>
    </Stack>
  );
};

export default PremierApply;
