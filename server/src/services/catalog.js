const VARIANTS = 'product_variants(id, sku, colour, colour_hex, size, price, stock, product_images(path, position))';

export function createCatalog(db) {
  const unwrap = ({ data, error }) => {
    if (error) throw new Error(error.message);
    return data;
  };

  return {
    async listCategories() {
      return unwrap(await db.from('categories').select('id, name, slug').order('name'));
    },

    async listProducts({ category, search }) {
      const join = category ? 'categories!inner(name, slug)' : 'categories(name, slug)';
      let query = db
        .from('products')
        .select(`id, name, slug, ${join}, ${VARIANTS}`)
        .eq('is_published', true)
        .order('created_at', { ascending: false })
        .limit(48);

      if (category) query = query.eq('categories.slug', category);
      if (search) query = query.ilike('name', `%${search.replace(/[\\%_]/g, '\\$&')}%`);

      return unwrap(await query);
    },

    async getProduct(slug) {
      return unwrap(
        await db
          .from('products')
          .select(`id, name, slug, description, categories(name, slug), ${VARIANTS}`)
          .eq('slug', slug)
          .eq('is_published', true)
          .maybeSingle(),
      );
    },
  };
}