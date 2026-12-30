import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCart } from '../context/cartContext';
import { useApi } from '../lib/useApi';

export default function PaymentResult() {
  const { txRef } = useParams();
  const { data, error, loading } = useApi(`/api/orders/${encodeURIComponent(txRef)}/status`);
  const { clear } = useCart();
  const paid = data?.status === 'paid';

  useEffect(() => {
    if (paid && sessionStorage.getItem('pendingOrder') === txRef) {
      sessionStorage.removeItem('pendingOrder');
      clear();
    }
  }, [paid, txRef, clear]);

  return (
    <main className="mx-auto max-w-lg p-4 text-center sm:py-10">
      <h1 className="text-3xl font-bold">
        {loading ? 'Checking payment...' : paid ? 'Thank you! Payment received.' : 'Payment not confirmed'}
      </h1>
      {error && <p role="alert" className="mt-3">{error}</p>}
      {data && !paid && (
        <button className="mt-4 min-h-11 underline" onClick={() => window.location.reload()}>
          Check again
        </button>
      )}
      <p className="mt-4 text-sm break-all">Order reference: {txRef}</p>
      <Link to="/" className="mt-4 inline-block py-3 underline">Back to shop</Link>
    </main>
  );
}