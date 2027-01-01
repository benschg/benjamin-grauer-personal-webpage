export interface Video {
  id: string;
  title: string;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" };

const decode = (text: string) => text.replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, name: string) => ENTITIES[name]);

/**
 * Reads the videos from the feed that YouTube offers for every playlist. A video that is in
 * the playlist more than once is returned once.
 */
export function parseVideos(feed: string): Video[] {
  const videos = new Map<string, Video>();
  for (const [, entry] of feed.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = entry.match(/<yt:videoId>([\w-]+)<\/yt:videoId>/)?.[1];
    const title = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1];
    if (id && !videos.has(id)) videos.set(id, { id, title: decode(title ?? 'Untitled') });
  }
  return [...videos.values()];
}

/** The latest videos of a playlist, or null if YouTube does not answer. Asks at most once an hour. */
export async function fetchVideos(playlistId: string): Promise<Video[] | null> {
  try {
    const response = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Status ${response.status}`);
    return parseVideos(await response.text());
  } catch (error) {
    console.error('Failed to fetch the videos:', error);
    return null;
  }
}
