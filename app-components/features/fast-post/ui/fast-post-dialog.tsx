"use client";

import { type FormEvent, useId, useRef, useState } from "react";

export function FastPostDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dialogTitleId = useId();
  const postTitleId = useId();
  const postBodyId = useId();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.get("title"),
          body: data.get("body"),
        }),
      });

      if (!response.ok) {
        setSubmitError("Не удалось опубликовать пост.");
        return;
      }

      form.reset();
      dialogRef.current?.close();
    } catch {
      setSubmitError("Не удалось связаться с сервером.");
    } finally {
      setIsSubmitting(false);
    }
  }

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

        <form onSubmit={handleSubmit}>
          <div className="mt-4 grid gap-2">
            <label htmlFor={postTitleId} className="text-sm font-medium">
              Название поста
            </label>
            <input
              id={postTitleId}
              name="title"
              required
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
              name="body"
              rows={6}
              className="w-full resize-y rounded-md border border-zinc-400 px-3 py-2"
            />
          </div>

          {submitError && (
            <p role="alert" className="mt-4 text-sm">
              {submitError}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-85 disabled:opacity-50"
            >
              Опубликовать пост
            </button>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="cursor-pointer rounded-md border border-zinc-400 px-3 py-2 text-sm font-medium hover:bg-foreground/10"
            >
              Закрыть
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
