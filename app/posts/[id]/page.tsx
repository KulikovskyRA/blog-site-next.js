export const instant = false;

type TPostPage = { params: Promise<{ id: string }> };
type ApiPost = { title: string; body: string };

async function getPost(id: string): Promise<ApiPost | null> {
  try {
    const response = await fetch(
      `https://jsonplaceholder.typicode.com/posts/${id}`,
      { cache: "force-cache" },
    );

    if (!response.ok) {
      return null;
    }

    return await response.json();
  } catch {
    return null;
  }
}

export default async function PostsPage({ params }: TPostPage) {
  const { id } = await params;
  const postData = await getPost(id);

  if (!postData) {
    return <p>Не удалось загрузить пост.</p>;
  }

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
