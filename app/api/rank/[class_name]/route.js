import { NextResponse } from 'next/server';
import { getDb } from '../../../../lib/db.js';
import { CLASSES } from '../../../../lib/constants.js';

export const runtime = 'nodejs';

export async function GET(request, { params }) {
  const className = decodeURIComponent(params.class_name || '');
  if (!CLASSES.includes(className)) {
    return NextResponse.json({ success: false, message: '班级不存在' }, { status: 400 });
  }

  const { searchParams } = new URL(request.url);
  const limitParam = searchParams.get('limit');
  const limit = limitParam === null ? 20 : Number.parseInt(limitParam, 10);

  const db = getDb();
  let students;

  if (Number.isFinite(limit) && limit > 0) {
    students = db.prepare(
      'SELECT student_name as name, best_time, best_accuracy, attempts, created_at, updated_at FROM scores WHERE class_name = ? ORDER BY best_time ASC LIMIT ?'
    ).all(className, limit);
  } else {
    students = db.prepare(
      'SELECT student_name as name, best_time, best_accuracy, attempts, created_at, updated_at FROM scores WHERE class_name = ? ORDER BY best_time ASC'
    ).all(className);
  }

  const totalResult = db.prepare('SELECT COUNT(*) as total FROM scores WHERE class_name = ?').get(className);
  const total = totalResult?.total ?? 0;

  return NextResponse.json({
    success: true,
    class_name: className,
    students,
    total
  });
}
