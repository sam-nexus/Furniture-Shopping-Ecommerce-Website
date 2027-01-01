import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="px-4 py-20 text-center">
      <h1 className="text-4xl font-bold">Page not found</h1>
      <p className="mt-3 text-muted">The page you are looking for does not exist.</p>
      <Link to="/shop" className="mt-6 inline-block rounded-[10px] bg-btn px-6 py-3 text-btnink">Browse products</Link>
    </main>
  );
}