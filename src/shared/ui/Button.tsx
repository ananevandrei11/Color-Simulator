import type { ComponentPropsWithoutRef } from "react";
import clsx from "clsx";

const BASE =
  "rounded-xl font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900";

const VARIANTS = {
  primary: "bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20 hover:bg-sky-400",
  secondary: "text-slate-300 ring-1 ring-white/15 hover:bg-white/5 hover:text-white",
};

type Props = ComponentPropsWithoutRef<"button"> & { variant: keyof typeof VARIANTS };

/** Padding and layout come from `className`. */
export function Button({ variant, className, type = "button", ...props }: Props) {
  return <button type={type} className={clsx(BASE, VARIANTS[variant], className)} {...props} />;
}
