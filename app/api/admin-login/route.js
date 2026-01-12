import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ADMIN_PASSWORD } from '../../../lib/constants.js';

export const runtime = 'nodejs';

export async function POST(request) {
  let data;
  try {
    data = await request.json();
  } catch (error) {
    return NextResponse.json({ success: false, message: '数据格式错误' }, { status: 400 });
  }

  const password = data?.password || '';

  if (password !== ADMIN_PASSWORD) {
    return NextResponse.json({ success: false, message: '密码错误' }, { status: 401 });
  }

  // Set admin verified cookie
  const cookieStore = cookies();
  cookieStore.set('admin_verified', 'true', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 // 24 hours
  });

  return NextResponse.json({ success: true, message: '登录成功' });
}
