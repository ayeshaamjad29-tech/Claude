import type { CSSProperties } from "react";

/**
 * The scalloped shamiana valance that joins two sections: the section above
 * appears to hang over the one below, edged with gota beads.
 */
export function Jhalar({ fill, bead }: { fill: string; bead: string }) {
  return (
    <div
      aria-hidden
      className="jh-jhalar absolute inset-x-0 top-0"
      style={{ "--jhalar-fill": fill, "--jhalar-bead": bead } as CSSProperties}
    />
  );
}
