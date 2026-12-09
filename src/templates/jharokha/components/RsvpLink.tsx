"use client";

import { useEffect, useState } from "react";

/**
 * A floating RSVP link for long pages: shown once the guest has scrolled past
 * the hero, and hidden again while the RSVP section itself is on screen.
 */
export function RsvpLink() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("jh-hero");
    const rsvp = document.getElementById("rsvp");
    if (!hero || !rsvp) return;

    let heroOnScreen = true;
    let rsvpOnScreen = false;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) heroOnScreen = entry.isIntersecting;
        else rsvpOnScreen = entry.isIntersecting;
      }
      setVisible(!heroOnScreen && !rsvpOnScreen);
    });
    observer.observe(hero);
    observer.observe(rsvp);
    return () => observer.disconnect();
  }, []);

  return (
    <a
      href="#rsvp"
      inert={!visible}
      className={`fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 inline-flex min-h-12 items-center rounded-full bg-jh-accent px-6 font-medium text-white shadow-[0_10px_30px_rgba(51,16,26,0.35)] transition duration-300 ${visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}
    >
      RSVP
    </a>
  );
}
