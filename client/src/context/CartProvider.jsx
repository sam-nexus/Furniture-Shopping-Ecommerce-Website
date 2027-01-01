import { useCallback, useEffect, useState } from 'react';
import { addItem, setQuantity } from '../lib/cart';
import { CartContext } from './cartContext';


const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('cart'));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

export default function CartProvider({ children }) {
  const [items, setItems] = useState(load);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  const [notice, setNotice] = useState(null);
  const dismiss = useCallback(() => setNotice(null), []);

  const clear = useCallback(() => setItems([]), []);

  const value = {
    clear,
    items,
    count: items.reduce((sum, i) => sum + i.quantity, 0),
    notice,
    dismiss,
    add: (item) => {
      setItems((list) => addItem(list, item));
      setNotice({ text: `${item.name} added to cart` });
    },
    update: (id, quantity) => setItems((list) => setQuantity(list, id, quantity)),
    remove: (id) => setItems((list) => list.filter((i) => i.variantId !== id)),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}