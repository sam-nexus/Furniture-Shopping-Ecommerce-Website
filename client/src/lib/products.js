import { supabase } from './supabase';

const check = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

const slugify = (name) =>
  `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'product'}-${crypto.randomUUID().slice(0, 6)}`;

async function categoryId(form) {
  const name = form.newCategory.trim();
  if (!name) return form.category_id || null;
  const slug = name.toLowerCase().replace(/\s+/g, '-');
  const found = check(await supabase.from('categories').select('id').eq('slug', slug).maybeSingle());
  return (found ?? check(await supabase.from('categories').insert({ name, slug }).select('id').single())).id;
}

async function uploadPhotos(variantId, files, start) {
  for (const [i, file] of files.entries()) {
    const path = `${variantId}/${crypto.randomUUID()}.${file.type.split('/')[1]}`;
    check(await supabase.storage.from('product-images').upload(path, file));
    check(await supabase.from('product_images').insert({ variant_id: variantId, path, position: start + i }));
  }
}

// Saves as a draft first, so a half-saved product never appears in the shop.
export async function saveProduct(form, onCreated) {
  const fields = {
    name: form.name.trim(),
    description: form.description.trim(),
    category_id: await categoryId(form),
  };
  let { id } = form;
  if (id) check(await supabase.from('products').update(fields).eq('id', id));
  else {
    const row = { ...fields, slug: slugify(fields.name) };
    id = check(await supabase.from('products').insert(row).select('id').single()).id;
    onCreated(id);
  }

  for (const v of form.variants) {
    const row = {
      sku: v.sku.trim(),
      colour: v.colour.trim(),
      colour_hex: v.colour_hex,
      size: v.size?.trim() || null,
      price: Number(v.price),
    };
    if (v.stock !== v.originalStock) row.stock = Number(v.stock);
    let variantId = v.id;
    if (variantId) check(await supabase.from('product_variants').update(row).eq('id', variantId));
    else {
      variantId = check(
        await supabase.from('product_variants').insert({ ...row, product_id: id }).select('id').single(),
      ).id;
    }
    await uploadPhotos(variantId, v.files, v.product_images.length);
  }

  check(await supabase.from('products').update({ is_published: form.is_published }).eq('id', id));
}

export async function removePhoto(path) {
  check(await supabase.from('product_images').delete().eq('path', path));
  check(await supabase.storage.from('product-images').remove([path]));
}