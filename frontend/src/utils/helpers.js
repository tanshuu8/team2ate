import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind classes without conflicts
 * 40LPA standard utility
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}