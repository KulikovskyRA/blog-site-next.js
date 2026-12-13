import { db } from "@/src/prisma/db";

export async function getPosts() {
  return db.orm.public.Post.all();
}

export async function getPostById(id: number) {
  return db.orm.public.Post.where({ id }).first();
}

export async function createPost(title: string, body: string) {
  return db.orm.public.Post.create({ title, body });
}

export async function deletePost(id: number) {
  return db.orm.public.Post.where({ id }).deleteAndCount();
}
