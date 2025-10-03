import { PremierInfo, ThirdwebTransactionData } from '@/config/types';
import {
  Typography,
  Card,
  CardContent,
  Stack,
  Button,
  TextField,
  Alert,
  Box,
  Chip,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import { ChangeEvent, useCallback, useState } from 'react';
import { Address, isAddress } from 'viem';
import { Upload, ContentPaste, Clear, Cancel } from '@mui/icons-material';
import CustomTransactionButton from '@/components/Custom/CustomTransactionButton';
import { client } from '@/client';
import { PREMIER_ABI } from '@/config/abi/premier';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { useTheme } from '@mui/material';
import useGetWhitelistPhaseAddresses from '@/hooks/Premier/useGetWhitelistPhaseAddresses';

interface PremierManageWhitelistProps {
  premierInfo: PremierInfo;
  refetchPremierInfo: () => void;
}

interface ValidationResult {
  validAddresses: string[];
  invalidAddresses: string[];
  duplicates: string[];
}

const PremierManageWhitelist = ({ premierInfo, refetchPremierInfo }: PremierManageWhitelistProps) => {
  const theme = useTheme();
  const account = useActiveWalletContext();
  const [addresses, setAddresses] = useState<string[]>([]);
  const [inputText, setInputText] = useState('');
  const [validation, setValidation] = useState<ValidationResult>({
    validAddresses: [],
    invalidAddresses: [],
    duplicates: [],
  });
  const [isRemoveMode, setIsRemoveMode] = useState(false);
  const [whitelistPhaseAddresses, isGetWhitelistedAddressesLoading, , refetchWhitelistPhaseAddresses] =
    useGetWhitelistPhaseAddresses(premierInfo.premierAddress as Address);

  const validateAddresses = useCallback((newAddresses: string[]): ValidationResult => {
    const result: ValidationResult = {
      validAddresses: [],
      invalidAddresses: [],
      duplicates: [],
    };

    const seen = new Set<string>();

    newAddresses.forEach((address) => {
      // Clean the address
      const cleanAddress = address.trim().toLowerCase();

      // Skip empty strings
      if (!cleanAddress) return;

      // Check for duplicates
      if (seen.has(cleanAddress)) {
        result.duplicates.push(cleanAddress);
        return;
      }

      // Validate address format
      if (isAddress(cleanAddress)) {
        seen.add(cleanAddress);
        result.validAddresses.push(cleanAddress);
      } else {
        result.invalidAddresses.push(cleanAddress);
      }
    });

    return result;
  }, []);

  const processAddresses = useCallback(
    (input: string) => {
      if (!input.trim()) {
        setValidation({
          validAddresses: [],
          invalidAddresses: [],
          duplicates: [],
        });
        setAddresses([]);
        return;
      }

      // Split by newline and comma, and filter out empty strings
      const addressArray = input
        .split(/[\n,]/)
        .map((addr) => addr.trim())
        .filter(Boolean);

      const validationResult = validateAddresses(addressArray);
      setValidation(validationResult);
      setAddresses(validationResult.validAddresses);
    },
    [validateAddresses],
  );

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        let addresses: string[];

        // Try parsing as JSON first
        try {
          const jsonData = JSON.parse(content);
          // Handle both array and object formats
          addresses = Array.isArray(jsonData)
            ? jsonData
            : typeof jsonData === 'object'
              ? Object.values(jsonData).flat()
              : [jsonData];
        } catch {
          // If not JSON, treat as text
          addresses = content
            .split(/[\n,]/)
            .map((addr) => addr.trim())
            .filter(Boolean);
        }

        // Reset the file input
        event.target.value = '';
        processAddresses(addresses.join('\n'));
      } catch (error) {
        console.error('Error processing file:', error);
      }
    };
    reader.readAsText(file);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setInputText(text);
      processAddresses(text);
    } catch (error) {
      console.error('Failed to read clipboard:', error);
    }
  };

  const clearAll = () => {
    setAddresses([]);
    setInputText('');
    // Reset file input if we have a reference to it
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
    setValidation({
      validAddresses: [],
      invalidAddresses: [],
      duplicates: [],
    });
  };

  const removeAddress = (addressToRemove: string) => {
    const newAddresses = validation.validAddresses.filter((addr) => addr !== addressToRemove);
    setAddresses(newAddresses);
    setValidation((prev) => ({
      ...prev,
      validAddresses: newAddresses,
    }));

    // Update the input text to reflect the removal
    const newInputText = newAddresses.join('\n');
    setInputText(newInputText);
  };

  const onTransactionConfirmed = () => {
    refetchPremierInfo();
    refetchWhitelistPhaseAddresses();
    clearAll();
    setIsRemoveMode(false);
  };

  const getAddWhitelistData = async (): Promise<ThirdwebTransactionData> => {
    console.log('addresses', addresses);
    return {
      address: premierInfo.premierAddress as Address,
      abi: PREMIER_ABI,
      chain: account.chain,
      method: isRemoveMode ? 'removeWhitelistedAddresses' : 'addWhitelistedAddresses',
      params: [addresses],
      preparingMessage: isRemoveMode
        ? 'Preparing to remove addresses from whitelist...'
        : 'Preparing to add addresses to whitelist...',
      pendingMessage: isRemoveMode ? 'Removing addresses from whitelist...' : 'Adding addresses to whitelist...',
      successMessage: isRemoveMode
        ? 'Addresses removed from whitelist successfully!'
        : 'Addresses added to whitelist successfully!',
    };
  };

  const CurrentWhitelistSection = () => (
    <Box>
      <Typography variant="subtitle2" gutterBottom>
        Current Whitelist: {whitelistPhaseAddresses.length} addresses
      </Typography>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1,
          maxHeight: '150px',
          overflowY: 'auto',
          padding: 1,
          backgroundColor: theme.palette.background.paper,
          borderRadius: 1,
          border: `1px solid ${theme.palette.divider}`,
          '&::-webkit-scrollbar': {
            width: '8px',
          },
          '&::-webkit-scrollbar-track': {
            background: '#f1f1f1',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#888',
            borderRadius: '4px',
          },
        }}
      >
        {whitelistPhaseAddresses.map((addr) => (
          <Chip
            key={addr}
            label={addr}
            size="small"
            sx={{
              backgroundColor: theme.palette.background.default,
              '&:hover': {
                backgroundColor: theme.palette.action.hover,
              },
            }}
          />
        ))}
        {whitelistPhaseAddresses.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>
            No addresses currently whitelisted
          </Typography>
        )}
      </Box>
    </Box>
  );

  return (
    <Card sx={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, '&:hover': { boxShadow: 'none' } }}>
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="h6">Manage Whitelist</Typography>

          {/* Current Whitelist Display */}
          <CurrentWhitelistSection />

          {/* Upload and Paste Controls */}
          <Stack direction="row" spacing={2}>
            <Button variant="premier" component="label" startIcon={<Upload />}>
              Upload File
              <input type="file" hidden accept=".json,.txt" onChange={handleFileUpload} />
            </Button>
            <Button variant="premier" startIcon={<ContentPaste />} onClick={handlePaste}>
              Paste
            </Button>
            <Button variant="premier" startIcon={<Clear />} onClick={clearAll} color="error">
              Clear All
            </Button>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            <FormControlLabel
              control={
                <Checkbox checked={isRemoveMode} onChange={(e) => setIsRemoveMode(e.target.checked)} color="error" />
              }
              label={<Typography color={isRemoveMode ? 'error' : 'inherit'}>Remove Mode</Typography>}
            />
            <Typography variant="caption" color="text.secondary" lineHeight={1}>
              This will remove the uploaded addresses from the whitelist.
            </Typography>
          </Stack>

          {/* Input TextField */}
          <TextField
            multiline
            rows={4}
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              processAddresses(e.target.value);
            }}
            placeholder="Enter addresses (separated by newlines or commas)"
            fullWidth
          />

          {/* Validation Results */}
          <Stack spacing={1}>
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Valid Addresses: {validation.validAddresses.length}
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 1,
                  maxHeight: '200px',
                  overflowY: 'auto',
                  padding: 1,
                  '&::-webkit-scrollbar': {
                    width: '8px',
                  },
                  '&::-webkit-scrollbar-track': {
                    background: '#f1f1f1',
                  },
                  '&::-webkit-scrollbar-thumb': {
                    background: '#888',
                    borderRadius: '4px',
                  },
                }}
              >
                {validation.validAddresses.map((addr) => (
                  <Chip
                    key={addr}
                    label={addr}
                    size="small"
                    onDelete={() => removeAddress(addr)}
                    deleteIcon={<Cancel fontSize="small" />}
                    sx={{
                      '&:hover': {
                        backgroundColor: theme.palette.action.hover,
                      },
                      '& .MuiChip-deleteIcon': {
                        color: theme.palette.text.secondary,
                        '&:hover': {
                          color: theme.palette.error.main,
                        },
                      },
                    }}
                  />
                ))}
              </Box>
            </Box>

            {validation.invalidAddresses.length > 0 && (
              <Alert severity="error">
                <Typography variant="subtitle2">Invalid Addresses ({validation.invalidAddresses.length}):</Typography>
                <Box
                  sx={{
                    maxHeight: '100px',
                    overflowY: 'auto',
                    '&::-webkit-scrollbar': {
                      width: '8px',
                    },
                    '&::-webkit-scrollbar-track': {
                      background: '#f1f1f1',
                    },
                    '&::-webkit-scrollbar-thumb': {
                      background: '#888',
                      borderRadius: '4px',
                    },
                  }}
                >
                  {validation.invalidAddresses.join(', ')}
                </Box>
              </Alert>
            )}

            {validation.duplicates.length > 0 && (
              <Alert severity="warning">
                <Typography variant="subtitle2">Duplicate Addresses ({validation.duplicates.length}):</Typography>
                <Box
                  sx={{
                    maxHeight: '100px',
                    overflowY: 'auto',
                    '&::-webkit-scrollbar': {
                      width: '8px',
                    },
                    '&::-webkit-scrollbar-track': {
                      background: '#f1f1f1',
                    },
                    '&::-webkit-scrollbar-thumb': {
                      background: '#888',
                      borderRadius: '4px',
                    },
                  }}
                >
                  {validation.duplicates.join(', ')}
                </Box>
              </Alert>
            )}
          </Stack>

          {/* Submit Button */}
          {validation.validAddresses.length > 0 && (
            <CustomTransactionButton
              client={client}
              getTransactionData={getAddWhitelistData}
              buttonLabel={
                isRemoveMode
                  ? `Remove ${validation.validAddresses.length} Addresses from Whitelist`
                  : `Add ${validation.validAddresses.length} Addresses to Whitelist`
              }
              onTransactionConfirmed={onTransactionConfirmed}
              disabled={validation.validAddresses.length === 0}
              className="custom-transaction-button-premier"
            />
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default PremierManageWhitelist;
