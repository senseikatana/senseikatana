import { useEffect, useState, type ComponentType } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { completeSignIn } from '@/integrations/autobase/client';

/*
 * React islands mounted by the Astro pages. Each island is its own React root,
 * so they share one QueryClient in the browser: the CV, projects and skills are
 * fetched once per page no matter how many islands read them. One file per
 * island keeps each page's bundle to what it renders.
 */

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: 1, refetchOnWindowFocus: false },
      mutations: { retry: 0 },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

function getQueryClient(): QueryClient {
  // A fresh client per server render, one shared client in the browser.
  if (typeof window === 'undefined') return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}

let signInChecked = false;

/** Finishes confirmation and provider links that come back to the site, once per page load. */
function useCompleteSignIn() {
  useEffect(() => {
    if (signInChecked) return;
    signInChecked = true;
    completeSignIn().catch(() => undefined);
  }, []);
}

export function island<P extends object>(Component: ComponentType<P>, name: string) {
  function Island(props: P) {
    const [client] = useState(getQueryClient);
    useCompleteSignIn();
    return (
      <QueryClientProvider client={client}>
        <Component {...props} />
      </QueryClientProvider>
    );
  }
  Island.displayName = `${name}Island`;
  return Island;
}
