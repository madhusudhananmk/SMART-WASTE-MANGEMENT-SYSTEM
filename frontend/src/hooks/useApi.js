import { useState, useEffect, useCallback } from 'react';

export function useApi(apiCall, dependencies = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refetch = useCallback(() => {
    setLoading(true);
    setError(null);
    apiCall()
      .then((res) => setData(res.data.data))
      .catch((err) => setError(err.response?.data?.error || 'Request failed'))
      .finally(() => setLoading(false));
  }, dependencies);

  useEffect(() => { refetch(); }, [refetch]);

  return { data, loading, error, refetch };
}
