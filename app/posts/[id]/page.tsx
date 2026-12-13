import { notFound } from "next/navigation";

import { getPostById } from "@/app/api/db-functions";
import { io } from "next/cache";

export const instant = false;

type TPostPage = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | undefined>>;
};

export default async function PostsPage({ params, searchParams }: TPostPage) {
  const { id } = await params;
  const postId = Number(id);

  await io();
  const postData = await getPostById(postId);
  if (!postData) {
    notFound();
  }
  const searchParamsData = await searchParams;

  return (
    <article className="space-y-6">
      <div className="space-y-4">
        <h1 className="twxt-center text-4xl form-semibold text-zinc-950 sm:text-5xl">
          {postData.title}
        </h1>

        <p className="text-lg leading-8 text-zinc-700">{postData.body}</p>

        {typeof searchParamsData === "object" &&
        Object.keys(searchParamsData).length > 0 ? (
          <p>{`Доп. параметры: ${JSON.stringify(searchParamsData)}`}</p>
        ) : (
          <></>
        )}
      </div>
    </article>
  );
}
