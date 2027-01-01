import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Has to reach the database every time.
export const dynamic = 'force-dynamic';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/** Called daily by Vercel (see vercel.json), as Supabase pauses databases that nobody uses. */
export async function GET() {
  const { error } = await supabase.from('site_settings').select('id').limit(1);

  if (error) {
    console.error('Keep-alive query failed:', error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
