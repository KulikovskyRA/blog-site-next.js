import { db } from "@/src/prisma/db";

export const post = {
  async getAll() {
    return db.orm.public.Post.all();
  },

  async getById(id: number) {
    return db.orm.public.Post.where({ id }).first();
  },

  async create(title: string, body: string) {
    return db.orm.public.Post.create({ title, body });
  },

  async delete(id: number) {
    return db.orm.public.Post.where({ id }).deleteAndCount();
  },
};
