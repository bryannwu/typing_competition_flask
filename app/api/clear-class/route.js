import { NextResponse } from 'next/server';
import { getDb } from '../../../lib/db.js';
import { CLASSES, ADMIN_PASSWORD } from '../../../lib/constants.js';

export const runtime = 'nodejs';

export async function POST(request) {
  let data;
  try {
    data = await request.json();
  } catch (error) {
    return NextResponse.json({ success: false, message: '数据格式错误' }, { status: 400 });
  }

  const className = data?.class_name || '';
  const password = data?.password || '';

  if (password !== ADMIN_PASSWORD) {
    return NextResponse.json({ success: false, message: '密码错误' }, { status: 401 });
  }

  if (!CLASSES.includes(className)) {
    return NextResponse.json({ success: false, message: '班级不存在' }, { status: 400 });
  }

  const db = getDb();
  const oldCount = db.prepare('SELECT COUNT(*) as cnt FROM scores WHERE class_name = ?').get(className)?.cnt ?? 0;
  db.prepare('DELETE FROM scores WHERE class_name = ?').run(className);

  return NextResponse.json({
    success: true,
    message: `已清空 ${className} 的所有数据（共 ${oldCount} 条记录）`
  });
}
