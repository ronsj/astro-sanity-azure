import type { ClientPerspective, QueryParams } from '@sanity/client';
import { perspectiveCookieName } from '@sanity/preview-url-secret/constants';
import type { AstroCookies } from 'astro';
import { SANITY_API_READ_TOKEN } from 'astro:env/server';
import { sanityClient } from 'sanity:client';

/** The static build never reads cookies, so it always returns false there. */
export function isDraftMode(cookies: AstroCookies): boolean {
  return __PREVIEW__ && cookies.has(perspectiveCookieName);
}

/** Cookie value is a name such as "drafts", or a list of content releases. */
function parsePerspective(value: string | undefined): ClientPerspective {
  if (!value) return 'drafts';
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
  if (!isDraftMode(cookies)) {
    return sanityClient.fetch<T>(query, params, { perspective: 'published', stega: false });
  }
  if (!SANITY_API_READ_TOKEN) {
    throw new Error('SANITY_API_READ_TOKEN is required in draft mode.');
  }
  return sanityClient.fetch<T>(query, params, {
    perspective: parsePerspective(cookies.get(perspectiveCookieName)?.value),
    stega: true,
    resultSourceMap: 'withKeyArraySelector',
    token: SANITY_API_READ_TOKEN,
    useCdn: false,
  });
}
