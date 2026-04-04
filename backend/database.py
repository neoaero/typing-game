from __future__ import annotations
import os
import sqlite3
from datetime import datetime

DB_PATH = os.path.abspath(
    os.path.join(os.path.dirname(__file__), '..', 'data', 'typing_game.db')
)
DATABASE_URL = os.environ.get('DATABASE_URL', '')


def _is_postgres() -> bool:
    return bool(DATABASE_URL)


# ── PostgreSQL 래퍼 (sqlite3 인터페이스 호환) ────────────

class _PgRow(dict):
    """pg8000 튜플 행을 sqlite3.Row처럼 키 접근 가능한 dict로 변환"""
    pass


class _PgCursor:
    def __init__(self, raw_cur, is_insert: bool = False):
        self._cur = raw_cur
        self._lastrowid: int | None = None
        if is_insert:
            # RETURNING id 로 삽입된 PK 획득
            row = raw_cur.fetchone()
            self._lastrowid = row[0] if row else None

    @property
    def lastrowid(self) -> int | None:
        return self._lastrowid

    def _to_row(self, raw) -> _PgRow | None:
        if raw is None:
            return None
        cols = [d[0] for d in self._cur.description]
        row = _PgRow(zip(cols, raw))
        # datetime → str 변환 (JSON 직렬화 호환)
        for k, v in row.items():
            if isinstance(v, datetime):
                row[k] = v.strftime('%Y-%m-%d %H:%M:%S')
        return row

    def fetchone(self) -> _PgRow | None:
        return self._to_row(self._cur.fetchone())

    def fetchall(self) -> list[_PgRow]:
        return [self._to_row(r) for r in self._cur.fetchall()]


class _PgConnection:
    """pg8000 연결을 sqlite3 스타일로 래핑"""

    def __init__(self):
        self._conn = self._connect()

    @staticmethod
    def _connect():
        import pg8000
        from urllib.parse import urlparse, parse_qs

        url = DATABASE_URL.replace('postgresql+pg8000://', 'postgresql://')
        parsed = urlparse(url)
        qs = parse_qs(parsed.query)
        unix_sock = qs.get('unix_sock', [None])[0]

        kwargs: dict = {
            'user':     parsed.username,
            'password': parsed.password,
            'database': parsed.path.lstrip('/'),
        }
        if unix_sock:
            kwargs['unix_sock'] = unix_sock
        else:
            kwargs['host'] = parsed.hostname or 'localhost'
            if parsed.port:
                kwargs['port'] = parsed.port

        return pg8000.connect(**kwargs)

    def execute(self, sql: str, params: tuple = ()) -> _PgCursor:
        sql_pg = sql.replace('?', '%s')
        is_insert = sql_pg.strip().upper().startswith('INSERT')
        if is_insert and 'RETURNING' not in sql_pg.upper():
            sql_pg += ' RETURNING id'
        cur = self._conn.cursor()
        cur.execute(sql_pg, list(params))
        return _PgCursor(cur, is_insert)

    def executescript(self, script: str):
        """세미콜론 구분 다중 SQL 실행 (DDL 전용)"""
        cur = self._conn.cursor()
        try:
            for stmt in [s.strip() for s in script.split(';') if s.strip()]:
                cur.execute(stmt)
            self._conn.commit()
        except Exception:
            self._conn.rollback()
            raise

    def commit(self):
        self._conn.commit()

    def close(self):
        self._conn.close()


# ── DDL ─────────────────────────────────────────────

_SQLITE_DDL = """
    CREATE TABLE IF NOT EXISTS users (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        username      TEXT    NOT NULL UNIQUE,
        password_hash TEXT    NOT NULL,
        created_at    TEXT    DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS scores (
        id           INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id      INTEGER NOT NULL REFERENCES users(id),
        mode         TEXT    NOT NULL,
        lang         TEXT    NOT NULL,
        score        INTEGER NOT NULL,
        duration_sec INTEGER,
        created_at   TEXT    DEFAULT (datetime('now'))
    )
"""

_PG_DDL = """
    CREATE TABLE IF NOT EXISTS users (
        id            SERIAL PRIMARY KEY,
        username      TEXT    NOT NULL UNIQUE,
        password_hash TEXT    NOT NULL,
        created_at    TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS scores (
        id           SERIAL PRIMARY KEY,
        user_id      INTEGER NOT NULL REFERENCES users(id),
        mode         TEXT    NOT NULL,
        lang         TEXT    NOT NULL,
        score        INTEGER NOT NULL,
        duration_sec INTEGER,
        created_at   TIMESTAMPTZ DEFAULT NOW()
    )
"""


# ── 공개 인터페이스 ──────────────────────────────────

def get_connection():
    if _is_postgres():
        return _PgConnection()
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_connection()
    try:
        conn.executescript(_PG_DDL if _is_postgres() else _SQLITE_DDL)
    finally:
        conn.close()
