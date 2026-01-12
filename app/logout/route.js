import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET(request) {
  const response = NextResponse.redirect(new URL('/', request.url));
  response.cookies.set('class_name', '', { path: '/', expires: new Date(0) });
  response.cookies.set('student_name', '', { path: '/', expires: new Date(0) });
  return response;
}
