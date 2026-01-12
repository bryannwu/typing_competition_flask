import { getDb } from '../../../../lib/db.js';
import { CLASSES } from '../../../../lib/constants.js';

export const runtime = 'nodejs';

function csvEscape(value) {
  if (value === null || value === undefined) return '';
  const stringValue = String(value);
  if (/[",\n\r]/.test(stringValue)) {
    return '"' + stringValue.replace(/"/g, '""') + '"';
  }
  return stringValue;
}

function buildCsv(rows) {
  if (!rows || rows.length === 0) {
    return '';
  }
  const headers = Object.keys(rows[0]);
  const lines = [headers.map(csvEscape).join(',')];
  rows.forEach((row) => {
    const values = headers.map((header) => csvEscape(row[header]));
    lines.push(values.join(','));
  });
  return lines.join('\n');
}

export async function GET(request, { params }) {
  const className = decodeURIComponent(params.class_name || '');
  const db = getDb();

  let rows = [];
  let filename = '';

  if (className === 'all') {
    rows = db.prepare(
      'SELECT class_name as 班级, student_name as 姓名, best_time as 最佳成绩秒, attempts as 尝试次数, created_at as 首次参赛, updated_at as 最佳成绩时间 FROM scores ORDER BY class_name, best_time ASC'
    ).all();
    filename = '全部班级成绩.csv';
  } else {
    if (!CLASSES.includes(className)) {
      return new Response(JSON.stringify({ success: false, message: '班级不存在' }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    rows = db.prepare(
      'SELECT student_name as 姓名, best_time as 最佳成绩秒, attempts as 尝试次数, created_at as 首次参赛, updated_at as 最佳成绩时间 FROM scores WHERE class_name = ? ORDER BY best_time ASC'
    ).all(className);
    filename = `${className}成绩.csv`;
  }

  const csvContent = buildCsv(rows);
  const utf8Bom = '\ufeff';
  const body = rows.length > 0 ? utf8Bom + csvContent : '';

  return new Response(body, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8-sig',
      'Content-Disposition': `attachment; filename=${filename}`
    }
  });
}
