import { useQuery } from '@tanstack/react-query';
import { UseQueryResult } from '@tanstack/react-query';

export interface FeaturedPremier {
  name: string;
  address: string;
  notes: string;
}

interface FeaturedPremiersResponse {
  featuredPremiers: FeaturedPremier[];
}

interface UseFeaturedPremiersReturn {
  featuredPremiers: FeaturedPremier[];
  isLoading: boolean;
  error: Error | null;
}

const useFeaturedPremiers = (): UseFeaturedPremiersReturn => {
  const query: UseQueryResult<FeaturedPremiersResponse, Error> = useQuery({
    queryKey: ['featuredPremiers'],
    queryFn: () =>
      fetch(
        'https://raw.githubusercontent.com/DJHellscream/apex-featured-premiers/refs/heads/main/premierFeatureList.json',
      ).then((res) => res.json()),
  });

  return {
    featuredPremiers: query.data?.featuredPremiers ?? [],
    isLoading: query.isLoading,
    error: query.error,
  };
};

export default useFeaturedPremiers;
