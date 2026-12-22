import type { ClientPerspective, QueryParams } from '@sanity/client';
import { perspectiveCookieName } from '@sanity/preview-url-secret/constants';
import type { AstroCookies } from 'astro';
import { SANITY_API_READ_TOKEN } from 'astro:env/server';
import { sanityClient } from 'sanity:client';
import { readDraftSession } from '../preview/session';

/**
 * The perspective from a genuine draft-mode cookie, or null when the request
 * is not in draft mode. The static build never reads cookies, so it is always
 * null there. A cookie that was not signed by enable.ts is ignored.
 */
function draftPerspective(cookies: AstroCookies): string | null {
  if (!__PREVIEW__ || !SANITY_API_READ_TOKEN) return null;
  return readDraftSession(cookies.get(perspectiveCookieName)?.value, SANITY_API_READ_TOKEN);
}

export function isDraftMode(cookies: AstroCookies): boolean {
  return draftPerspective(cookies) !== null;
}

/** Perspective is a name such as "drafts", or a list of content releases. */
function parsePerspective(value: string): ClientPerspective {
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed as ClientPerspective;
  } catch {
    // Not JSON, so it is a plain name or a comma-separated list.
  }
  return (value.includes(',') ? value.split(',') : value) as ClientPerspective;
}

/** Fetches published content, or drafts with click-to-edit data in draft mode. */
export async function loadQuery<T>(
  cookies: AstroCookies,
  query: string,
  params: QueryParams = {},
): Promise<T> {
  const perspective = draftPerspective(cookies);
  if (perspective === null) {
    return sanityClient.fetch<T>(query, params, { perspective: 'published', stega: false });
  }
  return sanityClient.fetch<T>(query, params, {
    perspective: parsePerspective(perspective),
    stega: true,
    resultSourceMap: 'withKeyArraySelector',
    token: SANITY_API_READ_TOKEN,
    useCdn: false,
  });
}
