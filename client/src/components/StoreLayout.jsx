import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useCart } from '../context/cartContext';
import Footer from './Footer';
import Header from './Header';

const titles = {
  '/shop': 'Shop', '/blog': 'Blog', '/contact': 'Contact', '/cart': 'Cart', '/checkout': 'Checkout',
  '/wishlist': 'Wishlist', '/login': 'Sign in', '/account': 'My account',
};

export default function StoreLayout() {
  const { pathname } = useLocation();
  const { notice, dismiss } = useCart();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = titles[pathname] ? `${titles[pathname]} | Marefiya` : 'Marefiya Furniture';
  }, [pathname]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(dismiss, 3000);
    return () => clearTimeout(timer);
  }, [notice, dismiss]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#content" className="sr-only focus:not-sr-only focus:p-3">Skip to content</a>
      <Header />
      <div id="content" className="flex-1"><Outlet /></div>
      <Footer />
      <div role="status" className="fixed inset-x-4 bottom-4 z-20 flex justify-center sm:inset-x-auto sm:right-6">
        {notice && (
          <p className="flex items-center gap-4 rounded-xl bg-btn px-5 py-3 text-btnink shadow-lg">
            {notice.text}
            <Link to="/cart" onClick={dismiss} className="font-bold underline">View cart</Link>
          </p>
        )}
      </div>
    </div>
  );
}