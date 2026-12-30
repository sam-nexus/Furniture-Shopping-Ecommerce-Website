import { useApi } from '../lib/useApi';

export default function Blog() {
  const { data, error, loading } = useApi('/api/posts');

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-10">
      <h1 className="mb-6 text-4xl font-bold">Ideas for your workspace</h1>
      {loading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}
      {data?.length === 0 && <p>Articles are coming soon.</p>}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {data?.map((post) => (
          <article key={post.id} className="rounded-2xl bg-card p-4.5">
            <p className="text-sm text-muted">{new Date(post.created_at).toLocaleDateString('en-GB')}</p>
            <h2 className="my-2 text-xl font-bold">{post.title}</h2>
            <details>
              <summary className="min-h-11 cursor-pointer underline">Read article</summary>
              <p className="whitespace-pre-line">{post.body}</p>
            </details>
          </article>
        ))}
      </div>
    </main>
  );
}