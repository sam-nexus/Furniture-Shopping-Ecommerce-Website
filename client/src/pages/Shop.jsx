import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import HeartButton from '../components/HeartButton';
import Photo from '../components/Photo';
import { money } from '../lib/format';
import { useApi } from '../lib/useApi';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? '';
  const search = params.get('search') ?? '';

  const categories = useApi('/api/categories');
  const products = useApi(`/api/products?${new URLSearchParams({ category, search })}`);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-10">
      <h1 className="text-3xl font-bold sm:text-4xl">Furniture for better workdays</h1>

      <label className="mt-5 flex max-w-sm items-center gap-2 rounded-full border border-[#ddd3c9] px-4">
        <Search size={20} />
        <input
          className="min-h-11 w-full bg-transparent outline-none"
          aria-label="Search products"
          placeholder="Search furniture..."
          maxLength={80}
          value={search}
          onChange={(e) => update('search', e.target.value)}
        />
      </label>

      <div className="my-5 flex flex-wrap gap-2">
        {[{ id: 0, name: 'All', slug: '' }, ...(categories.data ?? [])].map((c) => (
          <button
            key={c.id}
            aria-pressed={category === c.slug}
            onClick={() => update('category', c.slug)}
            className="min-h-11 rounded-full border border-[#ddd3c9] px-5 aria-pressed:bg-brand aria-pressed:text-white dark:aria-pressed:bg-tan dark:aria-pressed:text-brand"
          >
            {c.name}
          </button>
        ))}
      </div>

      {products.loading && <p>Loading products...</p>}
      {products.error && <p role="alert">{products.error}</p>}
      {products.data?.length === 0 && <p>No products found.</p>}

      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {products.data?.map((p) => (
          <div key={p.id} className="relative">
            <Link to={`/product/${p.slug}`} className="block h-full rounded-2xl bg-white p-3 text-brand">
              <Photo variant={p.product_variants[0]} alt={p.name} />
              <h2 className="mt-3 font-bold">{p.name}</h2>
              {p.product_variants.length > 0 && (
                <p>{money(Math.min(...p.product_variants.map((v) => v.price)))}</p>
              )}
            </Link>
            <HeartButton productId={p.id} name={p.name} className="absolute top-5 right-5" />
          </div>
        ))}
      </div>
    </main>
  );
}