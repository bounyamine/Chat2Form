/** Neon HTTP driver often fails with channel_binding=require on local Node. */
export function normalizeDatabaseUrl(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.searchParams.delete("channel_binding");
    return parsed.toString();
  } catch {
    return url.replace(/[?&]channel_binding=[^&]+/g, "");
  }
}
