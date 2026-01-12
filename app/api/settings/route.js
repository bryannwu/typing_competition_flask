import { NextResponse } from 'next/server';
import { getSetting, setSetting } from '../../../lib/db.js';
import { ADMIN_PASSWORD, CHAR_COUNT } from '../../../lib/constants.js';

export const runtime = 'nodejs';

export async function GET() {
  const charCount = parseInt(getSetting('char_count', CHAR_COUNT), 10);
  return NextResponse.json({
    success: true,
    char_count: Number.isFinite(charCount) ? charCount : CHAR_COUNT
  });
}

export async function POST(request) {
  let data;
  try {
    data = await request.json();
  } catch (error) {
    return NextResponse.json({ success: false, message: '数据格式错误' }, { status: 400 });
  }

  const password = data?.password || '';
  const charCountValue = data?.char_count;

  if (password !== ADMIN_PASSWORD) {
    return NextResponse.json({ success: false, message: '密码错误' }, { status: 401 });
  }

  const charCount = Number.parseInt(charCountValue, 10);
  if (!Number.isFinite(charCount)) {
    return NextResponse.json({ success: false, message: '无效的字符数' }, { status: 400 });
  }

  if (charCount < 10 || charCount > 200) {
    return NextResponse.json({ success: false, message: '字符数必须在 10-200 之间' }, { status: 400 });
  }

  setSetting('char_count', charCount);

  return NextResponse.json({
    success: true,
    message: `设置已更新：每局字符数 = ${charCount}`
  });
}
