import { useState, useEffect } from 'react';
import { Address } from 'viem';
import useGetMetadataURI from '@/hooks/Core/useGetMetadataURI';
import { getLogoFromTokenList } from '@/functions/getLogoFromTokenList';
import { fetchIPFSJson } from '@/functions/ipfs';
import { useRemoteTokenList } from '@/hooks/Core/useRemoteTokenList';

const gateway = import.meta.env.VITE_PUBLIC_GATEWAY_URL || 'https://ipfs.io/ipfs/';

const useGetTokenLogoUrl = (tokenAddress: Address, url?: string): string | undefined => {
  const { tokenList: apexTokenList } = useRemoteTokenList();
  const [logoUrl, setLogoUrl] = useState<string | undefined>(getLogoFromTokenList(tokenAddress, apexTokenList ?? []));
  const [metadataUri] = useGetMetadataURI(url ? undefined : tokenAddress);

  useEffect(() => {
    const loadMetadata = async () => {
      if (!metadataUri && !url) {
        setLogoUrl(getLogoFromTokenList(tokenAddress, apexTokenList ?? [])); // Fallback to token list
        return;
      }

      if (url) {
        setLogoUrl(url);
        return;
      }

      try {
        const metadata = await fetchIPFSJson(metadataUri);
        if (metadata?.logo) {
          const logoIPFSPath = metadata.logo.split('://')[1];
          const newLogoUrl = `${gateway}${logoIPFSPath}?`;
          setLogoUrl(newLogoUrl);
        } else {
          setLogoUrl(getLogoFromTokenList(tokenAddress, apexTokenList ?? []));
        }
      } catch (error) {
        console.error('Error fetching metadata:', error);
        setLogoUrl(getLogoFromTokenList(tokenAddress, apexTokenList ?? []));
      }
    };

    loadMetadata();
  }, [tokenAddress, metadataUri, url, apexTokenList]);

  return logoUrl;
};

export default useGetTokenLogoUrl;
