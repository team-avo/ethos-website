/** A YouTube or Vimeo address -> the address of its player, or null for anything else. */
export function videoEmbed(address: string): string | null {
  let url: URL;
  try {
    url = new URL(address.trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m)\./, '');
  const parts = url.pathname.split('/').filter(Boolean);

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const at = parts.findIndex((part) => /^\d+$/.test(part));
    if (at === -1) return null;
    // Unlisted videos: vimeo.com/<id>/<code>, or ?h=<code> on the player's address.
    const code = url.searchParams.get('h') ?? parts[at + 1];
    const unlisted = code && /^[a-z0-9]+$/i.test(code) ? `&h=${code}` : '';
    return `https://player.vimeo.com/video/${parts[at]}?dnt=1${unlisted}`;
  }

  let id: string | null | undefined;
  if (host === 'youtu.be') id = parts[0];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com')
    id =
      url.searchParams.get('v') ?? (/^(embed|shorts|live)$/.test(parts[0] ?? '') ? parts[1] : null);
  return id && /^[\w-]{6,}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}
