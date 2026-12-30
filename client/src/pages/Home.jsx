import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useApi } from '../lib/useApi';

const wrap = 'mx-auto max-w-6xl px-4 py-8 sm:px-10';
const box = 'grid place-items-center rounded-xl bg-soft text-sm text-muted';

export default function Home() {
  const categories = useApi('/api/categories');
  const products = useApi('/api/products');

  return (
    <main>
      <section className={`${wrap} grid items-center gap-5 md:grid-cols-2`}>
        <div>
          <h1 className="text-4xl leading-tight font-bold sm:text-5xl">Furniture for better workdays</h1>
          <p className="my-4 text-lg text-muted">Desks, chairs and storage for home and office.</p>
          <Link to="/shop" className="inline-block rounded-[10px] bg-btn px-6 py-3 text-btnink">Shop all products</Link>
        </div>
        <div className={`${box} aspect-4/3`}>Main room photo</div>
      </section>

      <section className={wrap}>
        <h2 className="mb-4 text-2xl font-bold">Shop by category</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {categories.data?.map((c) => (
            <Link key={c.id} to={`/shop?category=${c.slug}`} className="rounded-2xl bg-card p-4">
              <div className={`${box} aspect-3/2`}>{c.name} photo</div>
              <b className="mt-3 block">{c.name}</b>
            </Link>
          ))}
        </div>
      </section>

      <section className={wrap}>
        <h2 className="mb-4 text-2xl font-bold">Featured products</h2>
        {products.error && <p role="alert">{products.error}</p>}
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {products.data?.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </main>
  );
}