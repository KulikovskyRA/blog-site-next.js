import { createHash, randomBytes } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { db } from "@/src/prisma/db";

const cookieName = "blog_session";
const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: number) {
  const cookieStore = await cookies();
  const previousToken = cookieStore.get(cookieName)?.value;
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + sessionLifetimeMs);

  await db.orm.public.Session.create({ tokenHash: hashToken(token), userId, expiresAt });
  if (previousToken) {
    await db.orm.public.Session.where({ tokenHash: hashToken(previousToken) }).deleteAndCount();
  }

  cookieStore.set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getSessionUserId() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;

  await io();
  const session = await db.orm.public.Session.where({
    tokenHash: hashToken(token),
  }).first();

  return session && session.expiresAt.getTime() > Date.now() ? session.userId : null;
}

export async function deleteSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (token) {
    await db.orm.public.Session.where({ tokenHash: hashToken(token) }).deleteAndCount();
  }
  cookieStore.delete(cookieName);
}
