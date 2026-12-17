import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import serverActions from "@/src/lib";

export default function NewPostPage() {
  async function publishPost(formData: FormData) {
    "use server";
    const title = String(formData.get("title") ?? "").trim();
    const body = String(formData.get("body") ?? "").trim();

    if (!title || !body) {
      return;
    }
    await serverActions.post.create(title, body);
    updateTag("allPosts");
    redirect("/posts");
  }

  return (
    <section className="w-full space-y-6">
      <h1 className="text-3xl font-semibold">Создать новый пост</h1>

      <form action={publishPost} className="space-y-4">
        <div className="grid gap-1">
          <label className="block space-y-2">
            <span className="text-sm font-medium">Название поста</span>
            <input
              name="title"
              type="text"
              required
              pattern={".*\\S.*"}
              placeholder="Введите название поста"
              aria-describedby="post-title-hint"
              className="w-full rounded-md border border-zinc-400 px-3 py-2"
            />
          </label>
          <p id="post-title-hint" className="text-xs text-zinc-500 dark:text-zinc-400">
            Название должно содержать хотя бы один символ, кроме пробела.
          </p>
        </div>

        <div className="grid gap-1">
          <label className="grid gap-2">
            <span className="text-sm font-medium">Текст поста</span>
            <textarea
              name="body"
              rows={10}
              required
              className="w-full resize-y rounded-md border border-zinc-400 px-3 py-2"
              placeholder="Введите текст поста"
              aria-describedby="post-body-hint"
            />
          </label>
          <p id="post-body-hint" className="text-xs text-zinc-500 dark:text-zinc-400">
            Текст должен содержать хотя бы один символ, кроме пробела.
          </p>
        </div>

        <button
          type="submit"
          className="cursor-pointer rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-85"
        >
          Опубликовать пост
        </button>
      </form>
    </section>
  );
}
