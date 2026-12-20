import type { AnchorHTMLAttributes } from 'react';

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { to: string };

/** A plain anchor: every page is its own Astro route, so navigation is a normal page load. */
export function Link({ to, ...rest }: LinkProps) {
  return <a href={to} {...rest} />;
}
