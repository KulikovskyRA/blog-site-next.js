type ApiPost = {
  id: number;
  title: string;
  body: string;
};

export default async function PostsPage() {
  // Моковый запрпос на бэк
  const response = await fetch("https://jsonplaceholder.typicode.com/posts");

  if (!response.ok) {
    throw new Error(`Could not load posts (HTTP ${response.status})`);
  }

  const apiPosts: ApiPost[] = await response.json();
  const posts = apiPosts.map(({ id, title, body }) => ({
    id,
    title,
    text: body,
  }));

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h1 className="text-center text-4xl font-semibold text-zinc-950 sm:text-4xl">
          Posts
        </h1>
        <ul className="space-y-4">
          {posts.map(({ id, title, text }) => (
            <li key={id}>
              <article>
                <h2 className="text-xl font-semibold">{title}</h2>
                <p>{text}</p>
              </article>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
