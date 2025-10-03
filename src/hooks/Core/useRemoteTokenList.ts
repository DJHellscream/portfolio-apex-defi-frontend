import { ApexToken } from '@/components/TradeV2/types';
import { useEffect, useState } from 'react';

export function useRemoteTokenList(url?: string) {
  const [tokenList, setTokenList] = useState<ApexToken[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Use env var as default if url not provided
  const fetchUrl = url || import.meta.env.VITE_APEX_TOKEN_LIST_URL;

  useEffect(() => {
    setLoading(true);
    fetch(fetchUrl)
      .then((res) => res.json())
      .then(setTokenList)
      .catch((e) => setError(e))
      .finally(() => setLoading(false));
  }, [fetchUrl]);

  return { tokenList, loading, error };
}
