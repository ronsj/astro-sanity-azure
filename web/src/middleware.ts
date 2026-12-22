import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (__PREVIEW__) {
    // Only Studio may embed the preview, and nobody should index or cache it.
    response.headers.set('Content-Security-Policy', `frame-ancestors 'self' ${__STUDIO_ORIGIN__}`);
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    response.headers.set('Cache-Control', 'private, no-store');
  }
  return response;
});
