import { perspectiveCookieName } from '@sanity/preview-url-secret/constants';
import type { APIRoute } from 'astro';

export const GET: APIRoute = () => {
  const headers = new Headers({ Location: '/' });
  const expired = `${perspectiveCookieName}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None`;
  // Partitioned and normal cookies are stored separately, so clear both.
  headers.append('Set-Cookie', expired);
  headers.append('Set-Cookie', `${expired}; Partitioned`);
  return new Response(null, { status: 307, headers });
};
