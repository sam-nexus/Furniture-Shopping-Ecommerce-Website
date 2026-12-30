import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Photo from '../../components/Photo';
import { money } from '../../lib/format';
import { supabase } from '../../lib/supabase';

export default function Products() {
  const [products, setProducts] = useState();
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    supabase.from('products')
      .select('id, name, is_published, product_variants(sku, price, stock, product_images(path, position))')
      .order('created_at', { ascending: false })
      .then(({ data, error: failed }) => (failed ? setError(failed.message) : setProducts(data)));
  }, []);

  const q = search.toLowerCase();
  const shown = products?.filter(
    (p) => p.name.toLowerCase().includes(q) || p.product_variants.some((v) => v.sku.toLowerCase().includes(q)),
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Products</h1>
        <Link to="/admin/products/new" className="rounded-[10px] bg-btn px-5 py-2.5 text-btnink">Add product</Link>
      </div>
      <section className="rounded-2xl bg-card p-5">
        <input aria-label="Search products" placeholder="Search by name or SKU" value={search} onChange={(e) => setSearch(e.target.value)}
          className="mb-3 min-h-11 w-full rounded-[10px] border border-line bg-card px-3" />
        {error && <p role="alert">{error}</p>}
        {!products && !error && <p>Loading...</p>}
        {shown?.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center gap-3 border-t border-line py-2.5">
            <div className="w-16"><Photo variant={p.product_variants[0]} alt={p.name} /></div>
            <b className="flex-1 basis-40">{p.name}</b>
            <span className="flex-1">{p.product_variants[0] ? money(p.product_variants[0].price) : '-'}</span>
            <span className="flex-1">{p.product_variants.reduce((sum, v) => sum + v.stock, 0)} in stock</span>
            <span className="flex-1">{p.is_published ? 'Published' : 'Draft'}</span>
            <Link to={`/admin/products/${p.id}`} className="underline">Edit</Link>
          </div>
        ))}
      </section>
    </>
  );
}