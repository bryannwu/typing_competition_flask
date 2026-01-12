import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getDb, nowTimestamp } from '../../../lib/db.js';

export const runtime = 'nodejs';

const MAX_RETRIES = 3;
const RETRY_BASE_DELAY_MS = 40;

function isBusyError(error) {
  return error?.code === 'SQLITE_BUSY'
    || error?.code === 'SQLITE_BUSY_SNAPSHOT'
    || error?.code === 'SQLITE_IOERR_BLOCKED';
}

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
  const selectExisting = db.prepare(
    'SELECT id, best_time, best_accuracy, attempts FROM scores WHERE class_name = ? AND student_name = ?'
  );
  const updateBest = db.prepare(
    'UPDATE scores SET best_time = ?, best_accuracy = ?, attempts = ?, updated_at = ? WHERE id = ?'
  );
  const updateAttempts = db.prepare('UPDATE scores SET attempts = ? WHERE id = ?');
  const insertScore = db.prepare(
    'INSERT INTO scores (class_name, student_name, best_time, best_accuracy, attempts, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)'
  );
  const rankStmt = db.prepare(
    'SELECT COUNT(*) + 1 as rank FROM scores WHERE class_name = ? AND best_time < ?'
  );
  const totalStmt = db.prepare('SELECT COUNT(*) as total FROM scores WHERE class_name = ?');

  const submitTx = db.transaction((payload) => {
    const existing = selectExisting.get(payload.className, payload.studentName);

    let isBest = false;
    let bestTime;
    let bestAccuracy;

    if (existing) {
      const newAttempts = existing.attempts + 1;
      if (payload.timeSpent < existing.best_time) {
        updateBest.run(payload.timeSpent, payload.accuracy, newAttempts, payload.now, existing.id);
        isBest = true;
        bestTime = payload.timeSpent;
        bestAccuracy = payload.accuracy;
      } else {
        updateAttempts.run(newAttempts, existing.id);
        bestTime = existing.best_time;
        bestAccuracy = existing.best_accuracy ?? 100;
      }
    } else {
      insertScore.run(
        payload.className,
        payload.studentName,
        payload.timeSpent,
        payload.accuracy,
        payload.now,
        payload.now
      );
      isBest = true;
      bestTime = payload.timeSpent;
      bestAccuracy = payload.accuracy;
    }

    const rankResult = rankStmt.get(payload.className, bestTime);
    const rank = rankResult?.rank ?? 1;

    const totalResult = totalStmt.get(payload.className);
    const total = totalResult?.total ?? 0;

    return {
      isBest,
      bestTime,
      bestAccuracy,
      rank,
      total
    };
  });

  let result;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
    try {
      result = submitTx({ className, studentName, timeSpent, accuracy, now });
      break;
    } catch (error) {
      if (!isBusyError(error) || attempt === MAX_RETRIES - 1) {
        console.error('提交成绩失败:', error);
        return NextResponse.json({ success: false, message: '提交失败，请重试' }, { status: 503 });
      }
      await new Promise((resolve) => setTimeout(resolve, RETRY_BASE_DELAY_MS * (attempt + 1)));
    }
  }

  const message = result.isBest
    ? '恭喜！刷新个人最佳记录！'
    : `完成！当前最佳: ${result.bestTime.toFixed(1)}秒`;

  return NextResponse.json({
    success: true,
    is_best: result.isBest,
    best_time: result.bestTime,
    best_accuracy: result.bestAccuracy,
    rank: result.rank,
    total: result.total,
    message
  });
}
