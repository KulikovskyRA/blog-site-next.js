"use client";

import Link from "next/link";
import { useActionState } from "react";
import { register } from "../auth/actions";

export default function RegisterPage() {
  const [error, action, pending] = useActionState(register, "");
  return (
    <section className="w-full space-y-4">
      <h1 className="text-center text-4xl font-semibold text-zinc-950 sm:text-4xl">
        Создать аккаунт
      </h1>

      <form action={action} className="w-full space-y-4">
        <label className="grid gap-2 text-sm font-medium">
          Логин
          <input
            type="text"
            name="login"
            required
            maxLength={64}
            autoComplete="username"
            className="w-full rounded-md border border-zinc-400 px-3 py-2"
          />
        </label>

        <label className="grid gap-2 text-sm font-medium">
          Пароль
          <input
            type="password"
            name="password"
            required
            minLength={6}
            autoComplete="new-password"
            className="w-full rounded-md border border-zinc-400 px-3 py-2"
          />
        </label>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="cursor-pointer rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-background disabled:opacity-50"
        >
          Создать
        </button>
      </form>

      <Link
        href="/auth"
        className="inline-block text-sm underline underline-offset-4"
      >
        Уже есть аккаунт? Войти
      </Link>
    </section>
  );
}
