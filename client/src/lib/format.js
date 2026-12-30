export const money = (value) =>
  `ETB ${Number(value).toLocaleString('en', { minimumFractionDigits: 2 })}`;

export const imageUrl = (variant) => {
  const [first] = [...(variant?.product_images ?? [])].sort((a, b) => a.position - b.position);
  if (!first) return null;
  return `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/product-images/${first.path}`;
};