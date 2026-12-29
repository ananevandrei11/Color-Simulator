import type { ComponentPropsWithoutRef } from "react";
import clsx from "clsx";

export function Card({ className, ...props }: ComponentPropsWithoutRef<"section">) {
  return (
    <section
      className={clsx(
        "mx-auto mt-8 flex w-[calc(100%-2rem)] max-w-md flex-col gap-6 rounded-3xl bg-slate-900/80 p-4 shadow-2xl ring-1 ring-white/10 sm:p-8",
        className,
      )}
      {...props}
    />
  );
}
