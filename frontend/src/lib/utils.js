import { clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["tiny", "small"] }] } },
});

export const cn = (...inputs) => twMerge(clsx(inputs));
