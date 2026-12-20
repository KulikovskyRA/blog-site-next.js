import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FastPostDialog } from "@/app-components/features/fast-post";
import { deleteSession, getSessionUserId } from "@/app-components/shared/auth";

export function Header() {
  return (
    <header className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-zinc-200 px-4 py-2 sm:px-6">
      <Link
        href="/"
        className="flex items-center gap-3 font-semibold"
        aria-label="На главную"
      >
        <Image src="/next.svg" alt="" width={89} height={18} priority />
      </Link>

      <nav className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Suspense fallback={null}>
          <CreatePostsButtons />
        </Suspense>

        <Link href="/" className="text-1xl hover:text-zinc-950">
          На главную
        </Link>

        <Link
          // prefetch={false} //prefetch используется для того, чтобы предвыполний фетч и сразу его при клике открыть, это можно отключить есть нужно
          href="/posts"
          className="text-1xl hover:text-zinc-950"
        >
          Посты
        </Link>
        <Suspense fallback={null}>
          <SessionNavigation />
        </Suspense>
      </nav>
    </header>
  );
}

async function SessionNavigation() {
  async function signOut() {
    "use server";
    await deleteSession();
    redirect("/auth");
  }

  if ((await getSessionUserId()) !== null) {
    return (
      <form action={signOut}>
        <button
          type="submit"
          className="cursor-pointer text-1xl hover:text-zinc-950"
        >
          Выйти
        </button>
      </form>
    );
  }

  return (
    <Link href="/auth" className="text-1xl hover:text-zinc-950">
      Войти
    </Link>
  );
}

async function CreatePostsButtons() {
  if ((await getSessionUserId()) !== null)
    return (
      <>
        <FastPostDialog />
        <Link
          href="/posts/new"
          className="rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background hover:opacity-85"
        >
          Создать пост
        </Link>
      </>
    );
  return null;
}
