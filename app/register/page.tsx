import Link from "next/link";

export default function RegisterPage() {
  return (
    <section className="w-full space-y-4">
      <h1 className="text-center text-4xl font-semibold text-zinc-950 sm:text-4xl">
        Создать аккаунт
      </h1>

      <form className="w-full space-y-4">
        <label className="grid gap-2 text-sm font-medium">
          Логин
          <input
            type="text"
            name="login"
            autoComplete="username"
            className="w-full rounded-md border border-zinc-400 px-3 py-2"
          />
        </label>

        <label className="grid gap-2 text-sm font-medium">
          Пароль
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            className="w-full rounded-md border border-zinc-400 px-3 py-2"
          />
        </label>

        <button
          type="submit"
          disabled
          className="cursor-not-allowed rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-background opacity-50"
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
