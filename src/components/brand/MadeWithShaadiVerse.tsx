import Link from "next/link";
import { ShaadiVerseMark } from "./ShaadiVerseMark";

/**
 * Platform attribution shown on every customer website. It inherits the
 * surrounding text colour so each template can sit it on its own ground.
 */
export function MadeWithShaadiVerse({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm ${className ?? ""}`}
    >
      <ShaadiVerseMark className="size-5 text-current opacity-90" />
      <span className="opacity-80 transition-opacity group-hover:opacity-100">
        Made with <span className="font-brand text-base">ShaadiVerse</span>
      </span>
    </Link>
  );
}
