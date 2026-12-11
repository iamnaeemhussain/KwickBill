/**
 * Logo source for client-facing pages (pay page, print view): the uploaded
 * logo — served from GET /logo — wins over the settings logo_url, matching
 * the PDF renderer and the Settings screen ("Used only when no logo is
 * uploaded").
 */
export function resolveLogoSrc(
  hasUploadedLogo: boolean,
  logoUrl: string | null | undefined
): string | null {
  return hasUploadedLogo ? '/logo' : logoUrl || null;
}
