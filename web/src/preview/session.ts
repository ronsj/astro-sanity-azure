import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * The draft-mode cookie is signed so that only a browser that passed the
 * Studio secret check in enable.ts can switch the preview to drafts. The
 * cookie name is a public constant, so an unsigned value could be set by hand.
 */

/** How long a draft session lasts before the editor must reopen Presentation. */
export const DRAFT_SESSION_MAX_AGE_SECONDS = 12 * 60 * 60;

const b64 = (input: string | Buffer) => Buffer.from(input).toString('base64url');

/** A key derived from the read token, so no second secret needs configuring. */
function signingKey(token: string): Buffer {
  return createHmac('sha256', token).update('draft-session').digest();
}

function signature(token: string, payload: string): string {
  return b64(createHmac('sha256', signingKey(token)).update(payload).digest());
}

/** Produces the cookie value: base64url(perspective).expiresAt.signature */
export function createDraftSession(perspective: string, token: string): string {
  const expiresAt = Math.floor(Date.now() / 1000) + DRAFT_SESSION_MAX_AGE_SECONDS;
  const payload = `${b64(perspective)}.${expiresAt}`;
  return `${payload}.${signature(token, payload)}`;
}

/** Returns the perspective if the cookie is genuine and unexpired, else null. */
export function readDraftSession(value: string | undefined, token: string): string | null {
  if (!value) return null;
  const parts = value.split('.');
  if (parts.length !== 3) return null;
  const [encodedPerspective, expiresAt, given] = parts;

  const expected = signature(token, `${encodedPerspective}.${expiresAt}`);
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  if (!/^\d+$/.test(expiresAt) || Number(expiresAt) < Date.now() / 1000) return null;

  return Buffer.from(encodedPerspective, 'base64url').toString();
}
