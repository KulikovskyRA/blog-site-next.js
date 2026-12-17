import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createPost } from "@/src/lib";

export default function NewPostPage() {
  async function publishPost(formData: FormData) {
    "use server";
    const title = String(formData.get("title") ?? "").trim();
    const body = String(formData.get("body") ?? "").trim();
    await createPost(title, body);
    updateTag("allPosts");
    redirect("/posts");
  }

  return (
    <section className="w-full space-y-6">
      <h1 className="text-3xl font-semibold">Создать новый пост</h1>

      <form action={publishPost} className="space-y-4">
        <label className="block space-y-2">
          <span className="text-sm font-medium">Название поста</span>
          <input
            name="title"
            type="text"
            required
            className="w-full rounded-md border border-zinc-400 px-3 py-2"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium">Текст поста</span>
          <textarea
            name="body"
            rows={10}
            required
            className="w-full resize-y rounded-md border border-zinc-400 px-3 py-2"
          />
        </label>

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
