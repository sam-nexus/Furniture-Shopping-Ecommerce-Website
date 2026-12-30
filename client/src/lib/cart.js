export const clamp = (quantity, stock) =>
  Math.max(1, Math.min(Math.floor(quantity) || 1, stock, 99));

export function addItem(items, item) {
  if (item.stock < 1) return items;
  const found = items.find((i) => i.variantId === item.variantId);
  if (!found) return [...items, { ...item, quantity: 1 }];
  return items.map((i) =>
    i === found ? { ...item, quantity: clamp(found.quantity + 1, item.stock) } : i,
  );
}

export const setQuantity = (items, variantId, quantity) =>
  items.map((i) => (i.variantId === variantId ? { ...i, quantity: clamp(quantity, i.stock) } : i));

export const total = (items) =>
  items.reduce((sum, i) => sum + Math.round(i.price * 100) * i.quantity, 0) / 100;