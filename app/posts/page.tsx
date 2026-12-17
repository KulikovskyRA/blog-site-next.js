import { cacheLife, cacheTag, io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";

import serverActions from "@/src/lib";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";

export default function PostsPage() {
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
  return serverActions.post.getAll();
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
