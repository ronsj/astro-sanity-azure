import { validatePreviewUrl } from '@sanity/preview-url-secret';
import { perspectiveCookieName } from '@sanity/preview-url-secret/constants';
import type { APIRoute } from 'astro';
import { SANITY_API_READ_TOKEN } from 'astro:env/server';
import { sanityClient } from 'sanity:client';
import { createDraftSession, DRAFT_SESSION_MAX_AGE_SECONDS } from './session';

/** Studio calls this with a short-lived secret to switch the iframe to drafts. */
export const GET: APIRoute = async ({ request, cookies, redirect }) => {
  if (!SANITY_API_READ_TOKEN) {
    return new Response('SANITY_API_READ_TOKEN is not set', { status: 500 });
  }

  const { isValid, redirectTo, studioPreviewPerspective } = await validatePreviewUrl(
    sanityClient.withConfig({ token: SANITY_API_READ_TOKEN }),
    request.url,
  );
  if (!isValid) return new Response('Invalid secret', { status: 401 });

  const session = createDraftSession(studioPreviewPerspective ?? 'drafts', SANITY_API_READ_TOKEN);
  cookies.set(perspectiveCookieName, session, {
    httpOnly: true,
    sameSite: 'none', // Studio is on another domain
    secure: true,
    path: '/',
    maxAge: DRAFT_SESSION_MAX_AGE_SECONDS,
    // Safari and others drop cross-site iframe cookies that are not partitioned.
    partitioned:
      request.headers.get('sec-fetch-dest') === 'iframe' &&
      request.headers.get('sec-fetch-site') === 'cross-site',
  });
  return redirect(redirectTo ?? '/', 307);
};
