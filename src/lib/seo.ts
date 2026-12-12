import { useEffect } from 'react';

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
}

function upsert(attribute: 'name' | 'property', key: string, content: string) {
  const selector = `meta[${attribute}="${key}"]`;
  const element = document.head.querySelector<HTMLMetaElement>(selector);
  const previous = element?.getAttribute('content') ?? null;

  if (element) element.setAttribute('content', content);
  else {
    const created = document.createElement('meta');
    created.setAttribute(attribute, key);
    created.setAttribute('content', content);
    document.head.appendChild(created);
  }

  return () => {
    const current = document.head.querySelector<HTMLMetaElement>(selector);
    if (!current) return;
    if (previous === null) current.remove();
    else current.setAttribute('content', previous);
  };
}

function absolute(value: string): string {
  try {
    return new URL(value, window.location.origin).href;
  } catch {
    return value;
  }
}

/** Per-page title, description and share tags, restored when the page unmounts. */
export function usePageMeta({
  title,
  description,
  path,
  image,
  imageAlt,
  type = 'article',
}: PageMeta) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;

    const url = absolute(path);
    const imageUrl = image ? absolute(image) : '';

    const cleanups = [
      upsert('name', 'description', description),
      upsert('property', 'og:title', title),
      upsert('property', 'og:description', description),
      upsert('property', 'og:type', type),
      upsert('property', 'og:url', url),
      upsert('name', 'twitter:title', title),
      upsert('name', 'twitter:description', description),
    ];

    if (imageUrl) {
      cleanups.push(upsert('property', 'og:image', imageUrl));
      cleanups.push(upsert('property', 'og:image:alt', imageAlt || title));
      cleanups.push(upsert('name', 'twitter:image', imageUrl));
    }

    return () => {
      document.title = previousTitle;
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [title, description, path, image, imageAlt, type]);
}
