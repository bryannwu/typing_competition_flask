import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { CLASSES } from '../../lib/constants.js';

export const runtime = 'nodejs';

export async function POST(request) {
  const formData = await request.formData();
  const className = formData.get('class_name');
  const studentName = String(formData.get('student_name') || '').trim();

  if (!className || !CLASSES.includes(className) || !studentName) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  const cookieStore = cookies();
  cookieStore.set('class_name', className, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/'
  });
  cookieStore.set('student_name', studentName, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/'
  });

  return NextResponse.redirect(new URL('/play', request.url));
}
