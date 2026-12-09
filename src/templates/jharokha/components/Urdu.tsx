import type { ReactNode } from "react";

/** Urdu text: Nastaliq, right-to-left, with the line height the script needs. */
export function Urdu({
  children,
  as: Tag = "span",
  className = "",
}: {
  children: ReactNode;
  as?: "span" | "p" | "h2";
  className?: string;
}) {
  return (
    <Tag lang="ur" dir="rtl" className={`font-jh-urdu leading-[2.1] ${className}`}>
      {children}
    </Tag>
  );
}
