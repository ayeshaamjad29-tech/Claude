import type { Metadata } from "next";
import { nastaliq } from "@/lib/fonts";

/*
 * Everything under /build/<key> belongs to one couple's private edit link:
 * never indexed, and the address is not sent to other sites as a referrer.
 */
export const metadata: Metadata = {
  title: "Builder",
  robots: { index: false, follow: false },
  referrer: "same-origin",
};

export default function BuilderKeyLayout({ children }: LayoutProps<"/build/[key]">) {
  return <div className={nastaliq.variable}>{children}</div>;
}
