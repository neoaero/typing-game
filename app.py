"""
타이핑 게임 서버 진입점.

로컬 실행:
    python app.py  →  http://localhost:5001

운영 실행 (gunicorn):
    gunicorn --bind 0.0.0.0:8080 --workers 2 app:app
"""
from backend.app import app
from backend.database import init_db

# 테이블 초기화 — gunicorn 워커 시작 시에도 실행 (CREATE IF NOT EXISTS 멱등)
init_db()

if __name__ == '__main__':
    print("Server: http://localhost:5001")
    app.run(debug=True, port=5001)
