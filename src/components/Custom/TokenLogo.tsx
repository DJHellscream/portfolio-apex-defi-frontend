import React, { useState, useEffect, useMemo } from 'react';
import { Address } from 'viem';
import useGetMetadataURI from '@/hooks/Core/useGetMetadataURI';
import { getLogoFromTokenList } from '@/functions/getLogoFromTokenList';
import { fetchIPFSJson } from '@/functions/ipfs';
import { ZERO_ADDRESS } from 'thirdweb';
import { useRemoteTokenList } from '@/hooks/Core/useRemoteTokenList';

const gateway = import.meta.env.VITE_PUBLIC_GATEWAY_URL || 'https://ipfs.io/ipfs/';

interface TokenLogoProps {
  tokenAddress?: Address;
  metadataUri?: string;
  alt: string;
  style?: React.CSSProperties;
  url?: string;
}

/**
 * Converts an IPFS URI to a gateway URL
 */
const convertIpfsUrl = (ipfsUrl: string): string => {
  return ipfsUrl.startsWith('ipfs://') ? `${gateway}${ipfsUrl.split('://')[1]}` : ipfsUrl;
};

const TokenLogo: React.FC<TokenLogoProps> = ({ tokenAddress, metadataUri, alt, style, url }) => {
  // Fetch the latest token list from remote
  const { tokenList: apexTokenList } = useRemoteTokenList();

  // Get fallback logo from token list (use empty array if not loaded yet)
  const fallbackLogo = useMemo(
    () => getLogoFromTokenList(tokenAddress ?? ZERO_ADDRESS, apexTokenList ?? []),
    [tokenAddress, apexTokenList],
  );

  // Initialize with fallback or placeholder
  const [logoUrl, setLogoUrl] = useState(url || fallbackLogo);

  // Only fetch metadata URI if needed
  const shouldFetchMetadata = !url && !metadataUri && !!tokenAddress;
  const [fetchedMetadataUri] = useGetMetadataURI(shouldFetchMetadata ? tokenAddress : undefined);

  useEffect(() => {
    const loadMetadata = async () => {
      // Direct URL has highest priority
      if (url) {
        setLogoUrl(url);
        return;
      }

      // Next priority: Metadata URI (either passed in or fetched)
      const uriToUse = metadataUri || fetchedMetadataUri;

      if (uriToUse) {
        try {
          const metadata = await fetchIPFSJson(uriToUse);
          if (metadata?.logo) {
            setLogoUrl(convertIpfsUrl(metadata.logo));
            return;
          }
        } catch (error) {
          console.error('Error fetching token metadata:', error);
        }
      }

      // Fallback to token list
      if (tokenAddress) {
        setLogoUrl(fallbackLogo);
      }
    };

    loadMetadata();
  }, [tokenAddress, fetchedMetadataUri, metadataUri, url, fallbackLogo]);

  // Ensure we always convert IPFS URLs at render time as well
  const finalLogoUrl = convertIpfsUrl(logoUrl);

  return (
    <img
      src={finalLogoUrl}
      alt={alt || 'Token Logo'}
      style={style ?? { height: '32px', width: '32px', marginRight: '5px' }}
    />
  );
};

export default TokenLogo;
