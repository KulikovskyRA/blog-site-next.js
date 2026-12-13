import {
  cacheLife,
  cacheTag,
  io,
  // revalidatePath,
  // revalidateTag,
  updateTag,
} from "next/cache";
import Link from "next/link";
import { Suspense } from "react";

import { getPosts, createPost } from "@/src/lib";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";

export default function PostsPage() {
  async function createPostFunc(formData: FormData) {
    "use server";
    const title = String(formData.get("title") ?? "").trim();
    const body = String(formData.get("body") ?? "").trim();
    await createPost(title, body);
    // revalidatePath("/posts"); // -	Когда нужно обновить конкретную страницу или layout по пути. Минус в том, что если на другом роуте также будет показан список постов, то он не обновится
    updateTag("allPosts"); // - Когда пользователь меняет данные через Server Action и должен сразу увидеть результат. Кэш по тегу истекает сразу, и Next.js дожидается свежих данных.

    // revalidateTag("allPosts", "max") // - Когда нужно обновить данные по тегу и допустимо ненадолго показать старую версию.
  }

  return (
    <div className="w-full space-y-8">
      <section className="space-y-4">
        <h1 className="text-center text-4xl font-semibold text-zinc-950 sm:text-4xl">
          Posts
        </h1>
        <Suspense fallback={<p>Loading posts…</p>}>
          <PostsList />
        </Suspense>

        <Suspense fallback={<p>Loading recent posts…</p>}>
          <RecentlyViewedPosts />
        </Suspense>

        <section className="space-y-4 border-t border-zinc-200 pt-6">
          <h2 className="text-xl font-semibold text-zinc-950">New post</h2>
          <form action={createPostFunc} className="space-y-4">
            <label className="block space-y-2">
              <span className="text-sm font-medium text-zinc-700">Title</span>
              <input
                name="title"
                type="text"
                required
                className="h-10 w-full rounded-md border border-zinc-300 bg-zinc-…
      transition-colors focus:border-zinc-500"
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium text-zinc-700">Body</span>
              <input
                name="body"
                type="textA"
                required
                className="h-10 w-full rounded-md border border-zinc-300 bg-zinc-…
      transition-colors focus:border-zinc-500"
              />
            </label>

            <button
              type="submit"
              className="inline-flex min-h-10 w-full items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-zinc-700 active:bg-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 sm:w-auto"
            >
              Publish post
            </button>
          </form>
        </section>
      </section>
    </div>
  );
}

function RecentlyViewedPosts() {
  const cookiesStore = cookies(); // - подобные функици делают рендер не статическим, а динамическим
  // headers(); - подобные функици делают рендер не статическим, а динамическим

  return (
    <></>
    // <h1 className="text-center text-4xl font-semibold text-zinc-950 sm:text-4xl">
    //   Recent:
    // </h1>
  );
}

const getPostsWithCashing = async () => {
  "use cache"; // - кеширование
  cacheLife("days"); // - кеширование
  cacheTag("allPosts"); // - кеширование
  return getPosts();
};
async function PostsList() {
  await io();
  const posts = await getPostsWithCashing();

  if (!posts) {
    notFound();
  }

  return (
    <ul className="space-y-4">
      {posts.map(({ id, title, body }) => (
        <li
          key={id}
          className="hover:text-blue-900 rounded-md border border-black bg-blue-100 px-6 py-7"
        >
          <Link href={`/posts/${id}`}>
            <article>
              <h2 className="text-xl font-semibold">{title}</h2>
              <p>{body}</p>
            </article>
          </Link>
        </li>
      ))}
    </ul>
  );
}
