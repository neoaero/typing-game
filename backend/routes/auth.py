from flask import Blueprint, request, session, jsonify
import bcrypt
from ..models import create_user, get_user_by_username, get_user_by_id

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')


def _check_password(plain: str, stored_hash: str) -> bool:
    """bcrypt 비밀번호 비교 — 예외를 False 로 처리"""
    try:
        pw_bytes   = plain.encode('utf-8')
        hash_bytes = stored_hash.encode('utf-8') if isinstance(stored_hash, str) else stored_hash
        return bcrypt.checkpw(pw_bytes, hash_bytes)
    except Exception:
        return False


def _parse_body() -> dict:
    """Content-Type 무관하게 JSON body 파싱 — 실패 시 빈 dict 반환"""
    return request.get_json(force=True, silent=True) or {}


@auth_bp.route('/register', methods=['POST'])
def register():
    data     = _parse_body()
    username = (data.get('username') or '').strip()
    password = (data.get('password') or '')

    if not username or not password:
        return jsonify({'error': '아이디와 비밀번호를 입력하세요.'}), 400
    if len(username) < 2 or len(username) > 20:
        return jsonify({'error': '아이디는 2~20자여야 합니다.'}), 400
    if len(password) < 4:
        return jsonify({'error': '비밀번호는 4자 이상이어야 합니다.'}), 400

    if get_user_by_username(username):
        return jsonify({'error': '이미 사용 중인 아이디입니다.'}), 409

    pw_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    user_id = create_user(username, pw_hash)
    session['user_id'] = user_id
    return jsonify({'id': user_id, 'username': username}), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data     = _parse_body()
    username = (data.get('username') or '').strip()
    password = (data.get('password') or '')

    if not username or not password:
        return jsonify({'error': '아이디와 비밀번호를 입력하세요.'}), 400

    user = get_user_by_username(username)
    if not user or not _check_password(password, user['password_hash']):
        return jsonify({'error': '아이디 또는 비밀번호가 틀렸습니다.'}), 401

    session['user_id'] = user['id']
    return jsonify({'id': user['id'], 'username': user['username']})


@auth_bp.route('/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'ok': True})


@auth_bp.route('/me', methods=['GET'])
def me():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify({'user': None})
    user = get_user_by_id(user_id)
    if not user:
        session.clear()
        return jsonify({'user': None})
    return jsonify({'user': {'id': user['id'], 'username': user['username']}})
