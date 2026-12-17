import serverActions from "@/src/lib";
import { revalidateTag } from "next/cache";

export async function GET() {
  const posts = await serverActions.post.getAll();
  return Response.json({ posts });
}

export async function POST(request: Request) {
  const { title, body } = await request.json();

  const post = await serverActions.post.create(title, body);
  revalidateTag("allPosts", { expire: 0 });

  return Response.json({ post });
}
