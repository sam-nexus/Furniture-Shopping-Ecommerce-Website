import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './authContext';
import { WishlistContext } from './wishlistContext';

export default function WishlistProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;
  const [saved, setSaved] = useState({ userId: null, ids: [] });
  const ids = userId && saved.userId === userId ? saved.ids : [];

  useEffect(() => {
    if (!userId) return;
    supabase
      .from('wishlist_items')
      .select('product_id')
      .then(({ data, error }) => {
        if (!error) setSaved({ userId, ids: data.map((row) => row.product_id) });
      });
  }, [userId]);

  const toggle = async (productId) => {
    const has = ids.includes(productId);
    const table = supabase.from('wishlist_items');
    const { error } = has
      ? await table.delete().eq('user_id', userId).eq('product_id', productId)
      : await table.insert({ user_id: userId, product_id: productId });
    if (error) return;
    setSaved((s) => {
      const list = s.userId === userId ? s.ids : [];
      return {
        userId,
        ids: has ? list.filter((id) => id !== productId) : [...list, productId],
      };
    });
  };

  return <WishlistContext.Provider value={{ ids, toggle }}>{children}</WishlistContext.Provider>;
}