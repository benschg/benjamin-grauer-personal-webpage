import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchVideos, parseVideos } from '@/lib/youtube';

const entry = (id: string, title: string) =>
  `<entry><id>yt:video:${id}</id><yt:videoId>${id}</yt:videoId><title>${title}</title></entry>`;
const feed = (...entries: string[]) => `<feed><title>A playlist</title>${entries.join('\n')}</feed>`;

describe('parseVideos', () => {
  it('reads the videos in their order', () => {
    expect(parseVideos(feed(entry('a-1', 'First'), entry('b_2', 'Second')))).toEqual([
      { id: 'a-1', title: 'First' },
      { id: 'b_2', title: 'Second' },
    ]);
  });

  it('returns a video only once', () => {
    expect(parseVideos(feed(entry('a', 'First'), entry('b', 'Second'), entry('a', 'First')))).toHaveLength(2);
  });

  it('decodes titles', () => {
    expect(parseVideos(feed(entry('a', 'Smoke &amp; fire &quot;2&quot; &#39;v1&#39;')))[0].title).toBe(
      `Smoke & fire "2" 'v1'`
    );
  });

  it('finds nothing in a feed without videos', () => {
    expect(parseVideos(feed())).toEqual([]);
  });
});

describe('fetchVideos', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('asks for the playlist', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(feed(entry('a', 'First'))));
    vi.stubGlobal('fetch', fetchMock);
    expect(await fetchVideos('PL123')).toEqual([{ id: 'a', title: 'First' }]);
    expect(fetchMock.mock.calls[0][0]).toContain('playlist_id=PL123');
  });

  it.each([
    ['does not answer', () => Promise.reject(new Error('offline'))],
    ['answers with an error', () => Promise.resolve(new Response('', { status: 404 }))],
  ])('returns null if YouTube %s', async (_, answer) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn(answer));
    expect(await fetchVideos('PL123')).toBeNull();
  });
});
