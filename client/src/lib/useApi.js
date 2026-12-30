import { useEffect, useState } from 'react';

export function useApi(url) {
  const [result, setResult] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(res.status === 404 ? 'Not found' : 'Something went wrong');
        return res.json();
      })
      .then((data) => setResult({ url, data }))
      .catch((error) => {
        if (error.name !== 'AbortError') setResult({ url, error: error.message });
      });
    return () => controller.abort();
  }, [url]);

  const current = result.url === url ? result : {};
  return { data: current.data, error: current.error, loading: result.url !== url };
}