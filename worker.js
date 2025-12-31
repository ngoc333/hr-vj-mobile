// Worker script to handle SPA routing for Cloudflare Workers
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // If the path is a file (has extension), try to serve it
    if (pathname.includes('.')) {
      return env.ASSETS.fetch(request);
    }

    // For all other paths, serve index.html (SPA routing)
    const indexRequest = new Request(new URL('/index.html', request.url), request);
    return env.ASSETS.fetch(indexRequest);
  }
};

