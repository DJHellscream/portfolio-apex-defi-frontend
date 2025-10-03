import React, { useEffect, useState } from 'react';
import { Box, Stack, Switch, TextField, Typography } from '@mui/material';
import {
  isValidDiscordURL,
  isValidMetadataURI,
  isValidTelegramURL,
  isValidTwitterURL,
  isValidURL,
  isValidXURL,
} from '@/functions/helpers';
import StyledDropzone from '../Custom/StyledDropzone';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';
import { CustomModal, ModalContent, ThirdwebTransactionData } from '@/config/types';
import { Address } from 'viem';
import { fetchIPFSJson, getCIDFromURI, handleUnpin } from '@/functions/ipfs';
import { bifkn314Abi, burstFactoryAbi } from '@/config/abi';
import axios from 'axios';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import AudioFileUpload from '../Custom/AudioFileUpload';
import useGetTokenNameSymbol from '@/hooks/Core/useGetTokenNameSymbol';

interface EditMetadataModalProps {
  tokenAddress: Address;
  burstFactoryAddress?: Address;
  metadataURI: string;
  open: boolean;
  onClose: () => void;
}

const EditMetadataModal: React.FC<EditMetadataModalProps> = ({
  tokenAddress,
  burstFactoryAddress,
  metadataURI,
  open,
  onClose,
}) => {
  const account = useActiveWalletContext();
  const [website, setWebsite] = useState('');
  const [twitter, setTwitter] = useState('');
  const [telegram, setTelegram] = useState('');
  const [discord, setDiscord] = useState('');
  const [description, setDescription] = useState('');
  const [logo, setLogo] = useState<string>('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [banner, setBanner] = useState<string>('');
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [removeBanner, setRemoveBanner] = useState(false);
  const [audio, setAudio] = useState<any>({});
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [removeAudio, setRemoveAudio] = useState(false);
  const [useManualInput, setUseManualInput] = useState(true);
  const [newMetadataURI, setNewMetadataURI] = useState<string | ''>('');
  const [prevMetadataURI, setPrevMetadataURI] = useState<string | ''>('');
  const [jsonMetadata, setJsonMetadata] = useState<any>({}); // eslint-disable-line @typescript-eslint/no-explicit-any

  const [tokenNameAndSymbol] = useGetTokenNameSymbol(tokenAddress);

  const handleSetMetadataURI = async (): Promise<ThirdwebTransactionData> => {
    // Set metadata URI
    try {
      let uriToSet = newMetadataURI;
      if (useManualInput) {
        const currentMetadata = jsonMetadata;

        if (
          !isValidURL(website) ||
          (!isValidTwitterURL(twitter) && !isValidXURL(twitter)) ||
          !isValidTelegramURL(telegram) ||
          !isValidDiscordURL(discord) ||
          description.length > 250
        ) {
          throw new Error('Please correct the errors before submitting.');
        }
        const formData = new FormData();
        formData.append('name', tokenNameAndSymbol?.name ?? '');
        formData.append('ticker', tokenNameAndSymbol?.symbol ?? '');

        if (logoFile) formData.append('logo', logoFile);
        else {
          if (!removeLogo) formData.append('prevLogo', currentMetadata?.logo ?? '');
          else formData.append('prevLogo', '');
        }
        if (bannerFile) formData.append('banner', bannerFile);
        else {
          if (!removeBanner) formData.append('prevBanner', currentMetadata?.banner ?? '');
          else formData.append('prevBanner', '');
        }

        formData.append('website', website);
        formData.append('x', twitter);
        formData.append('telegram', telegram);
        formData.append('discord', discord);
        formData.append('description', description);

        if (audioFile) formData.append('burstAudio', audioFile);
        else {
          if (!removeAudio) {
            formData.append('prevBurstAudioName', currentMetadata?.burstAudio?.name ?? '');
            formData.append('prevBurstURI', currentMetadata?.burstAudio?.ipfsURI ?? '');
          } else {
            formData.append('prevBurstAudioName', '');
            formData.append('prevBurstURI', '');
          }
        }

        // Upload metadata to IPFS
        const { data } = await axios.post('/.netlify/functions/uploadToIPFS', formData);
        uriToSet = data.url;
        console.log('Metadata uploaded to IPFS:', uriToSet);
      } else {
        if (!newMetadataURI || !isValidMetadataURI(newMetadataURI))
          throw new Error('Please enter a valid metadata URI');
      }

      // if the URI is the same as the current one, don't set it again
      if (uriToSet === metadataURI) throw new Error('Metadata URI is the same as the current one');

      const oldURI = metadataURI;
      console.log('previous metadata URI:', oldURI);

      // Save the previous metadata URI to unpin it later
      // if the transaction is successful
      setPrevMetadataURI(oldURI ?? '');

      // If we're using the BurstFactory, use the burstFactoryAddress and ABI
      if (burstFactoryAddress) {
        return {
          address: burstFactoryAddress,
          abi: burstFactoryAbi,
          chain: account.chain,
          method: 'setMetadataURI',
          params: [tokenAddress, uriToSet],
          preparingMessage: 'Preparing set metadata URI transaction...',
          pendingMessage: 'Setting metadata URI...',
          successMessage: 'Metadata URI set successfully!',
        };
      } else {
        return {
          address: tokenAddress,
          abi: bifkn314Abi,
          chain: account.chain,
          method: 'setMetadataURI',
          params: [uriToSet],
          preparingMessage: 'Preparing set metadata URI transaction...',
          pendingMessage: 'Setting metadata URI...',
          successMessage: 'Metadata URI set successfully!',
        };
      }
    } catch (error) {
      console.error('Error setting metadata URI:', error);
      throw new Error('Error setting metadata URI');
    }
  };

  const handleSetMetadataURIConfirmed = () => {
    handleUnpin(prevMetadataURI)
      .catch(() => console.error('Error unpinning metadata'))
      .finally(() => console.log('Unpinned metadata:', prevMetadataURI));
    onClose();
    clearMetadataForm();
    setNewMetadataURI('');
    setPrevMetadataURI('');
  };

  function clearMetadataForm() {
    setNewMetadataURI('');
    setWebsite('');
    setTwitter('');
    setTelegram('');
    setDiscord('');
    setDescription('');
    setLogoFile(null);
    setLogo('');
    setBannerFile(null);
    setBanner('');
    setAudioFile(null);
    setAudio('');
  }

  useEffect(() => {
    if (metadataURI) {
      fetchIPFSJson(metadataURI).then((data) => {
        if (!data) {
          setWebsite('');
          setTwitter('');
          setTelegram('');
          setDiscord('');
          setLogo('');
          setBanner('');
          setDescription('');
          setAudio('');
          return;
        }
        setJsonMetadata(data);
        setWebsite(data.website ?? '');
        setTwitter(data.x ?? '');
        setTelegram(data.telegram ?? '');
        setDiscord(data.discord ?? '');
        setDescription(data.description ?? '');
        setLogo(data.logo ?? '');
        setBanner(data.banner ?? '');
        setAudio(data.burstAudio ?? '');
      });
    } else {
      clearMetadataForm();
    }
  }, [metadataURI]);

  const getCurrentLogo = () => (logo ? `https://ipfs.io/ipfs/${getCIDFromURI(logo)}` : null);
  const getCurrentBanner = () => (banner ? `https://ipfs.io/ipfs/${getCIDFromURI(banner)}` : null);

  return (
    <CustomModal open={open} onClose={onClose}>
      <ModalContent>
        <Stack direction="column" spacing={1}>
          <Typography variant="h6" gutterBottom>
            Edit Token Information
          </Typography>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography>Manual</Typography>
            <Switch
              checked={!useManualInput}
              onChange={() => setUseManualInput(!useManualInput)}
              inputProps={{ 'aria-label': 'controlled' }}
            />
            <Typography>IPFS URI</Typography>
          </Box>
          {!useManualInput ? (
            <TextField
              placeholder="New Metadata URI"
              fullWidth
              value={newMetadataURI}
              onChange={(e) => setNewMetadataURI(e.target.value)}
              error={!isValidMetadataURI(newMetadataURI) && newMetadataURI !== ''}
              helperText={!isValidMetadataURI(newMetadataURI) && newMetadataURI !== '' ? 'Invalid URI format' : ''}
            />
          ) : (
            <>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <StyledDropzone
                  text="logo"
                  onFileAccepted={(file) => {
                    if (!file) {
                      setRemoveLogo(true);
                    }
                    setLogoFile(file);
                  }}
                  currentLogo={getCurrentLogo()}
                />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <StyledDropzone
                  text="banner"
                  onFileAccepted={(file) => {
                    if (!file) {
                      setRemoveBanner(true);
                    }
                    setBannerFile(file);
                  }}
                  currentLogo={getCurrentBanner()}
                />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <AudioFileUpload
                  onFileUpload={(file: React.SetStateAction<File | null>) => {
                    if (!file) {
                      setRemoveAudio(true);
                    }
                    setAudio(file?.name ?? null);
                    setAudioFile(file);
                  }}
                  storedAudioFile={audio?.name ?? null}
                />
              </Box>
              <TextField
                placeholder="Website"
                fullWidth
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                error={!isValidURL(website) && website !== ''}
                helperText={!isValidURL(website) && website !== '' ? 'Invalid URL format' : ''}
              />
              <TextField
                placeholder="Twitter"
                fullWidth
                value={twitter}
                onChange={(e) => setTwitter(e.target.value)}
                error={!isValidXURL(twitter) && twitter !== ''}
                helperText={!isValidXURL(twitter) && twitter !== '' ? 'Invalid Twitter URL format' : ''}
              />
              <TextField
                placeholder="Telegram"
                fullWidth
                value={telegram}
                onChange={(e) => setTelegram(e.target.value)}
                error={!isValidTelegramURL(telegram) && telegram !== ''}
                helperText={!isValidTelegramURL(telegram) && telegram !== '' ? 'Invalid Telegram URL format' : ''}
              />
              <TextField
                placeholder="Discord"
                fullWidth
                value={discord}
                onChange={(e) => setDiscord(e.target.value)}
                error={!isValidDiscordURL(discord) && discord !== ''}
                helperText={!isValidDiscordURL(discord) && discord !== '' ? 'Invalid Discord URL format' : ''}
              />
              <TextField
                placeholder="Description (Max 250 characters)"
                fullWidth
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                error={description.length > 250}
                helperText={description.length > 250 ? 'Description should be 250 characters or less' : ''}
                multiline
                rows={4}
              />
            </>
          )}
          <CustomTransactionButton
            style={{ marginTop: 8 }}
            client={client}
            getTransactionData={handleSetMetadataURI}
            buttonLabel="Submit"
            onTransactionConfirmed={handleSetMetadataURIConfirmed}
          />
        </Stack>
      </ModalContent>
    </CustomModal>
  );
};

export default EditMetadataModal;
