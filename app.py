"""
타이핑 게임 서버 진입점.

실행:
    pip install -r requirements.txt
    python app.py
→ http://localhost:5000 에서 게임 접근 가능
"""
from backend.app import app
from backend.database import init_db

if __name__ == '__main__':
    init_db()
    print("DB initialized.")
    print("Server: http://localhost:5001")
    app.run(debug=True, port=5001)
