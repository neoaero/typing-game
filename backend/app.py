import os
from flask import Flask, send_from_directory
from flask_cors import CORS
from .database import init_db

FRONTEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'frontend'))

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'dev-secret-change-in-prod')

CORS(app, supports_credentials=True)


# ── 정적 파일 서빙 ────────────────────────────────────

@app.route('/')
def index():
    return send_from_directory(FRONTEND_DIR, 'index.html')


@app.route('/<path:path>')
def static_files(path):
    return send_from_directory(FRONTEND_DIR, path)


# ── API 라우트 등록 ────────────────────────────────────
from .routes.auth import auth_bp
from .routes.scores import scores_bp
app.register_blueprint(auth_bp)
app.register_blueprint(scores_bp)


if __name__ == '__main__':
    init_db()
    print("DB initialized.")
    print("Server: http://localhost:5000")
    app.run(debug=True, port=5001)
