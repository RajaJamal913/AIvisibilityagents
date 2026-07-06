import { useCallback, useEffect, useState } from 'react';
import { listProfiles, ApiError } from '../services/api';
import type { BusinessProfile } from '../types';

export function useProfiles() {
  const [profiles, setProfiles] = useState<BusinessProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await listProfiles();
      setProfiles(data.profiles);
    } catch (err) {
      setError(err as ApiError);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { profiles, isLoading, error, refetch };
}
