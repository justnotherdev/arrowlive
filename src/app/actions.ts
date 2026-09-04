'use server';

import { cookies } from 'next/headers';

export async function setTheme(theme: 'dark' | 'light') {
  const jar = await cookies();
  jar.set('arrowlive-theme', theme, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  });
}
