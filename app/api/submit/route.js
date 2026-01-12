import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getDb, nowTimestamp } from '../../../lib/db.js';

export const runtime = 'nodejs';

export async function POST(request) {
  const cookieStore = cookies();
  const className = cookieStore.get('class_name')?.value;
  const studentName = cookieStore.get('student_name')?.value;

  if (!className || !studentName) {
    return NextResponse.json({ success: false, message: '请先登录' }, { status: 401 });
  }

  let data;
  try {
    data = await request.json();
  } catch (error) {
    return NextResponse.json({ success: false, message: '数据格式错误' }, { status: 400 });
  }

  const timeSpent = Number(data?.time);
  const accuracyInput = Number.parseInt(data?.accuracy, 10);

  if (!Number.isFinite(timeSpent)) {
    return NextResponse.json({ success: false, message: '数据格式错误' }, { status: 400 });
  }

  if (timeSpent <= 0) {
    return NextResponse.json({ success: false, message: '无效的时间' }, { status: 400 });
  }

  const accuracy = Number.isFinite(accuracyInput)
    ? Math.max(0, Math.min(100, accuracyInput))
    : 100;

  const db = getDb();
  const now = nowTimestamp();

  const existing = db.prepare(
    'SELECT id, best_time, best_accuracy, attempts FROM scores WHERE class_name = ? AND student_name = ?'
  ).get(className, studentName);

  let isBest = false;
  let bestTime;
  let bestAccuracy;

  if (existing) {
    const newAttempts = existing.attempts + 1;
    if (timeSpent < existing.best_time) {
      db.prepare(
        'UPDATE scores SET best_time = ?, best_accuracy = ?, attempts = ?, updated_at = ? WHERE id = ?'
      ).run(timeSpent, accuracy, newAttempts, now, existing.id);
      isBest = true;
      bestTime = timeSpent;
      bestAccuracy = accuracy;
    } else {
      db.prepare('UPDATE scores SET attempts = ? WHERE id = ?').run(newAttempts, existing.id);
      bestTime = existing.best_time;
      bestAccuracy = existing.best_accuracy ?? 100;
    }
  } else {
    db.prepare(
      'INSERT INTO scores (class_name, student_name, best_time, best_accuracy, attempts, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)'
    ).run(className, studentName, timeSpent, accuracy, now, now);
    isBest = true;
    bestTime = timeSpent;
    bestAccuracy = accuracy;
  }

  const rankResult = db.prepare(
    'SELECT COUNT(*) + 1 as rank FROM scores WHERE class_name = ? AND best_time < ?'
  ).get(className, bestTime);
  const rank = rankResult?.rank ?? 1;

  const totalResult = db.prepare('SELECT COUNT(*) as total FROM scores WHERE class_name = ?').get(className);
  const total = totalResult?.total ?? 0;

  const message = isBest
    ? '恭喜！刷新个人最佳记录！'
    : `完成！当前最佳: ${bestTime.toFixed(1)}秒`;

  return NextResponse.json({
    success: true,
    is_best: isBest,
    best_time: bestTime,
    best_accuracy: bestAccuracy,
    rank,
    total,
    message
  });
}
