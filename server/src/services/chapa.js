const BASE = 'https://api.chapa.co/v1';

export function createChapa(secretKey, fetcher = fetch) {
  const call = async (path, options = {}) => {
    const res = await fetcher(`${BASE}${path}`, {
      ...options,
      headers: { Authorization: `Bearer ${secretKey}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15000),
    });
    return { ok: res.ok, body: await res.json() };
  };

  return {
    async initialize(payment) {
      const { ok, body } = await call('/transaction/initialize', {
        method: 'POST',
        body: JSON.stringify(payment),
      });
      if (!ok || body.status !== 'success') {
        throw new Error(`Chapa: ${JSON.stringify(body.message)}`);
      }
      return body.data.checkout_url;
    },

    async verify(txRef) {
      const { ok, body } = await call(`/transaction/verify/${encodeURIComponent(txRef)}`);
      return ok && body.status === 'success' ? body.data : null;
    },
  };
}