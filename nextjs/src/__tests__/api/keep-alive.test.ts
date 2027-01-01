import { beforeEach, describe, expect, it, vi } from 'vitest';
import vercel from '../../../vercel.json';

const limit = vi.hoisted(() => vi.fn());
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({ from: () => ({ select: () => ({ limit }) }) }),
}));

import { GET } from '@/app/api/keep-alive/route';

describe('keep-alive job', () => {
  beforeEach(() => vi.clearAllMocks());

  it('is scheduled', () => {
    expect(vercel.crons.map(({ path }) => path)).toContain('/api/keep-alive');
  });

  it('queries the database', async () => {
    limit.mockResolvedValue({ error: null });
    expect((await GET()).status).toBe(200);
    expect(limit).toHaveBeenCalledOnce();
  });

  it('reports a failure, so that it shows up in Vercel', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    limit.mockResolvedValue({ error: { message: 'paused' } });
    expect((await GET()).status).toBe(500);
  });
});
