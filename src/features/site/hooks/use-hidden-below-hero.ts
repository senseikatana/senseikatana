import { useEffect, useState } from 'react';

/**
 * jonmircha.com-style site bar: on the home page the bar stays off-screen while
 * the hero (`#top`) is in view and slides in once the visitor scrolls past it.
 * Returns `true` while the bar should be hidden.
 *
 * Enabled only on the home page — every other page has no hero to yield to, so
 * the bar is always visible there.
 */
export function useHiddenBelowHero(enabled: boolean): boolean {
  const [hidden, setHidden] = useState(enabled);

  useEffect(() => {
    if (!enabled) {
      setHidden(false);
      return;
    }
    if (typeof IntersectionObserver === 'undefined') {
      setHidden(false);
      return;
    }
    const hero = document.getElementById('top');
    if (!hero) {
      setHidden(false);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => setHidden(entry.isIntersecting), {
      threshold: 0,
    });

    observer.observe(hero);
    return () => observer.disconnect();
  }, [enabled]);

  return hidden;
}
