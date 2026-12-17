"use client";

import { useId, useRef } from "react";

export function CreatePostDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dialogTitleId = useId();
  const postTitleId = useId();
  const postBodyId = useId();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="cursor-pointer rounded-md border border-zinc-400 px-3 py-2 text-sm font-medium hover:bg-foreground/10"
      >
        Быстрый пост
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={dialogTitleId}
        className="m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-lg bg-background p-6 text-foreground shadow-xl backdrop:bg-black/50"
      >
        <h2 id={dialogTitleId} className="text-xl font-semibold">
          Быстрый пост
        </h2>

        <div className="mt-4 grid gap-2">
          <label htmlFor={postTitleId} className="text-sm font-medium">
            Название поста
          </label>
          <input
            id={postTitleId}
            type="text"
            className="w-full rounded-md border border-zinc-400 px-3 py-2"
          />
        </div>

        <div className="mt-4 grid gap-2">
          <label htmlFor={postBodyId} className="text-sm font-medium">
            Текст поста
          </label>
          <textarea
            id={postBodyId}
            rows={6}
            className="w-full resize-y rounded-md border border-zinc-400 px-3 py-2"
          />
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="cursor-pointer rounded-md border border-zinc-400 px-3 py-2 text-sm font-medium hover:bg-foreground/10"
          >
            Закрыть
          </button>
        </div>
      </dialog>
    </>
  );
}
