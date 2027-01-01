import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

const field = 'mt-1 block min-h-11 w-full rounded-[10px] border border-line bg-card px-3 font-normal';

function Row({ table, columns, row, onDone, onError }) {
  const save = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const values = Object.fromEntries(
      columns.map(([key, , type, required]) => [
        key,
        type === 'checkbox' ? data.has(key) : data.get(key).trim() || (required ? '' : null),
      ]),
    );
    const { error } = row
      ? await supabase.from(table).update(values).eq('id', row.id)
      : await supabase.from(table).insert(values);
    onError(error?.message ?? '');
    if (!error) {
      if (!row) form.reset();
      onDone();
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete ${row.name ?? row.title}?`)) return;
    const { error } = await supabase.from(table).delete().eq('id', row.id);
    onError(error?.message ?? '');
    onDone();
  };

  return (
    <form onSubmit={save} className="flex flex-wrap items-end gap-3 rounded-2xl bg-card p-4">
      {columns.map(([key, label, type, required]) => (
        <label key={key} className={`font-semibold ${type === 'textarea' ? 'basis-full' : 'flex-1 basis-36'}`}>{label}
          {type === 'textarea' ? (
            <textarea name={key} rows={6} required={required} defaultValue={row?.[key] ?? ''} className={`${field} py-2`} />
          ) : type === 'checkbox' ? (
            <input name={key} type="checkbox" defaultChecked={row ? row[key] : true} className="mt-1 block size-6" />
          ) : (
            <input name={key} type={type} required={required} defaultValue={row?.[key] ?? ''}
              min={type === 'number' ? 0 : undefined} step={type === 'number' ? '0.01' : undefined} className={field} />
          )}
        </label>
      ))}
      <button className="min-h-11 rounded-[10px] bg-btn px-5 text-btnink">{row ? 'Save' : 'Add'}</button>
      {row && <button type="button" onClick={remove} className="min-h-11 underline">Delete</button>}
    </form>
  );
}

function List({ title, table, columns }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    supabase.from(table).select('*').order('id')
      .then(({ data, error: failed }) => (failed ? setError(failed.message) : setRows(data)));
  }, [table]);

  useEffect(load, [load]);

  return (
    <>
      <h1 className="text-3xl font-bold">{title}</h1>
      {error && <p role="alert">{error}</p>}
      {rows.map((row) => (
        <Row key={row.id} table={table} columns={columns} row={row} onDone={load} onError={setError} />
      ))}
      <h2 className="text-lg font-bold">Add new</h2>
      <Row table={table} columns={columns} onDone={load} onError={setError} />
    </>
  );
}

const AREA = [['name', 'Area name', 'text', true], ['fee', 'Fee (ETB)', 'number', true], ['is_active', 'Active', 'checkbox']];
const BRANCH = [
  ['name', 'Branch name', 'text', true], ['address', 'Address', 'text', true],
  ['phone', 'Phone', 'tel'], ['hours', 'Opening hours', 'text'], ['map_url', 'Map link (https)', 'url'],
];

export const Delivery = () => <List key="areas" title="Delivery fees" table="delivery_areas" columns={AREA} />;
export const Branches = () => <List key="branches" title="Branches" table="branches" columns={BRANCH} />;
const POST = [['title', 'Title', 'text', true], ['body', 'Article', 'textarea', true], ['is_published', 'Published', 'checkbox']];
export const Posts = () => <List key="posts" title="Blog posts" table="blog_posts" columns={POST} />;