from __future__ import annotations
from .database import get_connection


# ── User ──────────────────────────────────────────────

def create_user(username: str, password_hash: str) -> int:
    """사용자 생성. 생성된 user_id 반환."""
    conn = get_connection()
    try:
        cur = conn.execute(
            "INSERT INTO users (username, password_hash) VALUES (?, ?)",
            (username, password_hash),
        )
        conn.commit()
        return cur.lastrowid
    finally:
        conn.close()


def get_user_by_username(username: str) -> dict | None:
    """username 으로 사용자 조회. 없으면 None."""
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT id, username, password_hash FROM users WHERE username = ?",
            (username,),
        ).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()


def get_user_by_id(user_id: int) -> dict | None:
    """id 로 사용자 조회. 없으면 None."""
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT id, username FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()
        return dict(row) if row else None
    finally:
        conn.close()


# ── Score ─────────────────────────────────────────────

def save_score(user_id: int, mode: str, lang: str, score: int, duration_sec: int | None) -> int:
    """점수 저장. 생성된 score_id 반환."""
    conn = get_connection()
    try:
        cur = conn.execute(
            "INSERT INTO scores (user_id, mode, lang, score, duration_sec) VALUES (?, ?, ?, ?, ?)",
            (user_id, mode, lang, score, duration_sec),
        )
        conn.commit()
        return cur.lastrowid
    finally:
        conn.close()


def get_ranking(mode: str, lang: str, limit: int = 10) -> list[dict]:
    """mode + lang 기준 상위 점수 순위표 반환."""
    conn = get_connection()
    try:
        rows = conn.execute(
            """
            SELECT s.id, u.username, s.score, s.duration_sec, s.created_at
            FROM scores s
            JOIN users u ON u.id = s.user_id
            WHERE s.mode = ? AND s.lang = ?
            ORDER BY s.score DESC
            LIMIT ?
            """,
            (mode, lang, limit),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()
