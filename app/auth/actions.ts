"use server";

import { compare, hash, truncates } from "bcryptjs";
import { redirect } from "next/navigation";
import { createSession } from "@/app-components/shared/auth";
import { db } from "@/src/prisma/db";

function readCredentials(formData: FormData) {
  const login = formData.get("login");
  const password = formData.get("password");

  return {
    login: typeof login === "string" ? login.trim() : "",
    password: typeof password === "string" ? password : "",
  };
}

export async function register(_previousError: string, formData: FormData) {
  const { login, password } = readCredentials(formData);
  if (!login || login.length > 64) {
    // useActionState сохранит возвращённую строку в error формы регистрации.
    return "Введите логин длиной до 64 символов.";
  }
  if ([...password].length < 15 || truncates(password)) {
    // Форма покажет это сообщение под полями.
    return "Пароль должен содержать минимум 15 символов и занимать до 72 байт.";
  }

  const bcryptCost = 10;
  const passwordHash = await hash(password, bcryptCost);
  let user;
  try {
    user = await db.orm.public.User.create({ login, passwordHash });
  } catch (error) {
    // Т.к. в src\prisma\contract.prisma у login стоит @unique, то при попытке создать такой же логин мы падаем в catch
    if (await db.orm.public.User.where({ login }).first()) {
      // Сообщение о занятом логине попадёт в то же состояние error.
      return "Этот логин уже занят.";
    }
    throw error;
  }

  await createSession(user.id);
  redirect("/");
}

export async function signIn(_previousError: string, formData: FormData) {
  const invalidCredentials = "Неверный логин или пароль.";
  const { login, password } = readCredentials(formData);
  if (!login || login.length > 64 || !password || truncates(password)) {
    // useActionState сохранит invalidCredentials в error формы входа.
    return invalidCredentials;
  }

  const user = await db.orm.public.User.where({ login }).first();
  const passwordHash = user?.passwordHash;
  const storedHash = passwordHash?.startsWith("$2") ? passwordHash : null;

  // placeholderHash нужен, чтобы сервер выполнял примерно одинаковый объём работы при двух неудачных попытках входа: когда логин не найден и когда логин существует, но пароль неверный. Это важно, потому что bcrypt специально работает медленно. Если пропускать его для неизвестных логинов, по скорости ответа было бы проще определять, какие аккаунты существуют, даже при одинаковом сообщении «Неверный логин или пароль».
  const placeholderHash =
    "$2b$10$NSl7E76pREGXnkmMwF1P7.KfAxIdSxwNX4xkgKKcawcck3rpthiFy";
  const valid = await compare(password, storedHash ?? placeholderHash);
  if (!user || !storedHash || !valid) {
    // Форма покажет то же сообщение, если данные не прошли проверку.
    return invalidCredentials;
  }

  await createSession(user.id);
  redirect("/");
}
