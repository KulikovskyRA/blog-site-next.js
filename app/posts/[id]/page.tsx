type TPostPage = { params: Promise<{ id: string }> };

export default async function PostsPage({ params }: TPostPage) {
  const { id } = await params;

  // Моковый запрос на бэк
  const response = await fetch(
    `https://jsonplaceholder.typicode.com/posts/${id}`,
  );
  const postData = await response.json();

  return (
    <article className="space-y-6">
      <div className="space-y-4">
        <h1 className="twxt-center text-4xl form-semibold text-zinc-950 sm:text-5xl">
          {postData.title}
        </h1>

        <p className="text-lg leading-8 text-zinc-700">{postData.body}</p>
      </div>
    </article>
  );
}
