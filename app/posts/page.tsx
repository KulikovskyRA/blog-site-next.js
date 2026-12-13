import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";

import { getPosts } from "@/app/api/db-functions";
import { notFound } from "next/navigation";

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
      </section>
    </div>
  );
}

async function PostsList() {
  await io();
  const posts = await getPosts();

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
