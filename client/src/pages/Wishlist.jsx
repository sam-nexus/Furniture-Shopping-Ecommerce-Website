import { Link, Navigate } from 'react-router-dom';
import Photo from '../components/Photo';
import { useAuth } from '../context/authContext';
import { useCart } from '../context/cartContext';
import { useWishlist } from '../context/wishlistContext';
import { toItem } from '../lib/cart';
import { money } from '../lib/format';
import { useApi } from '../lib/useApi';

export default function Wishlist() {
  const { session } = useAuth();
  const { ids, toggle } = useWishlist();
  const { add } = useCart();
  const { data, error, loading } = useApi('/api/products');

  if (session === null) return <Navigate to="/login" replace />;
  const products = data?.filter((p) => ids.includes(p.id)) ?? [];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-10">
      <h1 className="mb-5 text-4xl font-bold">Your wishlist</h1>
      {loading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}
      {data && products.length === 0 && <p>Nothing saved yet. <Link to="/shop" className="underline">Browse products</Link></p>}
      <div className="space-y-3">
        {products.map((p) => {
          const variant = p.product_variants.find((v) => v.stock > 0) ?? p.product_variants[0];
          return (
            <div key={p.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-card p-4.5">
              <Link to={`/product/${p.slug}`} className="w-22"><Photo variant={variant} alt={p.name} /></Link>
              <Link to={`/product/${p.slug}`} className="flex-1 basis-40">
                <b>{p.name}</b>
                {variant && <span className="block text-sm text-muted">{money(variant.price)} · {variant.stock > 0 ? 'In stock' : 'Out of stock'}</span>}
              </Link>
              <button disabled={!variant || variant.stock < 1} onClick={() => add(toItem(p, variant))}
                className="min-h-11 rounded-[10px] bg-btn px-5 text-btnink disabled:opacity-50">Add to cart</button>
              <button className="min-h-11 underline" onClick={() => toggle(p.id)}>Remove</button>
            </div>
          );
        })}
      </div>
    </main>
  );
}