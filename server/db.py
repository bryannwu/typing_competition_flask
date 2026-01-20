import os
import sqlite3
from datetime import datetime
from pathlib import Path

from flask import g

try:
    from .constants import CHAR_COUNT, HOME_ROW_RATIO
except ImportError:  # Allow running as a script from the server/ directory.
    from constants import CHAR_COUNT, HOME_ROW_RATIO

BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / 'data' / 'scores.db'


def format_timestamp(value):
    return value.strftime('%Y-%m-%d %H:%M:%S')


def init_db(conn):
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS scores (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          class_name TEXT NOT NULL,
          student_name TEXT NOT NULL,
          best_time REAL NOT NULL,
          best_accuracy INTEGER DEFAULT 100,
          attempts INTEGER DEFAULT 1,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(class_name, student_name)
        )
        """
    )

    columns = conn.execute('PRAGMA table_info(scores)').fetchall()
    has_accuracy = any(column['name'] == 'best_accuracy' for column in columns)
    if not has_accuracy:
        conn.execute('ALTER TABLE scores ADD COLUMN best_accuracy INTEGER DEFAULT 100')

    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        )
        """
    )

    conn.execute(
        'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
        ('char_count', str(CHAR_COUNT))
    )
    conn.execute(
        'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
        ('home_ratio', str(HOME_ROW_RATIO))
    )

    conn.execute('CREATE INDEX IF NOT EXISTS idx_class_name ON scores(class_name)')
    conn.execute('CREATE INDEX IF NOT EXISTS idx_best_time ON scores(class_name, best_time)')

    conn.commit()


def get_db():
    db = g.get('db')
    if db is None:
        os.makedirs(DB_PATH.parent, exist_ok=True)
        # Increase connection timeout for better concurrency handling
        db = sqlite3.connect(DB_PATH, timeout=30, check_same_thread=False)
        db.row_factory = sqlite3.Row

        # WAL mode for better concurrent read performance
        db.execute('PRAGMA journal_mode = WAL')

        # Increase busy timeout to 30 seconds
        db.execute('PRAGMA busy_timeout = 30000')

        # Synchronous = NORMAL for better performance with WAL
        db.execute('PRAGMA synchronous = NORMAL')

        # Increase cache size (default is 2MB, set to 10MB)
        db.execute('PRAGMA cache_size = -10000')

        # Enable WAL autocheckpoint at 1000 pages
        db.execute('PRAGMA wal_autocheckpoint = 1000')

        # Set temp_store to memory for better performance
        db.execute('PRAGMA temp_store = MEMORY')

        init_db(db)
        g.db = db

    return db


def get_setting(key, default_value=None):
    db = get_db()
    row = db.execute('SELECT value FROM settings WHERE key = ?', (key,)).fetchone()
    if row is None:
        return default_value
    return row['value']


def set_setting(key, value):
    db = get_db()
    db.execute('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', (key, str(value)))
    db.commit()


def now_timestamp():
    return format_timestamp(datetime.now())
