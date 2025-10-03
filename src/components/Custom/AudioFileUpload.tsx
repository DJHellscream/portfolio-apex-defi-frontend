import React, { useState } from 'react';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import { SxProps, Theme, Typography } from '@mui/material';
import { AudioFileOutlined, Clear } from '@mui/icons-material';

type AudioFileUploadProps = {
  onFileUpload: (file: File | null) => void;
  storedAudioFile?: any;
  sx?: SxProps<Theme>;
};

const AudioFileUpload: React.FC<AudioFileUploadProps> = ({ onFileUpload, storedAudioFile, sx }) => {
  const [ipfsAudioFile, setIPFSAudioFile] = useState<string | null | undefined>(storedAudioFile);
  const [audioFile, setAudioFile] = useState<File | null>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files ? event.target.files[0] : null;
    if (!file) return;
    setAudioFile(file);
    setIPFSAudioFile(file.name);
    onFileUpload(file);
  };

  const handleClearFile = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    setIPFSAudioFile(null);
    setAudioFile(null);
    onFileUpload(null); // Clear file from parent component
    // Reset the file input element by clearing its value
    const fileInput = document.getElementById('audio-upload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  return (
    <label htmlFor="audio-upload" style={{ width: '100%' }}>
      <Stack
        direction="row"
        alignItems="center"
        sx={{
          border: '1px solid transparent',
          backgroundColor: 'rgb(55, 65, 81, 0.3)',
          borderRadius: '12px',
          '&:hover': {
            border: '1px solid',
            borderColor: 'secondary.main',
            cursor: 'pointer',
          },
        }}
      >
        <IconButton color="primary" aria-label="upload audio" component="label">
          <input id="audio-upload" hidden onChange={handleFileUpload} accept="audio/*,video/*" type="file" />
          <AudioFileOutlined />
        </IconButton>
        <Typography variant="body2" color={'text.secondary'}>
          {audioFile
            ? audioFile.name
            : ipfsAudioFile
              ? ipfsAudioFile
              : 'Upload sound to play on buys and sells (optional)'}
        </Typography>
        {(audioFile || ipfsAudioFile) && (
          <IconButton color="secondary" aria-label="clear file" onClick={handleClearFile}>
            <Clear />
          </IconButton>
        )}
      </Stack>
    </label>
  );
};

export default AudioFileUpload;
