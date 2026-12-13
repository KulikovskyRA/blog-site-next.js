import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";

import { db } from "@/src/prisma/db";

type TPost = {
  id: number;
  title: string;
  body: string | null;
};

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
  // Моковый запрос на бэк
  // const response = await fetch("https://jsonplaceholder.typicode.com/posts");
  await io();
  const posts: TPost[] = await db.orm.public.Post.all();

  // if (!response.ok) {
  //   return (
  //     <div
  //       role="alert"
  //       className="rounded-md border border-red-200 bg-red-50 px-10 py-8 text-red-800 mx-10 my-10 text-center"
  //     >
  //       <p>
  //         Не удалось загрузить посты, попробуйте{" "}
  //         <Link className="text-blue-800 hover:text-blue-700 " href={`/posts`}>
  //           перезагрузиться
  //         </Link>
  //       </p>
  //     </div>
  //   );
  // }

  // const apiPosts: ApiPost[] = await response.json();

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
