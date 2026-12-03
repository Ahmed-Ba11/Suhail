/**
 * Per-request record of what the tools actually returned. The model may only cite
 * place ids and links that are in here; everything else is dropped silently.
 */
export class ToolLedger {
  readonly placeIds = new Set<string>();
  readonly urls = new Set<string>();
  /** Live Google fields reached the model in this request → the reply must carry Google attribution. */
  googleUsed = false;
  readonly googleUris = new Set<string>();
  markGoogle(uri: string | null | undefined) {
    this.googleUsed = true;
    if (uri) this.googleUris.add(uri);
  }
  addPlace(id: string) { this.placeIds.add(id); }
  addUrl(u: string | null | undefined) { if (u && isSafeLink(u)) this.urls.add(u); }
}

export function isSafeLink(u: string): boolean {
  try {
    const x = new URL(u);
    return x.protocol === "https:" || (x.protocol === "tel:" && /^tel:\+?[0-9]{5,15}$/.test(u));
  } catch {
    return false;
  }
}
