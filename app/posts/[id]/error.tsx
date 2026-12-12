"use client";

const error = ({ retry }: { retry: () => void }) => {
  return (
    <div className="flex, justify-center w-[100%]" role="alert">
      <div className="rounded-md border border-red-200 bg-red-50 px-10 py-8 text-red-800 mx-10 my-10 text-center">
        Не удалось загрузить пост, попробуйте{" "}
        <p className="text-blue-800 hover:text-blue-700 " onClick={retry}>
          перезагрузиться
        </p>
      </div>
    </div>
  );
};

export default error;
