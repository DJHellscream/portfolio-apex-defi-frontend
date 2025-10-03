import React, { useCallback, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { Paper, Typography, Avatar, Box, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { toast } from 'react-toastify';

const StyledDropzone = ({
  onFileAccepted,
  text,
  currentLogo,
}: {
  onFileAccepted: (file: File | null) => void;
  text: string;
  currentLogo: string | null;
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentLogo);

  useEffect(() => {
    setPreviewUrl(currentLogo);
  }, [currentLogo]);

  const resizeImage = (
    image: HTMLImageElement,
    maxWidth: number,
    maxHeight: number,
    fileType: string,
  ): Promise<string> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      if (ctx) {
        const widthRatio = maxWidth / image.width;
        const heightRatio = maxHeight / image.height;
        const ratio = Math.min(widthRatio, heightRatio);

        const width = image.width * ratio;
        const height = image.height * ratio;

        canvas.width = width;
        canvas.height = height;

        ctx.drawImage(image, 0, 0, width, height);
        resolve(canvas.toDataURL(fileType));
      } else {
        resolve('');
      }
    });
  };

  // Cleanup blob URL when component unmounts or preview changes
  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith('blob:')) {
        console.log('Revoking URL:', previewUrl);
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      console.log('Dropped file:', file);

      if (!['image/png', 'image/jpeg', 'image/jpg', 'image/gif'].includes(file.type)) {
        toast.error('Only PNG, JPG, and GIF files are accepted.', {
          closeOnClick: true,
          autoClose: false,
          draggable: true,
          position: 'bottom-center',
        });
        onFileAccepted(null);
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();

        if (file.type === 'image/gif') {
          setPreviewUrl(reader.result as string);
          onFileAccepted(file);
          return;
        }

        img.onload = async () => {
          let resizedDataUrl;
          if (text === 'logo') {
            resizedDataUrl = await resizeImage(img, 500, 500, file.type);
          } else {
            resizedDataUrl = await resizeImage(img, 1500, 500, file.type);
          }

          setPreviewUrl(resizedDataUrl);

          // Convert the data URL back to a file-like object
          const blob = await (await fetch(resizedDataUrl)).blob();
          const resizedFile = new File([blob], file.name, { type: file.type });
          onFileAccepted(resizedFile);
        };
        img.onerror = () => {
          alert('Error loading image.');
        };
        img.src = e.target!.result as string;
      };
      reader.readAsDataURL(file);
    },
    [onFileAccepted],
  );

  const clearSelection = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (previewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    onFileAccepted(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.gif'] },
    maxFiles: 1,
  });

  return (
    <Box
      {...getRootProps()}
      sx={{
        marginBottom: 2,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        textAlign: 'center',
      }}
    >
      <input {...getInputProps()} />
      {previewUrl && (
        <IconButton onClick={clearSelection} sx={{ alignSelf: 'end', color: 'grey.500' }}>
          <CloseIcon />
        </IconButton>
      )}
      <Paper
        sx={{
          p: 3,
          background: 'transparent',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
          boxShadow: 'none',
          borderColor: isDragActive ? 'secondary.main' : 'grey.500',
          borderStyle: previewUrl ? 'none' : 'dashed',
          borderWidth: 2,
          cursor: 'pointer',
          height: 150,
          width: text === 'logo' ? 150 : '100%',
          borderRadius: text === 'logo' ? '50%' : '0%',
          position: 'relative', // Necessary for positioning the close button
        }}
      >
        {previewUrl ? (
          <>
            {text === 'logo' ? (
              <Avatar src={previewUrl} alt="Preview" sx={{ width: 150, height: 150 }} />
            ) : (
              <img src={previewUrl} alt="Token Banner" style={{ height: '150px' }} />
            )}
          </>
        ) : (
          <Typography variant="body2" sx={{ textAlign: 'center' }}>
            {`Drag 'n' drop your ${text} here, or click to select your ${text}`}
          </Typography>
        )}
      </Paper>
      <Typography variant="caption" color="textSecondary">
        Only PNG, JPG, and GIF are accepted
      </Typography>
    </Box>
  );
};

export default StyledDropzone;
