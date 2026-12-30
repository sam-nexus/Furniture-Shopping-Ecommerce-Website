import { Link, Navigate } from 'react-router-dom';
import HeartButton from '../components/HeartButton';
import { useAuth } from '../context/authContext';
import { useWishlist } from '../context/wishlistContext';
import { useApi } from '../lib/useApi';

export default function Wishlist() {
  const { session } = useAuth();
  const { ids } = useWishlist();
  const { data, error, loading } = useApi('/api/products');

  if (session === null) return <Navigate to="/login" replace />;
  const products = data?.filter((p) => ids.includes(p.id)) ?? [];

  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-10">
      <h1 className="text-3xl font-bold">Your wishlist</h1>
      {loading && <p className="mt-4">Loading...</p>}
      {error && <p role="alert" className="mt-4">{error}</p>}
      {data && products.length === 0 && <p className="mt-4">Nothing saved yet.</p>}
      {products.map((p) => (
        <div key={p.id} className="mt-4 flex items-center gap-4 rounded-2xl bg-white p-4 text-brand">
          <Link to={`/product/${p.slug}`} className="mr-auto font-bold">{p.name}</Link>
          <HeartButton productId={p.id} name={p.name} />
        </div>
      ))}
    </main>
  );
}