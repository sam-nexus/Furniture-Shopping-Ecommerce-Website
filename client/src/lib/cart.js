export const clamp = (quantity, stock) =>
  Math.max(1, Math.min(Math.floor(quantity) || 1, stock, 99));

export function addItem(items, item) {
  if (item.stock < 1) return items;
  const found = items.find((i) => i.variantId === item.variantId);
  const quantity = clamp((found?.quantity ?? 0) + (item.quantity ?? 1), item.stock);
  if (!found) return [...items, { ...item, quantity }];
  return items.map((i) => (i === found ? { ...item, quantity } : i));
}

export const setQuantity = (items, variantId, quantity) =>
  items.map((i) => (i.variantId === variantId ? { ...i, quantity: clamp(quantity, i.stock) } : i));

export const total = (items) =>
  items.reduce((sum, i) => sum + Math.round(i.price * 100) * i.quantity, 0) / 100;

export const toItem = (product, variant, quantity = 1) => ({
  variantId: variant.id,
  slug: product.slug,
  name: product.name,
  colour: variant.colour,
  price: Number(variant.price),
  stock: variant.stock,
  product_images: variant.product_images,
  quantity,
});