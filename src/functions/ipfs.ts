import axios from 'axios';
const gateway = import.meta.env.VITE_PUBLIC_GATEWAY_URL || 'https://ipfs.io/ipfs/';

// Utility function to fetch JSON data from IPFS
export const fetchIPFSJson = async (ipfsUri?: string) => {
  if (!ipfsUri) return null;
  const url = `${gateway}${ipfsUri.split('://')[1]}`;
  try {
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    console.error('Failed to fetch IPFS data:', error);
    return null;
  }
};

export const handleUnpin = async (metadataURI: string) => {
  try {
    const currentMetadata: string = metadataURI;
    if (!currentMetadata || currentMetadata === '') return;
    const cid = getCIDFromURI(currentMetadata);
    if (!cid || cid === '') {
      console.error('Error unpinning metadata: Invalid CID');
      return;
    }
    console.log('Unpinning metadata:', JSON.stringify({ cid }));
    const response = await fetch('/.netlify/functions/unpinFromPinata', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ipfsHash: cid }),
    });

    const result = await response.json();
    if (response.ok) {
      console.log('Unpinned metadata:', result);
    } else {
      console.error('Error unpinning metadata:', result);
    }
  } catch (error) {
    console.error('Error unpinning metadata:', error);
  }
};

export const getCIDFromURI = (uri: string): string => {
  if (uri.startsWith('ipfs://')) {
    return uri.split('ipfs://')[1];
  }
  return '';
};
