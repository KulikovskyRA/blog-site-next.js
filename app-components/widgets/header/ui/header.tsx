import Link from "next/link";
import Image from "next/image";

const Header = () => {
  return (
    <header className="flex h-14 items-center justify-between border-zinc-200 px-4 sm:px-6">
      <Link
        href="/"
        className="flex items-center gap-3 font-semibold"
        aria-label="На главную"
      >
        <Image src="/next.svg" alt="" width={89} height={18} priority />
      </Link>

      <nav className="flex gap-4">
        <Link href="/" className="text-1xl hover:text-zinc-950">
          На главную
        </Link>

        <Link
          // prefetch={false} //prefetch используется для того, чтобы предвыполний фетч и сразу его при клике открыть, это можно отключить есть нужно
          href="/posts"
          className="text-1xl hover:text-zinc-950"
        >
          Посты
        </Link>
      </nav>
    </header>
  );
};

export default Header;
