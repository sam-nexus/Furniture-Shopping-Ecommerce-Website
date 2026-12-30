import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Photo from '../../components/Photo';
import { removePhoto, saveProduct } from '../../lib/products';
import { supabase } from '../../lib/supabase';

const field = 'mt-1 block min-h-11 w-full rounded-[10px] border border-line bg-card px-3 py-2 font-normal';
const card = 'space-y-3 rounded-2xl bg-card p-5';
const emptyVariant = () => ({
  key: crypto.randomUUID(), sku: '', colour: '', colour_hex: '#b98a55', size: '', price: '', stock: 0,
  files: [], product_images: [],
});
const emptyForm = () => ({
  name: '', description: '', category_id: '', newCategory: '', is_published: false, variants: [emptyVariant()],
});

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => (id ? null : emptyForm()));
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    supabase.from('categories').select('id, name').order('name').then(({ data }) => setCategories(data ?? []));
  }, []);

  useEffect(() => {
    if (!id) return;
    supabase.from('products')
      .select('id, name, description, category_id, is_published, product_variants(id, sku, colour, colour_hex, size, price, stock, product_images(path, position))')
      .eq('id', id).single()
      .then(({ data, error }) => {
        if (error) return setMessage('Product not found');
        setForm({
          ...data,
          category_id: data.category_id ?? '',
          newCategory: '',
          variants: data.product_variants.map((v) => ({ ...v, key: v.id, originalStock: v.stock, files: [] })),
        });
      });
  }, [id, version]);

  if (!form) return <p>{message || 'Loading...'}</p>;

  const set = (changes) => setForm((f) => ({ ...f, ...changes }));
  const setVariant = (key, changes) =>
    setForm((f) => ({ ...f, variants: f.variants.map((v) => (v.key === key ? { ...v, ...changes } : v)) }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    let createdId;
    try {
      await saveProduct(form, (newId) => (createdId = newId));
      navigate('/admin/products');
    } catch (err) {
      setMessage(`Could not save: ${err.message}`);
      // Reload what was saved, so trying again does not create duplicates
      if (createdId) {
        window.alert(`Saved as a draft, but not finished: ${err.message}`);
        navigate(`/admin/products/${createdId}`, { replace: true });
      } else setVersion((n) => n + 1);
    }
    setBusy(false);
  };

  const input = (v, name, label, props) => (
    <label className="font-semibold">{label}
      <input className={field} value={v[name] ?? ''} onChange={(e) => setVariant(v.key, { [name]: e.target.value })} {...props} />
    </label>
  );

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{id ? 'Edit product' : 'Add product'}</h1>
        <button disabled={busy} className="min-h-11 rounded-[10px] bg-btn px-5 text-btnink disabled:opacity-60">
          {busy ? 'Saving...' : 'Save product'}
        </button>
      </div>
      {message && <p role="alert">{message}</p>}

      <section className={card}>
        <h2 className="text-lg font-bold">Details</h2>
        <label className="block font-semibold">Product name
          <input className={field} required maxLength={120} value={form.name} onChange={(e) => set({ name: e.target.value })} />
        </label>
        <label className="block font-semibold">Description
          <textarea className={field} rows={4} maxLength={3000} value={form.description} onChange={(e) => set({ description: e.target.value })} />
        </label>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="font-semibold">Category
            <select className={field} value={form.category_id} onChange={(e) => set({ category_id: e.target.value })}>
              <option value="">None</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="font-semibold">Or new category
            <input className={field} maxLength={50} value={form.newCategory} onChange={(e) => set({ newCategory: e.target.value })} />
          </label>
          <label className="font-semibold">Status
            <select className={field} value={form.is_published ? 'yes' : 'no'} onChange={(e) => set({ is_published: e.target.value === 'yes' })}>
              <option value="no">Draft</option>
              <option value="yes">Published</option>
            </select>
          </label>
        </div>
      </section>

      <section className={card}>
        <h2 className="text-lg font-bold">Colours and photos</h2>
        {form.variants.map((v) => (
          <fieldset key={v.key} className="space-y-3 border-t border-line pt-3">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
              {input(v, 'colour', 'Colour', { required: true })}
              {input(v, 'colour_hex', 'Swatch', { type: 'color' })}
              {input(v, 'size', 'Size', {})}
              {input(v, 'sku', 'SKU', { required: true })}
              {input(v, 'price', 'Price (ETB)', { type: 'number', min: 0, step: '0.01', required: true })}
              <label className="font-semibold">Stock
                <input className={field} type="number" min="0" step="1" required value={v.stock}
                  onChange={(e) => setVariant(v.key, { stock: e.target.value === '' ? '' : Number(e.target.value) })} />
              </label>
            </div>
            <div className="flex flex-wrap items-end gap-3">
              {v.product_images.map((image) => (
                <div key={image.path} className="w-24 text-center">
                  <Photo variant={{ product_images: [image] }} alt={v.colour} />
                  <button type="button" className="text-sm underline" onClick={async () => {
                    try {
                      await removePhoto(image.path);
                      setVariant(v.key, { product_images: v.product_images.filter((x) => x.path !== image.path) });
                    } catch (err) {
                      setMessage(err.message);
                    }
                  }}>Remove</button>
                </div>
              ))}
              <label className="font-semibold">Add photos (JPG, PNG or WebP, up to 5 MB)
                <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="mt-1 block font-normal"
                  onChange={(e) => setVariant(v.key, { files: [...e.target.files] })} />
              </label>
            </div>
          </fieldset>
        ))}
        <button type="button" className="min-h-11 rounded-[10px] border border-line px-4"
          onClick={() => set({ variants: [...form.variants, emptyVariant()] })}>+ Add colour</button>
      </section>
    </form>
  );
}