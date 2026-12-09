/**
 * Take the couple to a field, opening whatever hides it first (such as a
 * collapsed event). Parts of the builder that hide fields listen for the
 * "builder:reveal" event and open themselves when the id is one of theirs.
 */
export const REVEAL_EVENT = "builder:reveal";

export function revealField(id: string) {
  window.dispatchEvent(new CustomEvent<string>(REVEAL_EVENT, { detail: id }));
  // Give a panel that just opened a frame to render before focusing.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const field = document.getElementById(id);
      field?.focus();
      field?.scrollIntoView({ block: "center" });
    }),
  );
}
