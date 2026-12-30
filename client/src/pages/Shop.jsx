import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useApi } from '../lib/useApi';

const chip = 'min-h-11 rounded-full border border-line bg-card px-4.5 aria-pressed:bg-btn aria-pressed:text-btnink';
const price = (p) => Math.min(...p.product_variants.map((v) => Number(v.price)));

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? '';
  const search = params.get('search') ?? '';
  const sort = params.get('sort') ?? 'new';
  const [colours, setColours] = useState([]);
  const [inStock, setInStock] = useState(false);
  const [max, setMax] = useState(null);

  const categories = useApi('/api/categories');
  const products = useApi(`/api/products?${new URLSearchParams({ category, search })}`);

  const all = products.data ?? [];
  const colourList = [...new Set(all.flatMap((p) => p.product_variants.map((v) => v.colour)))];
  const highest = Math.ceil(Math.max(0, ...all.flatMap((p) => p.product_variants.map((v) => Number(v.price)))));
  const limit = max ?? highest;

  const shown = all.filter((p) =>
    p.product_variants.some(
      (v) =>
        (!colours.length || colours.includes(v.colour)) &&
        (!inStock || v.stock > 0) &&
        Number(v.price) <= limit,
    ),
  );
  if (sort === 'low') shown.sort((a, b) => price(a) - price(b));
  if (sort === 'high') shown.sort((a, b) => price(b) - price(a));

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setMax(null);
    setParams(next, { replace: true });
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-10">
      <h1 className="text-3xl font-bold sm:text-4xl">Furniture for better workdays</h1>
      <p className="mt-1.5 mb-5 text-muted">Desks, chairs and storage for home and office.</p>

      <div className="mb-6 flex flex-wrap justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {[{ id: 0, name: 'All', slug: '' }, ...(categories.data ?? [])].map((c) => (
            <button key={c.id} className={chip} aria-pressed={category === c.slug} onClick={() => update('category', c.slug)}>
              {c.name}
            </button>
          ))}
        </div>
        <select aria-label="Sort products" value={sort} onChange={(e) => update('sort', e.target.value)} className={chip}>
          <option value="new">Sort: Newest</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>

      <div className="flex flex-wrap items-start gap-7">
        <aside aria-label="Filters" className="flex w-full flex-wrap gap-6 md:w-48 md:flex-col">
          <fieldset>
            <legend className="font-bold">Colour</legend>
            {colourList.map((c) => (
              <label key={c} className="flex min-h-9 items-center gap-2.5">
                <input type="checkbox" checked={colours.includes(c)}
                  onChange={() => setColours(colours.includes(c) ? colours.filter((x) => x !== c) : [...colours, c])} />
                {c}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend className="font-bold">Availability</legend>
            <label className="flex min-h-9 items-center gap-2.5">
              <input type="checkbox" checked={inStock} onChange={() => setInStock(!inStock)} />
              In stock
            </label>
          </fieldset>
          <label className="font-bold">Maximum price
            <input type="range" min="0" max={highest} value={limit} onChange={(e) => setMax(Number(e.target.value))} className="block w-full" />
            <span className="text-sm font-normal">Up to ETB {limit.toLocaleString('en')}</span>
          </label>
        </aside>

        <section aria-label="Products" className="min-w-0 flex-1 basis-full md:basis-0">
          {products.loading && <p>Loading products...</p>}
          {products.error && <p role="alert">{products.error}</p>}
          {products.data && shown.length === 0 && <p>No products found.</p>}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {shown.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      </div>
    </main>
  );
}