import { NextResponse } from 'next/server';
import { getSetting } from '../../../lib/db.js';
import { PRACTICE_KEYS, OTHER_KEYS, CHAR_COUNT } from '../../../lib/constants.js';

export const runtime = 'nodejs';

function randomChar(pool) {
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
}

export async function GET() {
  const charCount = parseInt(getSetting('char_count', CHAR_COUNT), 10);
  const count = Number.isFinite(charCount) ? charCount : CHAR_COUNT;
  let chars = '';

  for (let i = 0; i < count; i += 1) {
    if (Math.random() < 0.8) {
      chars += randomChar(PRACTICE_KEYS);
    } else {
      chars += randomChar(OTHER_KEYS);
    }
  }

  return NextResponse.json({
    chars,
    count: chars.length
  });
}
