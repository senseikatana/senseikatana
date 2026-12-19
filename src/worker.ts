interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

interface Env {
  ASSETS: AssetsBinding;
}

const CANONICAL_ORIGIN = 'https://senseikatana.com';
const CANONICAL_HOST = new URL(CANONICAL_ORIGIN).hostname;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const hostname = url.hostname.toLowerCase();
    const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';

    // Keep the apex as the only public origin: http, www and any preview host
    // permanently redirect to https://senseikatana.com, preserving path + query.
    if (!isLocal && (url.protocol !== 'https:' || hostname !== CANONICAL_HOST)) {
      return Response.redirect(
        new URL(url.pathname + url.search, CANONICAL_ORIGIN).toString(),
        301,
      );
    }

    return env.ASSETS.fetch(request);
  },
};
