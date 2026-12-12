"use client";
import Link from "next/link";

const error = () => {
  return (
    <div
      role="alert"
      className="rounded-md border border-red-200 bg-red-50 px-10 py-8 text-red-800 mx-10 my-10 text-center"
    >
      <p>
        Не удалось загрузить пост, попробуйте{" "}
        <Link className="text-blue-800 hover:text-blue-700 " href={`/posts`}>
          перезагрузиться
        </Link>
      </p>
    </div>
  );
};

export default error;
