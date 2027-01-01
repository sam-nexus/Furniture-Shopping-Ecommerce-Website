import { BrowserRouter, Route, Routes } from 'react-router-dom';
import StoreLayout from './components/StoreLayout';
import AuthProvider from './context/AuthProvider';
import CartProvider from './context/CartProvider';
import WishlistProvider from './context/WishlistProvider';
import Account from './pages/Account';
import AdminLayout from './pages/admin/AdminLayout';
import Orders from './pages/admin/Orders';
import Overview from './pages/admin/Overview';
import ProductForm from './pages/admin/ProductForm';
import Products from './pages/admin/Products';
import Blog from './pages/Blog';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Contact from './pages/Contact';
import Home from './pages/Home';
import Login from './pages/Login';
import PaymentResult from './pages/PaymentResult';
import Product from './pages/Product';
import Shop from './pages/Shop';
import Wishlist from './pages/Wishlist';
import { Posts, Branches, Delivery } from './pages/admin/Lists';
import Messages from './pages/admin/Messages';
import NotFound from './pages/NotFound';
import Policy from './pages/Policy';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Overview />} />
                <Route path="products" element={<Products />} />
                <Route path="products/new" element={<ProductForm key="new" />} />
                <Route path="products/:id" element={<ProductForm key="edit" />} />
                <Route path="orders" element={<Orders />} />
                <Route path="delivery" element={<Delivery />} />
                <Route path="branches" element={<Branches />} />
                <Route path="messages" element={<Messages />} />
                <Route path="blog" element={<Posts />} />
              </Route>
              <Route element={<StoreLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/product/:slug" element={<Product />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/payment/:txRef" element={<PaymentResult />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/login" element={<Login />} />
                <Route path="/account" element={<Account />} />
                <Route path="/privacy" element={<Policy type="privacy" />} />
                <Route path="/terms" element={<Policy type="terms" />} />
                <Route path="/returns" element={<Policy type="returns" />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}